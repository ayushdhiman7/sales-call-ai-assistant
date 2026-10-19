import type {
  Agent,
  Analysis,
  Call,
  CallNextStep,
  Dataset,
  SmsLog,
  TranscriptSegment,
} from "./types";

const DEALERSHIP = "Summit Auto Sales";

/**
 * Demo timestamps: daysAgo 0 = today, 1 = yesterday, etc.
 * Never returns a future time, so new live/test calls always sort on top.
 */
function at(daysAgo: number, hour: number, minute = 0): string {
  const now = new Date();
  const d = new Date(now);
  d.setDate(now.getDate() - Math.max(0, daysAgo));
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() > now.getTime()) {
    d.setDate(d.getDate() - 1);
  }
  return d.toISOString();
}

export function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function fmtDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

const AGENTS: Agent[] = [
  { id: "ag-01", name: "Jessica Moore" },
  { id: "ag-02", name: "David Chen" },
  { id: "ag-03", name: "Marcus Lee" },
];

const CALLS: Omit<Call, "isTest">[] = [
  {
    id: "c-01",
    startedAt: at(0, 9, 15),
    callerName: "Mike Johnson",
    phone: "(555) 014-2010",
    durationSec: 420,
    agentId: "ag-01",
    recordingSid: "RECORD-01",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(0, 9, 22),
  },
  {
    id: "c-02",
    startedAt: at(0, 11, 5),
    callerName: "Sarah Williams",
    phone: "(555) 014-2011",
    durationSec: 360,
    agentId: "ag-02",
    recordingSid: "RECORD-02",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(0, 11, 12),
  },
  {
    id: "c-03",
    startedAt: at(1, 8, 45),
    callerName: "Chris Martinez",
    phone: "(555) 014-2012",
    durationSec: 300,
    agentId: "ag-01",
    recordingSid: "RECORD-03",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(1, 8, 51),
  },
  {
    id: "c-04",
    startedAt: at(1, 13, 20),
    callerName: "Emily Davis",
    phone: "(555) 014-2013",
    durationSec: 480,
    agentId: "ag-03",
    recordingSid: "RECORD-04",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(1, 13, 28),
  },
  {
    id: "c-05",
    startedAt: at(2, 9, 0),
    callerName: "James Wilson",
    phone: "(555) 014-2014",
    durationSec: 240,
    agentId: "ag-02",
    recordingSid: "RECORD-05",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(2, 9, 6),
  },
  {
    id: "c-06",
    startedAt: at(2, 14, 15),
    callerName: "Lisa Anderson",
    phone: "(555) 014-2015",
    durationSec: 360,
    agentId: "ag-01",
    recordingSid: "RECORD-06",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(2, 14, 22),
  },
  {
    id: "c-07",
    startedAt: at(3, 10, 30),
    callerName: "Robert Taylor",
    phone: "(555) 014-2016",
    durationSec: 300,
    agentId: "ag-03",
    recordingSid: "RECORD-07",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(3, 10, 36),
  },
  {
    id: "c-08",
    startedAt: at(3, 15, 10),
    callerName: "Jennifer Thomas",
    phone: "(555) 014-2017",
    durationSec: 420,
    agentId: "ag-02",
    recordingSid: "RECORD-08",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(3, 15, 17),
  },
  {
    id: "c-09",
    startedAt: at(4, 8, 20),
    callerName: "William Jackson",
    phone: "(555) 014-2018",
    durationSec: 240,
    agentId: "ag-01",
    recordingSid: "RECORD-09",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(4, 8, 26),
  },
  {
    id: "c-10",
    startedAt: at(4, 12, 45),
    callerName: "Amanda White",
    phone: "(555) 014-2019",
    durationSec: 360,
    agentId: "ag-03",
    recordingSid: "RECORD-10",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(4, 12, 52),
  },
  {
    id: "c-11",
    startedAt: at(5, 9, 50),
    callerName: "Daniel Harris",
    phone: "(555) 014-2020",
    durationSec: 300,
    agentId: "ag-02",
    recordingSid: "RECORD-11",
    recordingUrl: "/api/recordings/demo",
    status: "done",
    processedAt: at(5, 9, 56),
  },
];

