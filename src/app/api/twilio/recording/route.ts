import { NextRequest, NextResponse } from "next/server";
import { findCallByRecordingSid, listAgents, upsertCall } from "@/lib/db";
import { processRecording } from "@/lib/pipeline";
import { validateTwilioSignature } from "@/lib/twilio";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const params = Object.fromEntries(new URLSearchParams(body));
  const url = (process.env.PUBLIC_BASE_URL ?? "http://localhost:3000") + "/api/twilio/recording";
  const sig = req.headers.get("x-twilio-signature");
  if (!validateTwilioSignature(url, params as Record<string, string>, sig ?? undefined)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  const recordingSid = params["RecordingSid"];
  const recordingUrl = params["RecordingUrl"];
  const phone = params["From"] ?? params["Caller"] ?? "(555) 000-0000";
  if (recordingSid) {
    const existing = await findCallByRecordingSid(recordingSid);
    if (existing) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
  }

  const agents = await listAgents();
  const pick = agents[Math.floor(Math.random() * agents.length)];
  const callId = `c-${Date.now()}`;
  await upsertCall({
    id: callId,
    startedAt: new Date().toISOString(),
    callerName: null,
    phone,
    durationSec: Number(params["Duration"] ?? 0),
    agentId: pick?.id ?? null,
    recordingSid: recordingSid ?? null,
    recordingUrl: recordingUrl ? `${recordingUrl}.mp3` : "/api/recordings/demo",
    status: "received",
    processedAt: null,
    isTest: false,
  });

  processRecording(callId).catch((e) => console.error("pipeline error", e));
  return NextResponse.json({ ok: true, callId });
}
