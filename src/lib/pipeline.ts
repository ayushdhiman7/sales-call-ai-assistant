import { getCall, replaceTranscript, upsertAnalysis, upsertCall, upsertNextSteps } from "./db";
import { transcribeRecording } from "./transcribe";
import { analyzeTranscript } from "./analyze";
import { labelSpeakersWithAi } from "./label-speakers";
import type { Call, Speaker } from "./types";

export interface PipelineSegment {
  speaker: Speaker;
  text: string;
  startMs: number;
}

const STATUS_DELAY_MS = 800;

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** Twilio path: download recording → Deepgram → Gemini role label → analysis. */
export async function processRecording(callId: string): Promise<void> {
  const call = await getCall(callId);
  if (!call) return;
  try {
    await setStatus(call, "transcribing");
    await sleep(STATUS_DELAY_MS);
    const segs = await transcribeRecording(call.recordingUrl ?? "");
    await analyzeFromTranscript(callId, segs, {
      skipTranscribing: true,
      relabelSpeakers: true,
    });
  } catch (e) {
    console.error("[pipeline] failed", e);
    const latest = (await getCall(callId)) ?? call;
    await upsertCall({ ...latest, status: "failed", processedAt: new Date().toISOString() });
  }
}

/**
 * Shared path used by Twilio (after STT), audio upload, and text paste.
 * Set relabelSpeakers for Deepgram output so Gemini picks Agent vs Customer.
 */
export async function analyzeFromTranscript(
  callId: string,
  segments: PipelineSegment[],
  opts?: { skipTranscribing?: boolean; relabelSpeakers?: boolean },
): Promise<void> {
  const call = await getCall(callId);
  if (!call) return;

  try {
    if (!opts?.skipTranscribing) {
      await setStatus(call, "transcribing");
      await sleep(STATUS_DELAY_MS);
    }

    let segs = segments;
    let labeledCaller: string | null = null;
    if (opts?.relabelSpeakers) {
      const labeled = await labelSpeakersWithAi(segs);
      segs = labeled.lines;
      labeledCaller = labeled.callerName;
    }

    await replaceTranscript(
      callId,
      segs.map((s, i) => ({
        id: `ts-${Date.now()}-${i}`,
        speaker: s.speaker,
        text: s.text,
        startMs: s.startMs,
      })),
    );

    const refreshed = (await getCall(callId)) ?? call;
    await setStatus(refreshed, "analyzing");
    await sleep(STATUS_DELAY_MS);

    const full = segs.map((s) => `${s.speaker}: ${s.text}`).join("\n");
    const a = await analyzeTranscript(full);
    const callerName = labeledCaller ?? a.caller_name ?? refreshed.callerName;

    // Keep suggested SMS greeting aligned with the resolved customer name.
    let suggestedSms = a.suggested_sms;
    if (callerName) {
      const first = callerName.split(" ")[0];
      suggestedSms = suggestedSms.replace(/^Hi\s+[A-Za-z]+/i, `Hi ${first}`);
    }

    await upsertAnalysis({
      id: `a-${callId}`,
      callId,
      summary: a.summary,
      leadScore: a.lead_score,
      scoreReason: a.score_reason,
      customerIntent: a.customer_intent,
      vehicleInterest: a.vehicle_interest,
      suggestedSms,
    });
    if (a.next_steps?.length) {
      await upsertNextSteps(callId, a.next_steps);
    }

    const totalMs = segs.length ? segs[segs.length - 1].startMs : 0;
    const latest = (await getCall(callId)) ?? refreshed;
    await upsertCall({
      ...latest,
      callerName,
      status: "done",
      processedAt: new Date().toISOString(),
      durationSec: Math.max(
        latest.durationSec,
        Math.round(totalMs / 1000) || latest.durationSec,
      ),
    });
  } catch (e) {
    console.error("[pipeline] analyzeFromTranscript failed", e);
    const latest = (await getCall(callId)) ?? call;
    await upsertCall({ ...latest, status: "failed", processedAt: new Date().toISOString() });
    throw e;
  }
}

async function setStatus(call: Call, status: Call["status"]): Promise<void> {
  await upsertCall({ ...call, status });
}
