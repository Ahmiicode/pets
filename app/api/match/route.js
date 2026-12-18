import { ok } from "@/lib/api";
import { listMatches } from "@/lib/directory";

// Public: only pets with listedForMatch = true AND approvalStatus = "approved" (enforced inside the query).
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  return ok({ pets: await listMatches({ species: sp.get("species") || undefined, matchType: sp.get("type") || undefined, q: sp.get("q")?.slice(0, 60) }) });
}
