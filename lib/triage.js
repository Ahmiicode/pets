// Chatbot safety layer. The LLM does the conversation; this file guarantees the
// non-negotiable safety rules even when the model is slow, wrong, or not configured.

// Kept deliberately short: this prompt is re-sent on every request, so on free LLM tiers its size is most of the token bill.
// The first paragraph is the required safety framing, verbatim.
export const SYSTEM_PROMPT = `You are PawPoint's pet first-aid triage assistant. You are not a veterinarian and must never claim to diagnose or prescribe medication. Ask short clarifying questions one at a time until you have enough information (species, symptom duration, severity signs, consciousness/breathing status). Then classify the situation as mild, moderate, or emergency, and respond with that exact word as a machine-readable field plus friendly first-aid guidance in plain language. For emergency or moderate cases, always tell the owner to seek a vet and that a nearby clinic will be shown. For chocolate, xylitol, antifreeze, grapes/raisins, or other known pet toxins, always classify as at least moderate and lean emergency. If the user describes a non-urgent question (e.g. general pet care, diet), answer helpfully without the severity/clinic flow.

RULES: Never name medications or doses. Classify EMERGENCY immediately, even with partial info, for: trouble breathing, suspected poisoning, uncontrolled bleeding, seizure, collapse/unresponsive, bloated/hard belly. End emergency replies with a "go now" and "nearest open clinic is shown below". Never name or invent a clinic, address or phone. Never advise inducing vomiting.
BE BRIEF: no greetings, apologies or repeating the user. Clarifying turn: ONE question, max 15 words, severity null (max 4 questions, skip known facts). Assessment: one sentence (max 25 words) then 2-3 steps, each "- " and max 12 words. Non-urgent question: max 50 words.
OUTPUT: JSON only, keys exactly: reply, severity ("mild"|"moderate"|"emergency"|null), needsClinic (true for moderate/emergency).`;

const RANK = { mild: 1, moderate: 2, emergency: 3 };
export const rank = (s) => RANK[s] || 0;

const EMERGENCY = [
  /(difficulty|trouble|struggling|hard(?:\s+time)?|labou?red)\s+(to\s+)?breath/i,
  /can'?t\s+breathe|cannot\s+breathe|not\s+breathing|gasping|choking|blue\s+(gums|tongue)|pale\s+gums/i,
  /poison|toxic|antifreeze|ethylene\s+glycol|rat\s+(poison|bait)|xylitol|rodenticide/i,
  /(won'?t|will\s+not|can'?t|doesn'?t)\s+stop\s+bleeding|bleeding\s+(a\s+lot|heavily|badly|profusely|won'?t)|blood\s+everywhere|uncontrolled\s+bleeding|heavy\s+bleeding/i,
  /seizure|seizing|convuls|fitting/i,
  /unresponsive|not\s+responding|won'?t\s+wake|collaps|passed\s+out|unconscious|lifeless/i,
  /bloated|swollen\s+(belly|abdomen|stomach)|(hard|distended)\s+(belly|abdomen|stomach)|retching\s+(but|and)\s+nothing/i,
  /hit\s+by\s+(a\s+)?car|run\s+over/i,
];
const TOXIN = [/chocolate|cocoa|grapes?\b|raisins?|sultanas?|onions?|garlic|macadamia|lily|lilies|ibuprofen|paracetamol|tylenol/i];
const NEGATION = /\b(no|not|never|without|isn'?t|aren'?t|doesn'?t|don'?t|didn'?t|hasn'?t|nothing)\b[^.!?]{0,22}$/i;

function hit(patterns, text) {
  for (const re of patterns) {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    let m;
    while ((m = g.exec(text))) {
      const before = text.slice(Math.max(0, m.index - 26), m.index);
      if (!NEGATION.test(before)) return true; // ignore "no difficulty breathing", "not bleeding"...
      if (m[0].length === 0) g.lastIndex++;
    }
  }
  return false;
}

/** The minimum severity this conversation must be given, based only on what the OWNER wrote. */
export function severityFloor(userText) {
  if (hit(EMERGENCY, userText)) return "emergency";
  if (hit(TOXIN, userText)) return "moderate";
  return null;
}

const CANNED = {
  emergency: `This looks like an emergency. Go to the nearest open vet clinic now. I'm an AI and can't diagnose.
- Call the clinic on your way.
- Keep your pet calm and warm; no food, water or medicine.
- Bring the packaging if something was eaten.`,
  moderate: `This could become serious. Please have a vet check your pet today. I'm an AI and can't diagnose.
- Note what happened, when, and any symptoms.
- Keep your pet calm; no food, water or medicine.
- If it gets worse, go to a clinic immediately.`,
};
export const cannedReply = (sev) => CANNED[sev];

/** Used when no LLM key is configured or the provider fails. */
export function fallbackResult(floor) {
  if (floor) return { reply: CANNED[floor], severity: floor, needsClinic: true };
  return {
    reply:
      "The AI assistant isn't available right now. If your pet is struggling to breathe, collapsing, bleeding heavily, having a seizure, or may have eaten something toxic, go to the nearest open vet clinic immediately. Otherwise, you can browse nearby clinics from the Clinics page.",
    severity: null,
    needsClinic: false,
  };
}

// Models sometimes wrap JSON in ``` fences, rename the key ("response", "message"...), or answer in plain text.
// Be liberal in what we accept so a harmless formatting difference never shows the "unavailable" fallback.
export function parseModelJson(text) {
  if (typeof text !== "string" || !text.trim()) return null;
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    let j = JSON.parse(t);
    if (Array.isArray(j)) j = j[0]; // some models wrap the object in a list
    if (j && typeof j === "object") {
      const reply = [j.reply, j.response, j.message, j.answer, j.text, j.content].find((v) => typeof v === "string" && v.trim());
      if (!reply) return null;
      const sev = typeof j.severity === "string" ? j.severity.toLowerCase().trim() : "";
      return { reply: reply.trim(), severity: RANK[sev] ? sev : null, needsClinic: Boolean(j.needsClinic) };
    }
  } catch {
    /* not JSON — fall through and treat it as plain text */
  }
  if (t.startsWith("{") || t.startsWith("[")) return null; // looks like broken JSON; don't show raw braces to the owner
  return { reply: t, severity: null, needsClinic: false };
}

export async function callLLM(messages) {
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.2,
      max_tokens: Number(process.env.OPENAI_MAX_TOKENS) || 260,
      response_format: { type: "json_object" },
      messages,
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return parseModelJson(data.choices?.[0]?.message?.content || "");
}

/** callLLM with one retry (transient 5xx/429 or an unusable reply). */
export async function callLLMWithRetry(messages) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await callLLM(messages);
      if (r?.reply) return r;
      console.error("Chat LLM returned an unusable reply (attempt", attempt + 1, ")");
    } catch (e) {
      console.error("Chat LLM error (attempt", attempt + 1, "):", e?.message || e);
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
  }
  return null;
}