function seg(id: string, callId: string, speaker: "agent" | "customer", text: string, startMs: number): TranscriptSegment {
  return { id, callId, speaker, text, startMs };
}

const TRANSCRIPT_SEGMENTS: TranscriptSegment[] = [
  // c-01 hot
  seg("s-01-1", "c-01", "agent", "Thank you for calling Summit Auto Sales, this is Jessica. How can I help you today?", 0),
  seg("s-01-2", "c-01", "customer", "Hi, I'm looking for a used SUV under $25,000 for a growing family. Do you have anything in stock?", 2000),
  seg("s-01-3", "c-01", "agent", "We have several options. Tell me how many seats you need and if mileage matters.", 8000),
  seg("s-01-4", "c-01", "customer", "Need 7 seats ideally. Budget is firm under 25K. Can I test drive this week?", 15000),
  seg("s-01-5", "c-01", "agent", "Yes, I can get you in for a test drive Thursday at 2 PM. What's your name and number?", 28000),
  // c-02 warm
  seg("s-02-1", "c-02", "agent", "Summit Auto Sales, David speaking. How can I help?", 0),
  seg("s-02-2", "c-02", "customer", "Just curious about trade-in value for my 2019 Honda CR-V. Not ready to buy yet.", 1500),
  seg("s-02-3", "c-02", "agent", "Happy to get you an estimate. What's your mileage and condition?", 6000),
  seg("s-02-4", "c-02", "customer", "About 60k miles, good condition. Thinking maybe next month.", 12000),
  // c-03 hot
  seg("s-03-1", "c-03", "agent", "Jessica here at Summit Auto Sales. How can I help?", 0),
  seg("s-03-2", "c-03", "customer", "I need a reliable truck for work. Looking at used F-150s under $30K. Can I come in today?", 1500),
  seg("s-03-3", "c-03", "agent", "Yes, we have a couple. I can hold one for you until 5 PM if you come by.", 7000),
  // c-04 hot
  seg("s-04-1", "c-04", "agent", "Marcus Lee, Summit Auto Sales. How may I assist?", 0),
  seg("s-04-2", "c-04", "customer", "My lease is ending soon. Want to buy out or upgrade to an SUV. Prefer hybrid if possible.", 2000),
  seg("s-04-3", "c-04", "agent", "We have hybrid SUVs in stock. Let's discuss buyout vs upgrade options.", 9000),
  seg("s-04-4", "c-04", "customer", "Yes, available this week for a consultation.", 20000),
  // c-05 cold
  seg("s-05-1", "c-05", "agent", "David Chen, Summit Auto Sales. How can I help?", 0),
  seg("s-05-2", "c-05", "customer", "Just pricing a very specific car. No rush, maybe in 6 months.", 1000),
  // c-06 warm
  seg("s-06-1", "c-06", "agent", "Jessica Moore speaking. How can I help you?", 0),
  seg("s-06-2", "c-06", "customer", "Looking for a family sedan under $20K. Need to finance. What's your rate?", 1500),
  seg("s-06-3", "c-06", "agent", "We work with multiple lenders. Let's get you pre-qualified in minutes.", 8000),
  // c-07 warm
  seg("s-07-1", "c-07", "agent", "Marcus Lee, Summit Auto Sales. How can I help?", 0),
  seg("s-07-2", "c-07", "customer", "Interested in a used Subaru Outback. Have some questions about warranty.", 1500),
  seg("s-07-3", "c-07", "agent", "We offer extended warranties on certified vehicles. Want to set up a time to see it?", 7000),
  // c-08 hot
  seg("s-08-1", "c-08", "agent", "David Chen here. How can I help?", 0),
  seg("s-08-2", "c-08", "customer", "Ready to buy this week. Need an SUV under $28K for my growing family. Can I test drive tomorrow?", 2000),
  seg("s-08-3", "c-08", "agent", "Yes, I have slots tomorrow afternoon. What's the best time for you?", 9000),
  // c-09 cold
  seg("s-09-1", "c-09", "agent", "Jessica Moore, Summit Auto Sales. How can I help?", 0),
  seg("s-09-2", "c-09", "customer", "Just browsing inventory online. Thanks.", 1000),
  // c-10 warm
  seg("s-10-1", "c-10", "agent", "Marcus Lee speaking. How may I assist you?", 0),
  seg("s-10-2", "c-10", "customer", "Want to trade in and upgrade. Looking at mid-size SUVs. Need 4WD for winter.", 1500),
  seg("s-10-3", "c-10", "agent", "We have 4WD SUVs in stock. I can pull trade value and options for you.", 7000),
  // c-11 hot
  seg("s-11-1", "c-11", "agent", "David Chen, Summit Auto Sales. How can I help?", 0),
  seg("s-11-2", "c-11", "customer", "Looking to purchase ASAP. Found a specific used SUV on your site. Is it still available?", 2000),
  seg("s-11-3", "c-11", "agent", "Let me check availability for that VIN. Hold on.", 6000),
  seg("s-11-4", "c-11", "customer", "Yes, I can come in today if it's still there.", 14000),
];

