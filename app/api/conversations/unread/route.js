import { apiUser } from "@/lib/auth";
import { ok } from "@/lib/api";
import { unreadTotal } from "@/lib/messaging";

export async function GET() {
  const { user, error } = await apiUser();
  return ok({ count: error ? 0 : await unreadTotal(user.id) });
}
