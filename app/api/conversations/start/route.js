import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { resolveTarget, startOrGet, addMessage, cleanText, rateLimited } from "@/lib/messaging";

// POST { contextType: "vet" | "shop" | "pet_match", contextRef, toUserId, text }
// Finds or creates the conversation about that subject and sends the first message. Vet / shop profiles must be
// approved; pet listings must be approved too. The recipient is always taken from the profile itself, never trusted
// from the request (toUserId is only checked against it).
export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const text = cleanText(b.text);
  if (!text) return fail("Write a message first.");

  const t = await resolveTarget(b.contextType, b.contextRef, user);
  if (t.error) return fail(t.error, t.status);
  if (b.toUserId && String(b.toUserId) !== t.recipientId) return fail("Invalid request.");
  if (await rateLimited(user.id)) return fail("You're sending messages too fast. Wait a moment.", 429);

  const conv = await startOrGet({ contextType: b.contextType, contextRef: b.contextRef, senderId: user.id, recipientId: t.recipientId });
  await addMessage(conv, user.id, text);
  return ok({ conversationId: String(conv._id), redirect: `/messages/${conv._id}` }, 201);
}