const ANALYSES: Analysis[] = [
  {
    id: "a-01",
    callId: "c-01",
    summary: "Customer wants a used 7-seat SUV under $25K for a growing family, wants to test drive this week.",
    leadScore: "hot",
    scoreReason: "Has budget, specific need, wants test drive this week",
    customerIntent: "Purchase",
    vehicleInterest: "Used 7-seat SUV under $25K",
    suggestedSms: `Hi Mike, thanks for calling ${DEALERSHIP}! We have 7-seat SUVs under $25K. Want to lock in your Thursday 2 PM test drive? Reply YES.`,
  },
  {
    id: "a-02",
    callId: "c-02",
    summary: "Call for trade-in estimate; not ready to buy yet.",
    leadScore: "warm",
    scoreReason: "Trade-in interest, timing not immediate",
    customerIntent: "Research",
    vehicleInterest: "2019 Honda CR-V trade-in",
    suggestedSms: `Hi Sarah, your trade-in estimate is ready. Let us know when you're ready to shop!`,
  },
  {
    id: "a-03",
    callId: "c-03",
    summary: "Needs reliable used F-150 under $30K for work; wants to come in today.",
    leadScore: "hot",
    scoreReason: "Urgency (today), specific truck, budget defined",
    customerIntent: "Purchase",
    vehicleInterest: "Used F-150 under $30K",
    suggestedSms: `Hi Chris, we can hold an F-150 for you until 5 PM today. See you soon at ${DEALERSHIP}!`,
  },
  {
    id: "a-04",
    callId: "c-04",
    summary: "Lease ending soon, considering buyout or hybrid SUV upgrade; wants consultation this week.",
    leadScore: "hot",
    scoreReason: "Lease end timeline + upgrade intent",
    customerIntent: "Purchase",
    vehicleInterest: "Hybrid SUV, lease buyout/upgrade",
    suggestedSms: `Hi Emily, we can review lease buyout vs hybrid upgrade options this week. Book your slot: Thu 3 PM or Fri 11 AM.`,
  },
  {
    id: "a-05",
    callId: "c-05",
    summary: "Just pricing, no timeline.",
    leadScore: "cold",
    scoreReason: "No immediate intent, vague",
    customerIntent: "Browsing",
    vehicleInterest: "General pricing",
    suggestedSms: `Thanks for calling ${DEALERSHIP}. Let us know if you want updates on specific vehicles.`,
  },
  {
    id: "a-06",
    callId: "c-06",
    summary: "Family sedan under $20K, needs financing; wants pre-qualification.",
    leadScore: "warm",
    scoreReason: "Financing need + budget, timing flexible",
    customerIntent: "Purchase",
    vehicleInterest: "Family sedan under $20K, financing",
    suggestedSms: `Hi Lisa, pre-qual takes minutes. Reply YES to start your pre-approval.`,
  },
  {
    id: "a-07",
    callId: "c-07",
    summary: "Interested in used Subaru Outback, asking about warranty.",
    leadScore: "warm",
    scoreReason: "Specific vehicle + warranty questions",
    customerIntent: "Purchase",
    vehicleInterest: "Used Subaru Outback",
    suggestedSms: `Hi Robert, we have Outbacks with warranty options. Want to schedule a test drive?`,
  },
  {
    id: "a-08",
    callId: "c-08",
    summary: "Ready to buy this week; SUV under $28K for family; wants test drive tomorrow.",
    leadScore: "hot",
    scoreReason: "Ready to buy + urgency (tomorrow)",
    customerIntent: "Purchase",
    vehicleInterest: "SUV under $28K",
    suggestedSms: `Hi Jennifer, tomorrow test drive slots available. Reply with preferred afternoon time.`,
  },
  {
    id: "a-09",
    callId: "c-09",
    summary: "Just browsing inventory.",
    leadScore: "cold",
    scoreReason: "No concrete need/timeline",
    customerIntent: "Browsing",
    vehicleInterest: "General browsing",
    suggestedSms: `Thanks for calling ${DEALERSHIP}. Happy to help when you're ready.`,
  },
  {
    id: "a-10",
    callId: "c-10",
    summary: "Trade-in + upgrade to mid-size 4WD SUV.",
    leadScore: "warm",
    scoreReason: "Trade-in + upgrade intent",
    customerIntent: "Purchase",
    vehicleInterest: "Mid-size 4WD SUV",
    suggestedSms: `Hi Amanda, we can pull trade value for your vehicle and show 4WD SUVs today. Reply YES.`,
  },
  {
    id: "a-11",
    callId: "c-11",
    summary: "Wants to purchase ASAP; specific SUV on site; can come in today.",
    leadScore: "hot",
    scoreReason: "ASAP purchase intent + specific vehicle",
    customerIntent: "Purchase",
    vehicleInterest: "Specific used SUV",
    suggestedSms: `Hi Daniel, that SUV is still available. Come by today — we'll hold it for a short time.`,
  },
];

