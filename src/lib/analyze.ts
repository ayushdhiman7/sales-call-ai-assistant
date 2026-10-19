import { chatComplete } from "./llm";
import {
  buildKnowledgePromptBlock,
  isPackageId,
  selectPackageId,
  smsFromPackage,
} from "./knowledge";
import type { LeadScore } from "./types";

export interface AnalysisResult {
  caller_name: string | null;
  summary: string;
  lead_score: LeadScore;
  score_reason: string;
  customer_intent: string;
  vehicle_interest: string;
  next_steps: string[];
  suggested_sms: string;
  package_id?: string | null;
}

const KNOWN_AGENTS = [
  "jessica moore",
  "jessica mer", // common STT mishear of Moore
  "david chen",
  "marcus lee",
  "jessica",
  "david",
  "marcus",
];

export async function analyzeTranscript(text: string): Promise<AnalysisResult> {
  const knowledge = buildKnowledgePromptBlock();
  try {
    const res = await chatComplete({
      messages: [
        {
          role: "system",
          content:
            "You are an AI analyst for a car dealership (Summit Auto Sales). Return STRICT JSON only, no markdown fences. Schema: {caller_name: string|null, summary: string, lead_score: 'hot'|'warm'|'cold', score_reason: string, customer_intent: string, vehicle_interest: string, next_steps: string[], package_id: string|null, suggested_sms: string}. " +
            "CRITICAL: Lines labeled 'agent:' are the SALES REP (Jessica Moore, David Chen, or Marcus Lee). Lines labeled 'customer:' are the CALLER. " +
            "caller_name must be the CUSTOMER's name only (e.g. from 'my name is Mike Johnson' or 'this is Sarah Williams'). NEVER use the agent's name. If unsure, set caller_name to null. " +
            "package_id must be one of: family_suv_under_25k, sedan_around_20k, rav4_crv_under_30k, budget_under_15k, winter_4wd_suv — pick the best match from customer needs. " +
            "suggested_sms must greet the CUSTOMER by first name and recommend ONLY vehicles from the inventory knowledge (prefer the chosen package). Never invent prices. Never greet the agent. " +
            "lead_score: hot = ready to buy/test drive with budget; warm = interested but timing flexible; cold = browsing/no intent.",
        },
        {
          role: "user",
          content: `${knowledge}\n\n---\nAnalyze this sales call transcript and return JSON:\n\n${text}`,
        },
      ],
      temperature: 0.3,
      maxTokens: 900,
    });
    if (res.content) {
      const cleaned = res.content.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
      const parsed = JSON.parse(cleaned) as AnalysisResult & { package_id?: string | null };
      const caller_name = sanitizeCallerName(parsed.caller_name, text);
      const lead_score = normalizeScore(parsed.lead_score);
      const package_id = isPackageId(parsed.package_id)
        ? parsed.package_id
        : selectPackageId({
            vehicleInterest: parsed.vehicle_interest,
            customerIntent: parsed.customer_intent,
            summary: parsed.summary,
            leadScore: lead_score,
          });
      const first = caller_name?.split(" ")[0] ?? "there";
      const packagedSms = smsFromPackage(package_id, first);
      return {
        ...parsed,
        lead_score,
        caller_name,
        package_id,
        next_steps: Array.isArray(parsed.next_steps) ? parsed.next_steps : [],
        suggested_sms:
          packagedSms ??
          fixSuggestedSms(parsed.suggested_sms, caller_name, text),
      };
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.warn(`[analyze] LLM unavailable — using template (${msg.slice(0, 80)})`);
  }
  return templateFromTranscript(text);
}

function sanitizeCallerName(name: string | null | undefined, transcript: string): string | null {
  const fromCustomer = extractCustomerName(transcript);
  if (fromCustomer) return fromCustomer;

  if (!name) return null;
  const cleaned = titleCaseName(name.trim());
  if (!looksLikePersonName(cleaned)) return null;
  const lower = cleaned.toLowerCase();
  if (KNOWN_AGENTS.some((a) => lower === a || lower.startsWith(`${a} `) || lower === a.split(" ")[0])) {
    return null;
  }
  return cleaned;
}

/** Words that are NOT people names (stops "I'm thinking about…" → "Thinking About A"). */
const NOT_NAME_WORDS =
  /^(thinking|looking|calling|just|not|interested|browsing|ready|trying|hoping|wanting|about|for|the|a|an|used|reliable|buying|shopping)$/i;

function looksLikePersonName(name: string): boolean {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 3) return false;
  if (parts.some((p) => NOT_NAME_WORDS.test(p))) return false;
  // Require real name shape: letters only, preferably Capitalized words
  if (!parts.every((p) => /^[A-Za-z][A-Za-z'-]*$/.test(p))) return false;
  // Single first name OK; "Thinking About" fails via NOT_NAME_WORDS
  return true;
}

function extractCustomerName(transcript: string): string | null {
  // Only search customer turns so "this is Jessica" on agent lines is ignored.
  const customerLines = transcript
    .split("\n")
    .filter((l) => /^customer\s*:/i.test(l.trim()))
    .map((l) => l.replace(/^customer\s*:\s*/i, ""));
  const blob = customerLines.length ? customerLines.join("\n") : "";
  if (!blob) return null;

  const patterns = [
    /my name is\s+([A-Za-z]+(?:\s+[A-Za-z]+){0,2})/i,
    /\bthis is\s+([A-Za-z]+\s+[A-Za-z]+(?:\s+[A-Za-z]+)?)/i, // first + last (customer only)
  ];
  for (const re of patterns) {
    const m = blob.match(re);
    if (!m?.[1]) continue;
    const candidate = titleCaseName(m[1]);
    if (!looksLikePersonName(candidate)) continue;
    // Prefer at least first + last for "this is …"
    if (/this is/i.test(m[0]) && candidate.split(/\s+/).length < 2) continue;
    const lower = candidate.toLowerCase();
    if (KNOWN_AGENTS.some((a) => lower === a || lower.startsWith(`${a.split(" ")[0]} `))) {
      continue;
    }
    return candidate;
  }
  return null;
}

function titleCaseName(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function fixSuggestedSms(
  sms: string | undefined,
  callerName: string | null | undefined,
  transcript: string,
): string {
  const safeName = sanitizeCallerName(callerName ?? null, transcript);
  const first = safeName?.split(" ")[0] ?? "there";
  if (!sms) {
    return `Hi ${first}, thanks for calling Summit Auto Sales!`;
  }
  // If SMS greets an agent first name, rewrite the greeting.
  const greet = sms.match(/^Hi\s+([A-Za-z]+)/i);
  if (greet && KNOWN_AGENTS.some((a) => a.startsWith(greet[1].toLowerCase()))) {
    return sms.replace(/^Hi\s+[A-Za-z]+/i, `Hi ${first}`);
  }
  return sms;
}

/** Heuristic fallback when no LLM key — keeps the demo pipeline useful offline. */
function templateFromTranscript(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  const caller_name = sanitizeCallerName(null, text);

  const hot =
    (/suv|rav4|cr-v|escape|sub\b/.test(lower) &&
      (/25\s*k|under\s*\$?25|budget/.test(lower) || /test drive/.test(lower))) ||
    (/test drive/.test(lower) && /this week|thursday|tomorrow/.test(lower));
  const cold = /just browsing|maybe later|not ready|no budget/.test(lower);

  const lead_score: LeadScore = cold ? "cold" : hot ? "hot" : "warm";
  const first = caller_name?.split(" ")[0] ?? "there";
  const vehicle_interest = /sedan|camry|accord/i.test(lower)
    ? "Used sedan around $20K"
    : /rav4|cr-?v|trade/i.test(lower)
      ? "RAV4 / CR-V under $30K"
      : /suv|family|25/i.test(lower)
        ? "Used SUV under $25K"
        : "Used vehicle under budget";
  const package_id = selectPackageId({
    vehicleInterest: vehicle_interest,
    summary: text,
    leadScore: lead_score,
  });
  const suggested_sms =
    smsFromPackage(package_id, first) ??
    `Hi ${first}, thanks for calling Summit Auto Sales! Here are options matching your needs.`;

  if (lead_score === "hot") {
    return {
      caller_name,
      summary:
        "Customer wants a used vehicle with a clear budget and is ready to test drive soon.",
      lead_score: "hot",
      score_reason: "Has budget, wants a test drive soon",
      customer_intent: "Purchase",
      vehicle_interest,
      package_id,
      next_steps: ["Book test drive", "Send matching inventory options by SMS"],
      suggested_sms,
    };
  }
  if (lead_score === "cold") {
    return {
      caller_name,
      summary: "Casual inquiry with no clear purchase timeline.",
      lead_score: "cold",
      score_reason: "Browsing only, no firm budget or timeline",
      customer_intent: "Browsing",
      vehicle_interest: "Unspecified",
      package_id,
      next_steps: ["Add to nurture list", "Send soft inventory options by SMS"],
      suggested_sms,
    };
  }
  return {
    caller_name,
    summary: "Customer inquiry about vehicle options; needs follow-up.",
    lead_score: "warm",
    score_reason: "Interest shown, timing flexible",
    customer_intent: "Purchase",
    vehicle_interest,
    package_id,
    next_steps: ["Follow up with vehicle options", "Send pricing details by SMS"],
    suggested_sms,
  };
}

function normalizeScore(s: unknown): LeadScore {
  const v = String(s ?? "").toLowerCase();
  if (v.includes("hot")) return "hot";
  if (v.includes("cold")) return "cold";
  return "warm";
}
