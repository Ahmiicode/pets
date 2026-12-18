import { apiUser } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { myConversation, getMessages, getConversation } from "@/lib/messaging";

// A thread's messages. ?after=<ISO time> returns only newer ones (used for polling). Reading marks it read.
export async function GET(req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const conv = await myConversation((await params).id, user.id);
  if (!conv) return fail("Conversation not found.", 404);
  const after = new URL(req.url).searchParams.get("after");
  const [messages, meta] = await Promise.all([getMessages(conv, user.id, after), after ? null : getConversation(conv, user.id)]);
  return ok({ messages, ...(meta ? { conversation: meta } : {}) });
}