const CALL_NEXT_STEPS: CallNextStep[] = [
  { id: "ns-01", callId: "c-01", text: "Book test drive Thursday at 2 PM", done: false },
  { id: "ns-02", callId: "c-01", text: "Send 3 SUV options by SMS", done: false },
  { id: "ns-03", callId: "c-02", text: "Email trade-in estimate", done: false },
  { id: "ns-04", callId: "c-03", text: "Hold F-150 until 5 PM", done: false },
  { id: "ns-05", callId: "c-04", text: "Prepare lease buyout comparison", done: false },
  { id: "ns-06", callId: "c-06", text: "Start pre-qualification", done: false },
  { id: "ns-07", callId: "c-07", text: "Share warranty details", done: false },
  { id: "ns-08", callId: "c-08", text: "Confirm tomorrow test drive slot", done: false },
  { id: "ns-09", callId: "c-10", text: "Pull trade value", done: false },
  { id: "ns-10", callId: "c-11", text: "Confirm SUV availability with lot", done: false },
];

const SMS_LOGS: SmsLog[] = [];

export function buildSeedData(): Dataset {
  return {
    agents: AGENTS,
    calls: CALLS.map((c) => ({ ...c, isTest: false })),
    transcriptSegments: TRANSCRIPT_SEGMENTS,
    analyses: ANALYSES,
    callNextSteps: CALL_NEXT_STEPS,
    smsLogs: SMS_LOGS,
  };
}
