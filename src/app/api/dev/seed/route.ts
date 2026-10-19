import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, upsertAnalysis, upsertCall, upsertNextSteps, replaceTranscript, logSms } from "@/lib/db";
import { buildSeedData } from "@/lib/seed";

export async function POST(req: NextRequest) {
  const isLocal =
    !req.headers.get("host")?.includes("vercel.app") ||
    process.env.NODE_ENV !== "production";
  const token = req.headers.get("x-demo-token") ?? req.nextUrl.searchParams.get("token");
  if (process.env.NODE_ENV === "production" && token !== process.env.DEMO_ADMIN_TOKEN) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!supabaseAdmin() && !isLocal) {
    return NextResponse.json({ error: "supabase not configured" }, { status: 400 });
  }

  const force = req.nextUrl.searchParams.has("force");
  const data = buildSeedData();
  const sb = supabaseAdmin();
  if (sb && force) {
    await sb.from("sms_logs").delete().neq("id", "0");
    await sb.from("call_next_steps").delete().neq("id", "0");
    await sb.from("analyses").delete().neq("id", "0");
    await sb.from("transcript_segments").delete().neq("id", "0");
    await sb.from("calls").delete().neq("id", "0");
    await sb.from("agents").delete().neq("id", "0");
  }
  if (sb) {
    await sb.from("agents").upsert(data.agents);
  }

  for (const call of data.calls) await upsertCall(call);
  for (const call of data.calls) {
    const segs = data.transcriptSegments.filter((s) => s.callId === call.id);
    await replaceTranscript(call.id, segs);
  }
  for (const a of data.analyses) await upsertAnalysis(a);
  for (const call of data.calls) {
    const steps = data.callNextSteps.filter((s) => s.callId === call.id);
    await upsertNextSteps(call.id, steps.map((s) => s.text));
  }
  for (const s of data.smsLogs) await logSms(s);

  return NextResponse.json({
    ok: true,
    storage: sb ? "supabase" : "memory",
    counts: {
      agents: data.agents.length,
      calls: data.calls.length,
      segments: data.transcriptSegments.length,
      analyses: data.analyses.length,
      steps: data.callNextSteps.length,
    },
  });
}
