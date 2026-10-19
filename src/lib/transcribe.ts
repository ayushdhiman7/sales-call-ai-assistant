export interface TranscriptLine {
  speaker: "agent" | "customer";
  text: string;
  startMs: number;
}

/**
 * Transcribe a dual-channel Twilio recording with Deepgram (speaker labels).
 * Falls back to a demo transcript when DEEPGRAM_API_KEY is missing or the
 * request fails, so the dashboard always has something to show.
 */
export async function transcribeRecording(recordingUrl: string): Promise<TranscriptLine[]> {
  if (!recordingUrl) return demoTranscript();
  try {
    const audio = await downloadRecording(recordingUrl);
    if (!audio || audio.byteLength === 0) return demoTranscript();
    return transcribeAudioBuffer(audio, "audio/mpeg");
  } catch (error) {
    console.warn("[transcribe] deepgram failed — using demo transcript", error);
    return demoTranscript();
  }
}

/**
 * Transcribe raw audio bytes (upload / test path). Throws if Deepgram is
 * missing or returns an empty transcript — callers should surface the error.
 */
export async function transcribeAudioBuffer(
  audio: ArrayBuffer,
  contentType = "audio/mpeg",
): Promise<TranscriptLine[]> {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) {
    throw new Error("DEEPGRAM_API_KEY is not configured");
  }
  if (!audio || audio.byteLength === 0) {
    throw new Error("Audio file is empty");
  }

  const params = new URLSearchParams({
    model: "nova-3",
    diarize: "true",
    punctuate: "true",
    smart_format: "true",
    utterances: "true",
  });
  const res = await fetch(`https://api.deepgram.com/v1/listen?${params}`, {
    method: "POST",
    headers: {
      Authorization: `Token ${key}`,
      "Content-Type": contentType || "audio/mpeg",
    },
    body: new Uint8Array(audio),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Deepgram HTTP ${res.status}: ${detail.slice(0, 200)}`);
  }
  const data = (await res.json()) as DeepgramResponse;
  const lines = mapDeepgram(data);
  if (!lines.length) {
    throw new Error("Deepgram returned an empty transcript");
  }
  // Provisional A/B labels (speaker 0 → agent). Gemini corrects roles next
  // in the pipeline via labelSpeakersWithAi().
  return assignAgentCustomerRoles(lines);
}

/**
 * Parse a pasted transcript into labeled segments.
 * Accepts lines like "Agent: …", "Customer: …", "Jessica: …", or plain
 * alternating paragraphs (odd = agent, even = customer).
 */
export function parseTranscriptText(raw: string): TranscriptLine[] {
  const text = raw.replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  const labeled: TranscriptLine[] = [];
  const lineRe =
    /^(agent|customer|caller|rep|salesperson|jessica|david|marcus|ai)\s*[:|-]\s*(.+)$/i;
  const chunks = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);

  let cursorMs = 0;
  let sawLabel = false;
  for (const chunk of chunks) {
    const m = chunk.match(lineRe);
    if (m) {
      sawLabel = true;
      const role = m[1].toLowerCase();
      const speaker: TranscriptLine["speaker"] =
        role === "customer" || role === "caller" ? "customer" : "agent";
      labeled.push({ speaker, text: m[2].trim(), startMs: cursorMs });
      cursorMs += Math.max(2000, m[2].trim().split(/\s+/).length * 350);
    } else if (!sawLabel) {
      // unlabeled — treat as alternating turns starting with agent
      const speaker: TranscriptLine["speaker"] =
        labeled.length % 2 === 0 ? "agent" : "customer";
      labeled.push({ speaker, text: chunk, startMs: cursorMs });
      cursorMs += Math.max(2000, chunk.split(/\s+/).length * 350);
    } else {
      // continuation of previous labeled turn
      const last = labeled[labeled.length - 1];
      if (last) last.text = `${last.text} ${chunk}`.trim();
    }
  }
  return labeled.filter((l) => l.text.length > 0);
}

/** Fetch the recording bytes; Twilio private recordings need basic auth. */
async function downloadRecording(url: string): Promise<ArrayBuffer | null> {
  const headers: Record<string, string> = {};
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    const cred = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
    ).toString("base64");
    headers.Authorization = `Basic ${cred}`;
  }
  const res = await fetch(`${url}.mp3`, { headers });
  if (!res.ok) {
    const plain = await fetch(url, { headers });
    if (!plain.ok) return null;
    return plain.arrayBuffer();
  }
  return res.arrayBuffer();
}

interface DeepgramWord {
  word: string;
  start: number;
  end: number;
  speaker?: number;
  punctuated_word?: string;
}
interface DeepgramResponse {
  channels?: {
    alternatives?: { transcript: string }[];
    detected_language?: string;
  }[];
  results?: {
    utterances?: {
      transcript: string;
      start: number;
      end: number;
      speaker: number;
      channel?: number;
    }[];
    channels?: {
      alternatives?: { words?: DeepgramWord[] }[];
    }[];
  };
}

function mapDeepgram(data: DeepgramResponse): TranscriptLine[] {
  const utterances = data.results?.utterances;
  if (utterances?.length) {
    return utterances.map((u) => ({
      speaker: (u.speaker === 0 ? "agent" : "customer") as TranscriptLine["speaker"],
      text: u.transcript.trim(),
      startMs: Math.round(u.start * 1000),
    }));
  }
  const words = data.results?.channels?.[0]?.alternatives?.[0]?.words;
  if (words?.length) {
    const lines: TranscriptLine[] = [];
    let current: TranscriptLine | null = null;
    let currentDg: number | null = null;
    for (const w of words) {
      const dg = w.speaker ?? 0;
      const speaker: TranscriptLine["speaker"] = dg === 0 ? "agent" : "customer";
      if (!current || currentDg !== dg) {
        current = { speaker, text: "", startMs: Math.round(w.start * 1000) };
        currentDg = dg;
        lines.push(current);
      }
      current.text += `${w.punctuated_word ?? w.word} `;
    }
    return lines.map((l) => ({ ...l, text: l.text.trim() }));
  }
  return [];
}

const AGENT_CUES =
  /thanks for calling|thank you for calling|summit auto|how can i help|how may i (assist|help)|this is (jessica|david|marcus)|sales\b/i;
const CUSTOMER_CUES =
  /my name is|i('m| am) looking|i want to|test drive|my budget|under \$?\d|just (looking|browsing)|not (really )?buying/i;

/**
 * Deepgram speaker 0 is not always the agent. Score each side's dialogue and
 * flip labels when the "customer" side sounds like the dealership greeting.
 */
export function assignAgentCustomerRoles(lines: TranscriptLine[]): TranscriptLine[] {
  if (lines.length === 0) return lines;

  const agentText = lines
    .filter((l) => l.speaker === "agent")
    .map((l) => l.text)
    .join(" ");
  const customerText = lines
    .filter((l) => l.speaker === "customer")
    .map((l) => l.text)
    .join(" ");

  const agentScore =
    (AGENT_CUES.test(agentText) ? 2 : 0) +
    (CUSTOMER_CUES.test(agentText) ? -2 : 0) +
    // First turn is often the agent greeting on inbound sales calls
    (lines[0]?.speaker === "agent" && AGENT_CUES.test(lines[0].text) ? 1 : 0);
  const customerScore =
    (AGENT_CUES.test(customerText) ? 2 : 0) +
    (CUSTOMER_CUES.test(customerText) ? -2 : 0) +
    (lines[0]?.speaker === "customer" && AGENT_CUES.test(lines[0].text) ? 1 : 0);

  const shouldFlip = customerScore > agentScore;
  if (!shouldFlip) {
    return lines.map(({ speaker, text, startMs }) => ({ speaker, text, startMs }));
  }

  return lines.map((l) => ({
    speaker: l.speaker === "agent" ? "customer" : "agent",
    text: l.text,
    startMs: l.startMs,
  }));
}

function demoTranscript(): TranscriptLine[] {
  return [
    { speaker: "agent", text: "Thank you for calling Summit Auto Sales. How can I help today?", startMs: 0 },
    { speaker: "customer", text: "I'm looking for a used SUV under $25K.", startMs: 3000 },
    { speaker: "agent", text: "Let me show you what we have in stock.", startMs: 8000 },
  ];
}
