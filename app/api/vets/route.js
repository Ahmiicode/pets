import { ok } from "@/lib/api";
import { listVets } from "@/lib/directory";

// Public: approved & verified vets only (the filter is part of the query, see lib/directory.js).
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  return ok({ vets: await listVets({ q: sp.get("q")?.slice(0, 60), specialty: sp.get("specialty"), location: sp.get("location")?.slice(0, 60) }) });
}
