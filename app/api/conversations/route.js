import { apiUser } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { listConversations } from "@/lib/messaging";

// The signed-in user's inbox. Each row carries the subject (pet / vet profile / shop profile) as name + photo.
export async function GET() {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  return ok({ conversations: await listConversations(user.id) });
}
