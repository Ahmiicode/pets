import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ok, fail, readJson, clean } from "@/lib/api";
import { isObjectId } from "@/lib/format";
import { nearestOpenClinic } from "@/lib/clinics";
import { SYSTEM_PROMPT, severityFloor, rank, cannedReply, fallbackResult, callLLMWithRetry } from "@/lib/triage";
import { fmtKm } from "@/lib/geo";
import Pet from "@/models/Pet";
import ChatLog from "@/models/ChatLog";

export const runtime = "nodejs";
const MAX_MESSAGES = 24;      // what we accept and log
const LLM_HISTORY = 8;        // what we actually send to the model (token budget)
const MAX_USER_CHARS = 500;

export async function POST(req) {
  const b = await readJson(req);
  if (!b || !Array.isArray(b.messages)) return fail("Invalid request.");

  // Sanitise the transcript: only user/assistant turns, bounded size, must end on a user turn.
  const messages = b.messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: clean(m.content, MAX_USER_CHARS) }))
    .filter((m) => m.content)
    .slice(-MAX_MESSAGES);
  if (!messages.length || messages[messages.length - 1].role !== "user") return fail("Send a message first.");

  await connectDB();
  const session = await getSession();

  // Optional pet context — only if it belongs to the signed-in user.
  let pet = null;
  if (session && isObjectId(b.petId)) {
    pet = await Pet.findOne({ _id: b.petId, ownerId: session.id }).lean();
  }

  const userText = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n");
  const floor = severityFloor(userText);

  // One combined system message (some OpenAI-compatible providers handle several poorly).
  let system = SYSTEM_PROMPT;
  if (pet) {
    system += `\n\nContext: the owner selected their pet "${pet.name}" — species: ${pet.species}${pet.breed ? `, breed: ${pet.breed}` : ""}${pet.age ? `, age: ${pet.age}` : ""}${pet.weight ? `, weight: ${pet.weight}` : ""}. Species is known; don't ask for it again.`;
  }
  const llmMessages = [{ role: "system", content: system }, ...messages.slice(-LLM_HISTORY)];

  let result = null;
  if (process.env.OPENAI_API_KEY) result = await callLLMWithRetry(llmMessages);
  if (!result || !result.reply) result = fallbackResult(floor);

  // Enforce the safety floor server-side, regardless of what the model said.
  if (floor && rank(result.severity) < rank(floor)) {
    result = { reply: cannedReply(floor), severity: floor, needsClinic: true };
  }
  result.needsClinic = result.severity === "moderate" || result.severity === "emergency";

  let clinic = null;
  if (result.needsClinic) {
    const lat = parseFloat(b.lat);
    const lng = parseFloat(b.lng);
    const c = await nearestOpenClinic({ lat, lng });
    if (c) {
      clinic = {
        name: c.name, address: c.address, phone: c.phone, lat: c.lat, lng: c.lng,
        distance: c.distanceKm != null ? fmtKm(c.distanceKm) : null,
        openLabel: c.openLabel,
      };
    }
  }

  // Log the full conversation (create on first reply, update afterwards).
  const logMessages = [...messages, { role: "assistant", content: result.reply, severity: result.severity }];
  let chatLogId = isObjectId(b.chatLogId) ? b.chatLogId : null;
  const update = { messages: logMessages, ...(result.severity ? { severity: result.severity } : {}) };
  if (chatLogId) {
    const q = { _id: chatLogId, ...(session ? { userId: session.id } : { userId: { $exists: false } }) };
    const updated = await ChatLog.findOneAndUpdate(q, update);
    if (!updated) chatLogId = null;
  }
  if (!chatLogId) {
    const created = await ChatLog.create({ ...update, userId: session?.id, petId: pet?._id });
    chatLogId = String(created._id);
  }

  return ok({ reply: result.reply, severity: result.severity, needsClinic: result.needsClinic, clinic, chatLogId });
}
