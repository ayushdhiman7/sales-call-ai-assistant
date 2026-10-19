export type CallStatus = "received" | "transcribing" | "analyzing" | "done" | "failed";

export type LeadScore = "hot" | "warm" | "cold";

export type Speaker = "agent" | "customer";

export interface Agent {
  id: string;
  name: string;
}

export interface Call {
  id: string;
  startedAt: string;
  callerName: string | null;
  phone: string;
  durationSec: number;
  agentId: string | null;
  recordingSid: string | null;
  recordingUrl: string | null;
  status: CallStatus;
  processedAt: string | null;
  /** True for audio-upload / paste-text pipeline tests (not a live Twilio call). */
  isTest: boolean;
}

export interface TranscriptSegment {
  id: string;
  callId: string;
  speaker: Speaker;
  text: string;
  startMs: number;
}

export interface Analysis {
  id: string;
  callId: string;
  summary: string;
  leadScore: LeadScore;
  scoreReason: string;
  customerIntent: string;
  vehicleInterest: string;
  suggestedSms: string;
}

export interface CallNextStep {
  id: string;
  callId: string;
  text: string;
  done: boolean;
}

export interface SmsLog {
  id: string;
  callId: string | null;
  phone: string;
  body: string;
  sentAt: string;
  status: "sent" | "failed";
}

export interface Dataset {
  agents: Agent[];
  calls: Call[];
  transcriptSegments: TranscriptSegment[];
  analyses: Analysis[];
  callNextSteps: CallNextStep[];
  smsLogs: SmsLog[];
}
