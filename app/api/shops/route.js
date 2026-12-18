import { ok } from "@/lib/api";
import { listShops } from "@/lib/directory";

// Public: approved & verified shops only.
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  return ok({ shops: await listShops({ q: sp.get("q")?.slice(0, 60), location: sp.get("location")?.slice(0, 60) }) });
}
