import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { buildSeedData } from "./seed";
import type {
  Agent,
  Analysis,
  Call,
  CallNextStep,
  CallStatus,
  Dataset,
  LeadScore,
  SmsLog,
  TranscriptSegment,
} from "./types";

const STORE_KEY = "__ai_call_assistant_store__";

function memStore(): Dataset {
  const g = globalThis as unknown as { [STORE_KEY]?: Dataset };
  if (!g[STORE_KEY]) g[STORE_KEY] = buildSeedData();
  return g[STORE_KEY];
}

function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let client: SupabaseClient | null = null;
function sb(): SupabaseClient {
  if (client) return client;
  client = createClient(
    process.env.SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );
  return client;
}

export function supabaseAdmin(): SupabaseClient | null {
  return supabaseConfigured() ? sb() : null;
}

const byDesc = (a: { startedAt: string }, b: { startedAt: string }) =>
  new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime();

export async function listAgents(): Promise<Agent[]> {
  if (!supabaseConfigured()) return [...memStore().agents];
  const { data, error } = await sb().from("agents").select("*");
  if (error) throw error;
  return (data ?? []) as Agent[];
}

export async function listCalls(): Promise<Call[]> {
  if (!supabaseConfigured()) return [...memStore().calls].sort(byDesc);
  const { data, error } = await sb().from("calls").select("*").order("started_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapCall);
}

export async function getCall(id: string): Promise<Call | null> {
  if (!supabaseConfigured()) return memStore().calls.find((c) => c.id === id) ?? null;
  const { data, error } = await sb().from("calls").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapCall(data) : null;
}

export async function listTranscript(callId: string): Promise<TranscriptSegment[]> {
  if (!supabaseConfigured())
    return memStore()
      .transcriptSegments.filter((m) => m.callId === callId)
      .sort((a, b) => a.startMs - b.startMs);
  const { data, error } = await sb()
    .from("transcript_segments")
    .select("*")
    .eq("call_id", callId)
    .order("start_ms", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapSeg);
}

export async function listAnalyses(): Promise<Analysis[]> {
  if (!supabaseConfigured()) return [...memStore().analyses];
  const { data, error } = await sb().from("analyses").select("*");
  if (error) throw error;
  return (data ?? []).map(mapAnalysis);
}

export async function getAnalysis(callId: string): Promise<Analysis | null> {
  if (!supabaseConfigured()) return memStore().analyses.find((a) => a.callId === callId) ?? null;
  const { data, error } = await sb().from("analyses").select("*").eq("call_id", callId).maybeSingle();
  if (error) throw error;
  return data ? mapAnalysis(data) : null;
}

export async function listNextSteps(callId: string): Promise<CallNextStep[]> {
  if (!supabaseConfigured()) return memStore().callNextSteps.filter((s) => s.callId === callId);
  const { data, error } = await sb().from("call_next_steps").select("*").eq("call_id", callId);
  if (error) throw error;
  return (data ?? []).map(mapStep);
}

export async function upsertNextSteps(callId: string, steps: string[]): Promise<CallNextStep[]> {
  const created: CallNextStep[] = steps.map((text, i) => ({
    id: `ns-${Date.now()}-${i}`,
    callId,
    text,
    done: false,
  }));
  if (!supabaseConfigured()) {
    const store = memStore();
    store.callNextSteps = store.callNextSteps.filter((s) => s.callId !== callId);
    store.callNextSteps.push(...created);
    return created;
  }
  const { error: del } = await sb().from("call_next_steps").delete().eq("call_id", callId);
  if (del) throw del;
  if (created.length > 0) {
    const { error } = await sb()
      .from("call_next_steps")
      .insert(created.map((s) => ({ id: s.id, call_id: s.callId, text: s.text, done: s.done })));
    if (error) throw error;
  }
  return created;
}

export async function toggleNextStep(id: string, done: boolean): Promise<void> {
  if (!supabaseConfigured()) {
    const s = memStore().callNextSteps.find((x) => x.id === id);
    if (s) s.done = done;
    return;
  }
  const { error } = await sb().from("call_next_steps").update({ done }).eq("id", id);
  if (error) throw error;
}

export async function upsertCall(call: Call): Promise<void> {
  if (!supabaseConfigured()) {
    const store = memStore();
    const i = store.calls.findIndex((c) => c.id === call.id);
    if (i >= 0) store.calls[i] = call;
    else store.calls.unshift(call);
    store.calls.sort(byDesc);
    return;
  }
  const { error } = await sb()
    .from("calls")
    .upsert({
      id: call.id,
      started_at: call.startedAt,
      caller_name: call.callerName,
      phone: call.phone,
      duration_sec: call.durationSec,
      agent_id: call.agentId,
      recording_sid: call.recordingSid,
      recording_url: call.recordingUrl,
      status: call.status,
      processed_at: call.processedAt,
      is_test: call.isTest ?? false,
    });
  if (error) throw error;
}

export async function replaceTranscript(callId: string, segments: Omit<TranscriptSegment, "callId">[]): Promise<void> {
  if (!supabaseConfigured()) {
    const store = memStore();
    store.transcriptSegments = store.transcriptSegments.filter((s) => s.callId !== callId);
    store.transcriptSegments.push(...segments.map((s) => ({ ...s, callId })));
    return;
  }
  const { error: del } = await sb().from("transcript_segments").delete().eq("call_id", callId);
  if (del) throw del;
  if (segments.length) {
    const { error } = await sb()
      .from("transcript_segments")
      .insert(
        segments.map((s) => ({
          id: s.id,
          call_id: callId,
          speaker: s.speaker,
          text: s.text,
          start_ms: s.startMs,
        })),
      );
    if (error) throw error;
  }
}

export async function upsertAnalysis(analysis: Analysis): Promise<void> {
  if (!supabaseConfigured()) {
    const store = memStore();
    const i = store.analyses.findIndex((a) => a.callId === analysis.callId);
    if (i >= 0) store.analyses[i] = analysis;
    else store.analyses.push(analysis);
    return;
  }
  const { error } = await sb()
    .from("analyses")
    .upsert({
      id: analysis.id,
      call_id: analysis.callId,
      summary: analysis.summary,
      lead_score: analysis.leadScore,
      score_reason: analysis.scoreReason,
      customer_intent: analysis.customerIntent,
      vehicle_interest: analysis.vehicleInterest,
      suggested_sms: analysis.suggestedSms,
    });
  if (error) throw error;
}

export async function logSms(entry: Omit<SmsLog, "id" | "sentAt">): Promise<SmsLog> {
  const log: SmsLog = { ...entry, id: `sms-${Date.now()}`, sentAt: new Date().toISOString() };
  if (!supabaseConfigured()) {
    memStore().smsLogs.unshift(log);
    return log;
  }
  const { data, error } = await sb()
    .from("sms_logs")
    .insert({
      id: log.id,
      call_id: log.callId,
      phone: log.phone,
      body: log.body,
      sent_at: log.sentAt,
      status: log.status,
    })
    .select()
    .single();
  if (error) throw error;
  return mapSms(data);
}

export async function findCallByRecordingSid(sid: string): Promise<Call | null> {
  if (!supabaseConfigured()) return memStore().calls.find((c) => c.recordingSid === sid) ?? null;
  const { data, error } = await sb().from("calls").select("*").eq("recording_sid", sid).maybeSingle();
  if (error) throw error;
  return data ? mapCall(data) : null;
}

export async function outcomeCounts(): Promise<Record<LeadScore, number>> {
  const calls = await listCalls();
  const analyses = await listAnalyses();
  const map = new Map<string, Analysis>();
  for (const a of analyses) map.set(a.callId, a);
  return calls.reduce(
    (acc, c) => {
      const a = map.get(c.id);
      if (a) acc[a.leadScore]++;
      return acc;
    },
    { hot: 0, warm: 0, cold: 0 } as Record<LeadScore, number>,
  );
}

export async function callsToday(): Promise<number> {
  const calls = await listCalls();
  const t = new Date();
  const start = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return calls.filter((c) => new Date(c.startedAt) >= start).length;
}

export async function avgCallLength(): Promise<number> {
  const calls = await listCalls();
  if (calls.length === 0) return 0;
  const avg = Math.round(calls.reduce((s, c) => s + c.durationSec, 0) / calls.length);
  return avg;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapCall = (r: any): Call => ({
  id: r.id,
  startedAt: r.started_at,
  callerName: r.caller_name,
  phone: r.phone,
  durationSec: r.duration_sec,
  agentId: r.agent_id,
  recordingSid: r.recording_sid,
  recordingUrl: r.recording_url,
  status: r.status as CallStatus,
  processedAt: r.processed_at,
  isTest: Boolean(r.is_test),
});

const mapSeg = (r: any): TranscriptSegment => ({
  id: r.id,
  callId: r.call_id,
  speaker: r.speaker,
  text: r.text,
  startMs: r.start_ms,
});

const mapAnalysis = (r: any): Analysis => ({
  id: r.id,
  callId: r.call_id,
  summary: r.summary,
  leadScore: r.lead_score as LeadScore,
  scoreReason: r.score_reason,
  customerIntent: r.customer_intent,
  vehicleInterest: r.vehicle_interest,
  suggestedSms: r.suggested_sms,
});

const mapStep = (r: any): CallNextStep => ({
  id: r.id,
  callId: r.call_id,
  text: r.text,
  done: Boolean(r.done),
});

const mapSms = (r: any): SmsLog => ({
  id: r.id,
  callId: r.call_id,
  phone: r.phone,
  body: r.body,
  sentAt: r.sent_at,
  status: r.status,
});
