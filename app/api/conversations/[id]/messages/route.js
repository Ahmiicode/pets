import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { myConversation, addMessage, cleanText, rateLimited } from "@/lib/messaging";

// Reply in a thread you're part of (the vet / shop side uses this too).
export async function POST(req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const conv = await myConversation((await params).id, user.id);
  if (!conv) return fail("Conversation not found.", 404);
  const b = await readJson(req);
  const text = cleanText(b?.text);
  if (!text) return fail("Write a message first.");
  if (await rateLimited(user.id)) return fail("You're sending messages too fast. Wait a moment.", 429);
  const m = await addMessage(conv, user.id, text);
  return ok({ message: { id: String(m._id), mine: true, text: m.text, at: m.createdAt } }, 201);
}
