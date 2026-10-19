import { getCall, listAgents, upsertCall } from "@/lib/db";
import {
  appendDemoTurn,
  clearDemoSalesSession,
  demoSalesAgentReply,
  demoSalesGreeting,
  getDemoTurns,
} from "@/lib/demo-sales-agent";
import { allowLocalOrToken } from "@/lib/guard";
import { chatComplete, chatConfigured, type LlmMessage } from "@/lib/llm";
import { buildKnowledgePromptBlock } from "@/lib/knowledge";
import { analyzeFromTranscript } from "@/lib/pipeline";
import type { Call } from "@/lib/types";

const DEALERSHIP = process.env.DEALERSHIP_NAME ?? "Summit Auto Sales";
const AGENT_ID = "ag-01";
const DEMO_PHONE = "(555) 014-2099";

interface DemoCallBody {
  action?: "start" | "message" | "end";
  callId?: string;
  text?: string;
}

export async function POST(request: Request): Promise<Response> {
  if (!isAllowed(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: DemoCallBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad JSON" }, { status: 400 });
  }

  try {
    switch (body.action) {
      case "start":
        return await startSession();
      case "message":
        return await handleMessage(body.callId, body.text);
      case "end":
        return await endSession(body.callId);
      default:
        return Response.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    console.error("[demo-call] handler failed", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

function isAllowed(request: Request): boolean {
  if (allowLocalOrToken(request)) return true;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin === new URL(request.url).origin);
}

async function startSession(): Promise<Response> {
  const agents = await listAgents();
  const jessica = agents.find((a) => a.id === AGENT_ID) ?? agents[0];
  const callId = `web-${Date.now()}-${Math.round(Math.random() * 1e4)}`;
  const greeting = demoSalesGreeting();

  const call: Call = {
    id: callId,
    startedAt: new Date().toISOString(),
    callerName: null,
    phone: DEMO_PHONE,
    durationSec: 0,
    agentId: jessica?.id ?? AGENT_ID,
    recordingSid: `DEMO-${callId}`,
    recordingUrl: "/api/recordings/demo",
    status: "received",
    processedAt: null,
    isTest: true,
  };
  await upsertCall(call);

  clearDemoSalesSession(callId);
  appendDemoTurn(callId, "agent", greeting);

  return Response.json({
    callId,
    greeting,
    agentName: jessica?.name ?? "Jessica Moore",
  });
}

async function handleMessage(
  callId: string | undefined,
  text: string | undefined,
): Promise<Response> {
  const trimmed = (text ?? "").trim();
  if (!callId || !trimmed) {
    return Response.json({ error: "callId and text are required" }, { status: 400 });
  }
  const call = await getCall(callId);
  if (!call) {
    return Response.json({ error: "Unknown call" }, { status: 404 });
  }

  appendDemoTurn(callId, "customer", trimmed);

  let reply: string | null = null;
  let usedDemoBrain = false;

  if (chatConfigured()) {
    try {
      const turns = getDemoTurns(callId);
      const history: LlmMessage[] = [
        {
          role: "system",
          content: `You are Jessica Moore, a friendly sales consultant at ${DEALERSHIP}. You are on a phone call with a customer. Keep replies to 1-3 short spoken sentences. Ask about budget and timeline, offer a test drive, and mention you'll text options after the call. Only mention vehicles that exist in the inventory below. Do not use markdown or bullet lists.\n\n${buildKnowledgePromptBlock()}`,
        },
        ...turns.map((t) => ({
          role: (t.speaker === "agent" ? "assistant" : "user") as "assistant" | "user",
          content: t.text,
        })),
      ];
      const result = await chatComplete({
        messages: history,
        temperature: 0.5,
        maxTokens: 220,
      });
      reply = result.content?.trim() || null;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.warn(`[demo-call] LLM unavailable — using demo sales brain (${msg.slice(0, 80)})`);
      reply = null;
    }
  }

  if (!reply) {
    usedDemoBrain = true;
    reply = await demoSalesAgentReply(callId, trimmed);
  }

  appendDemoTurn(callId, "agent", reply);

  return Response.json({ reply, demoBrain: usedDemoBrain });
}

async function endSession(callId: string | undefined): Promise<Response> {
  if (!callId) {
    return Response.json({ error: "callId is required" }, { status: 400 });
  }
  const call = await getCall(callId);
  if (!call) {
    return Response.json({ error: "Unknown call" }, { status: 404 });
  }

  if (call.status === "done" || call.status === "analyzing" || call.status === "transcribing") {
    return Response.json({ ok: true, alreadyEnded: true, callId });
  }

  const turns = getDemoTurns(callId);
  const segments =
    turns.length > 0
      ? turns.map((t) => ({ speaker: t.speaker, text: t.text, startMs: t.startMs }))
      : [
          {
            speaker: "agent" as const,
            text: demoSalesGreeting(),
            startMs: 0,
          },
          {
            speaker: "customer" as const,
            text: "I'm looking for a used SUV under $25K for my family. Can I test drive this week?",
            startMs: 4000,
          },
          {
            speaker: "agent" as const,
            text: "Absolutely — I have three great options under $25K. Let's book Thursday afternoon.",
            startMs: 12000,
          },
        ];

  const durationSec = Math.max(
    30,
    Math.round((segments[segments.length - 1]?.startMs ?? 0) / 1000) + 15,
  );
  await upsertCall({ ...call, durationSec, status: "received" });

  // Fire-and-forget so the client can close the sheet while status flips on the dashboard.
  void analyzeFromTranscript(callId, segments)
    .catch((e) => console.error("[demo-call] pipeline failed", e))
    .finally(() => clearDemoSalesSession(callId));

  return Response.json({ ok: true, callId, segments: segments.length });
}
