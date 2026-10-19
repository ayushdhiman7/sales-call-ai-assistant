/**
 * Local sales-agent brain used when Gemini/OpenAI are unavailable.
 * Jessica Moore at Summit Auto Sales — enough turns to score a Hot lead.
 */

import type { Speaker } from "./types";

export interface DemoTurn {
  speaker: Speaker;
  text: string;
  startMs: number;
}

type FlowStep =
  | "greeted"
  | "asked_needs"
  | "pitched"
  | "qualified"
  | "offered_drive"
  | "done";

interface SessionState {
  step: FlowStep;
  name?: string;
  phone?: string;
  budget?: string;
  vehicle?: string;
  timeline?: string;
  turns: DemoTurn[];
  startedAt: number;
}

const sessions = new Map<string, SessionState>();

function stateFor(callId: string): SessionState {
  let s = sessions.get(callId);
  if (!s) {
    s = { step: "greeted", turns: [], startedAt: Date.now() };
    sessions.set(callId, s);
  }
  return s;
}

export function clearDemoSalesSession(callId: string): void {
  sessions.delete(callId);
}

export function getDemoTurns(callId: string): DemoTurn[] {
  return sessions.get(callId)?.turns ?? [];
}

export function appendDemoTurn(
  callId: string,
  speaker: Speaker,
  text: string,
): DemoTurn {
  const s = stateFor(callId);
  const turn: DemoTurn = {
    speaker,
    text,
    startMs: Math.max(0, Date.now() - s.startedAt),
  };
  s.turns.push(turn);
  return turn;
}

function extractName(text: string): string | undefined {
  const m =
    text.match(
      /(?:my name is|this is|i am|i'm)\s+([A-Za-z]+(?:\s+[A-Za-z]+){0,3})/i,
    ) || text.match(/\bname\s*(?:is|=|:)?\s*([A-Za-z]+(?:\s+[A-Za-z]+){0,3})/i);
  let name = m?.[1]?.trim();
  if (name) name = name.split(/\b(?:phone|number|call|at)\b/i)[0]?.trim();
  if (!name) return undefined;
  if (/^(yes|no|ok|okay|hi|hello|is)$/i.test(name)) return undefined;
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function extractPhone(text: string): string | undefined {
  const m = text.match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  if (m) return m[0];
  return undefined;
}

function detectBudget(text: string): string | undefined {
  const m = text.match(/\$?\s*(\d{2,3})\s*k\b/i) || text.match(/under\s+\$?([\d,]+)/i);
  if (m) {
    const raw = m[1].replace(/,/g, "");
    const n = Number(raw);
    if (n < 1000) return `under $${n}K`;
    return `under $${n.toLocaleString("en-US")}`;
  }
  if (/25\s*k|twenty[\s-]?five/i.test(text)) return "under $25K";
  return undefined;
}

function detectVehicle(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/suv|crossover/.test(lower)) return "used SUV";
  if (/truck|pickup/.test(lower)) return "used truck";
  if (/sedan|car/.test(lower)) return "used sedan";
  if (/minivan|van/.test(lower)) return "used minivan";
  return undefined;
}

function detectTimeline(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/this week|tomorrow|asap|today|right away/.test(lower)) return "this week";
  if (/test drive/.test(lower)) return "wants a test drive soon";
  if (/next month|later|sometime/.test(lower)) return "flexible";
  return undefined;
}

export function demoSalesGreeting(): string {
  return "Thanks for calling Summit Auto Sales, this is Jessica. How can I help you today?";
}

export async function demoSalesAgentReply(
  callId: string,
  customerText: string,
): Promise<string> {
  const s = stateFor(callId);
  const name = extractName(customerText);
  const phone = extractPhone(customerText);
  const budget = detectBudget(customerText);
  const vehicle = detectVehicle(customerText);
  const timeline = detectTimeline(customerText);

  if (name) s.name = name;
  if (phone) s.phone = phone;
  if (budget) s.budget = budget;
  if (vehicle) s.vehicle = vehicle;
  if (timeline) s.timeline = timeline;

  const lower = customerText.toLowerCase();
  const interested =
    Boolean(vehicle || budget) ||
    /looking|need|want|buy|shop|interest|family|suv|truck|car/.test(lower);

  if (/bye|goodbye|that's all|that is all|hang up|thanks,? that'?s it/i.test(lower)) {
    s.step = "done";
    const who = s.name ? `, ${s.name}` : "";
    return `Sounds great${who}. I'll text you a few options and hold a test-drive slot. Talk soon!`;
  }

  if (s.step === "greeted" || s.step === "asked_needs") {
    if (interested) {
      s.step = "pitched";
      const v = s.vehicle ?? "used SUV";
      const b = s.budget ?? "under $25K";
      return `Perfect — we have several ${v}s ${b} that would work great for a growing family. What's your budget range, and are you hoping to test drive this week?`;
    }
    s.step = "asked_needs";
    return "Absolutely. Are you looking for a sedan, SUV, or truck — and do you have a budget in mind?";
  }

  if (s.step === "pitched") {
    s.step = "qualified";
    const b = s.budget ?? "under $25K";
    return `Great. I've got three solid matches ${b}: a 2019 Honda CR-V, a 2020 Toyota RAV4, and a 2018 Ford Escape — all inspected and ready. Would Thursday afternoon work for a test drive?`;
  }

  if (s.step === "qualified") {
    s.step = "offered_drive";
    const when = /thursday|tomorrow|today|yes|sure|ok|sounds/i.test(lower)
      ? "Thursday at 4 PM"
      : "a slot later this week";
    const who = s.name ? s.name : "there";
    return `Awesome, ${who}. I'll pencil you in for ${when}. Want me to text the three SUV links to this number when we hang up?`;
  }

  s.step = "done";
  return "Perfect — I'll send those over and see you at the lot. Anything else I can help with before we wrap up?";
}
