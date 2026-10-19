import { listAgents, upsertCall } from "@/lib/db";
import { allowLocalOrToken } from "@/lib/guard";
import { analyzeFromTranscript } from "@/lib/pipeline";
import {
  parseTranscriptText,
  transcribeAudioBuffer,
} from "@/lib/transcribe";
import { saveUploadedRecording } from "@/lib/upload-store";
import type { Call } from "@/lib/types";

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const DEMO_PHONE = "(555) 014-2098";
const AGENT_ID = "ag-01";

export async function POST(request: Request): Promise<Response> {
  if (!isAllowed(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const contentType = request.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("multipart/form-data")) {
      return await handleAudioUpload(request);
    }
    return await handleTextPaste(request);
  } catch (error) {
    console.error("[test-call] failed", error);
    const message = error instanceof Error ? error.message : String(error);
    return Response.json({ error: message }, { status: 500 });
  }
}

function isAllowed(request: Request): boolean {
  if (allowLocalOrToken(request)) return true;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin === new URL(request.url).origin);
}

async function handleAudioUpload(request: Request): Promise<Response> {
  const form = await request.formData();
  const file = form.get("audio");
  if (!(file instanceof File)) {
    return Response.json({ error: "audio file is required" }, { status: 400 });
  }
  if (file.size === 0) {
    return Response.json({ error: "audio file is empty" }, { status: 400 });
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return Response.json(
      { error: "audio too large (max 25 MB)" },
      { status: 400 },
    );
  }

  const mime = file.type || "audio/mpeg";
  const buffer = Buffer.from(await file.arrayBuffer());
  const callId = `upload-${Date.now()}-${Math.round(Math.random() * 1e4)}`;
  const recordingUrl = saveUploadedRecording(callId, buffer, mime);

  const call = await createCall({
    id: callId,
    phone: DEMO_PHONE,
    recordingSid: `UPLOAD-${callId}`,
    recordingUrl,
    durationSec: 0,
  });

  try {
    await upsertCall({ ...call, status: "transcribing" });
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    );
    const segments = await transcribeAudioBuffer(arrayBuffer, mime);

    const durationSec = Math.max(
      15,
      Math.round((segments[segments.length - 1]?.startMs ?? 0) / 1000) + 10,
    );
    await upsertCall({ ...call, durationSec, status: "transcribing" });

    void analyzeFromTranscript(callId, segments, {
      skipTranscribing: true,
      relabelSpeakers: true, // Gemini decides Agent vs Customer after Deepgram
    }).catch((e) => console.error("[test-call] analyze failed", e));

    return Response.json({
      ok: true,
      callId,
      mode: "audio",
      segments: segments.length,
    });
  } catch (error) {
    await upsertCall({
      ...call,
      status: "failed",
      processedAt: new Date().toISOString(),
    });
    throw error;
  }
}

async function handleTextPaste(request: Request): Promise<Response> {
  let body: { text?: string; callerName?: string; phone?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad JSON" }, { status: 400 });
  }

  const segments = parseTranscriptText(body.text ?? "");
  if (segments.length === 0) {
    return Response.json(
      {
        error:
          'Paste a transcript with lines like "Agent: …" and "Customer: …"',
      },
      { status: 400 },
    );
  }

  const callId = `text-${Date.now()}-${Math.round(Math.random() * 1e4)}`;
  const durationSec = Math.max(
    20,
    Math.round((segments[segments.length - 1]?.startMs ?? 0) / 1000) + 10,
  );

  const agentHint = detectAgentFromSegments(segments);

  await createCall({
    id: callId,
    phone: body.phone?.trim() || DEMO_PHONE,
    callerName: body.callerName?.trim() || null,
    recordingSid: `TEXT-${callId}`,
    recordingUrl: "/api/recordings/demo",
    durationSec,
    agentId: agentHint,
  });

  void analyzeFromTranscript(callId, segments).catch((e) =>
    console.error("[test-call] analyze failed", e),
  );

  return Response.json({
    ok: true,
    callId,
    mode: "text",
    segments: segments.length,
  });
}

async function createCall(input: {
  id: string;
  phone: string;
  callerName?: string | null;
  recordingSid: string;
  recordingUrl: string;
  durationSec: number;
  agentId?: string | null;
}): Promise<Call> {
  const agents = await listAgents();
  const picked =
    (input.agentId ? agents.find((a) => a.id === input.agentId) : null) ??
    agents.find((a) => a.id === AGENT_ID) ??
    agents[0];
  const call: Call = {
    id: input.id,
    startedAt: new Date().toISOString(),
    callerName: input.callerName ?? null,
    phone: input.phone,
    durationSec: input.durationSec,
    agentId: picked?.id ?? AGENT_ID,
    recordingSid: input.recordingSid,
    recordingUrl: input.recordingUrl,
    status: "received",
    processedAt: null,
    isTest: true,
  };
  await upsertCall(call);
  return call;
}

/** Match Jessica / David / Marcus from agent lines in a pasted transcript. */
function detectAgentFromSegments(
  segments: { speaker: string; text: string }[],
): string | null {
  const agentText = segments
    .filter((s) => s.speaker === "agent")
    .map((s) => s.text)
    .join(" ")
    .toLowerCase();
  if (/david\s+chen|\bdavid\b/.test(agentText)) return "ag-02";
  if (/marcus\s+lee|\bmarcus\b/.test(agentText)) return "ag-03";
  if (/jessica\s+moore|\bjessica\b/.test(agentText)) return "ag-01";
  return null;
}
