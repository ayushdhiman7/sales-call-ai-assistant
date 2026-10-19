import { chatComplete, chatConfigured } from "./llm";
import {
  assignAgentCustomerRoles,
  type TranscriptLine,
} from "./transcribe";

/**
 * After Deepgram diarization, ask Gemini which side is the sales agent vs the
 * customer. Heuristic flip is the fallback when no LLM key / parse failure.
 */
export async function labelSpeakersWithAi(
  lines: TranscriptLine[],
): Promise<{ lines: TranscriptLine[]; callerName: string | null }> {
  if (lines.length === 0) return { lines, callerName: null };

  const heuristic = assignAgentCustomerRoles(lines);
  if (!chatConfigured()) {
    return { lines: heuristic, callerName: null };
  }

  const numbered = lines
    .map((l, i) => {
      const tag = l.speaker === "agent" ? "SPEAKER_A" : "SPEAKER_B";
      return `[${i}] ${tag}: ${l.text}`;
    })
    .join("\n");

  try {
    const res = await chatComplete({
      messages: [
        {
          role: "system",
          content:
            "You label speakers on a car-dealership phone call for Summit Auto Sales. " +
            "SPEAKER_A and SPEAKER_B are two different people from diarization (order is NOT reliable). " +
            "The sales AGENT greets callers, works at Summit Auto Sales, and may be named Jessica Moore, David Chen, or Marcus Lee. " +
            "The CUSTOMER is the shopper (wants a vehicle, states their name, asks about price/test drive). " +
            "Return STRICT JSON only, no markdown: " +
            '{"agent_speaker":"SPEAKER_A"|"SPEAKER_B","caller_name":string|null,"confidence":"high"|"medium"|"low"}. ' +
            "caller_name = the CUSTOMER's name only if they clearly said it (e.g. 'my name is Mike Johnson'). " +
            "Never set caller_name to Jessica, David, Marcus, or other agent names. Use null if unsure.",
        },
        {
          role: "user",
          content: `Label these turns:\n\n${numbered}`,
        },
      ],
      temperature: 0,
      maxTokens: 200,
    });

    const raw = res.content?.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "") ?? "";
    const parsed = JSON.parse(raw) as {
      agent_speaker?: string;
      caller_name?: string | null;
    };

    const agentIsA = String(parsed.agent_speaker ?? "SPEAKER_A")
      .toUpperCase()
      .includes("A");

    const relabeled: TranscriptLine[] = lines.map((l) => {
      const isA = l.speaker === "agent";
      const isAgent = agentIsA ? isA : !isA;
      return {
        speaker: isAgent ? "agent" : "customer",
        text: l.text,
        startMs: l.startMs,
      };
    });

    let callerName =
      typeof parsed.caller_name === "string" && parsed.caller_name.trim()
        ? parsed.caller_name.trim()
        : null;
    if (callerName && isAgentName(callerName)) callerName = null;

    // Sanity: agent side should contain greeting cues; if not, fall back.
    const agentBlob = relabeled
      .filter((l) => l.speaker === "agent")
      .map((l) => l.text)
      .join(" ");
    const customerBlob = relabeled
      .filter((l) => l.speaker === "customer")
      .map((l) => l.text)
      .join(" ");
    const agentLooksWrong =
      /my name is|i('m| am) looking for|just (looking|browsing)/i.test(agentBlob) &&
      /thanks for calling|summit auto|how can i help/i.test(customerBlob);

    if (agentLooksWrong) {
      console.warn("[label-speakers] Gemini result failed sanity check — using heuristic");
      return { lines: heuristic, callerName };
    }

    return { lines: relabeled, callerName };
  } catch (error) {
    console.warn("[label-speakers] Gemini labeling failed — using heuristic", error);
    return { lines: heuristic, callerName: null };
  }
}

function isAgentName(name: string): boolean {
  const lower = name.toLowerCase().trim();
  return (
    /^(jessica|david|marcus)(\s|$)/i.test(lower) ||
    lower.includes("jessica moore") ||
    lower.includes("david chen") ||
    lower.includes("marcus lee")
  );
}
