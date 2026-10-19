import { cn } from "@/lib/utils";
import { durationLabel } from "@/lib/format";
import type { TranscriptSegment } from "@/lib/types";

export function Transcript({
  segments,
  callerName = "Customer",
  agentName = "Agent",
}: {
  segments: TranscriptSegment[];
  callerName?: string;
  agentName?: string;
}) {
  if (segments.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Transcript will appear after transcription finishes.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {segments.map((s) => {
        const agent = s.speaker === "agent";
        const sameAsAgent =
          !!callerName &&
          (callerName.trim().toLowerCase() === agentName.trim().toLowerCase() ||
            agentName
              .toLowerCase()
              .split(/\s+/)
              .some(
                (part) =>
                  part.length > 2 &&
                  callerName.trim().toLowerCase().startsWith(part),
              ));
        const customerLabel =
          callerName && !sameAsAgent ? callerName : "Customer";
        return (
          <div
            key={s.id}
            className={cn("flex gap-2.5", agent ? "" : "justify-end")}
          >
            {agent ? (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                {agentName.charAt(0)}
              </span>
            ) : null}
            <div className="min-w-0 max-w-[82%]">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">
                  {agent ? agentName : customerLabel}
                </span>
                {agent ? (
                  <span className="rounded-full bg-[#EAF1FF] px-1.5 py-0.5 text-[10px] font-bold text-[#1747C9]">
                    Agent
                  </span>
                ) : (
                  <span className="rounded-full bg-[#F1F4F9] px-1.5 py-0.5 text-[10px] font-bold text-[#475569]">
                    Customer
                  </span>
                )}
                <span className="text-[11px] text-muted-foreground">
                  {durationLabel(Math.round(s.startMs / 1000))}
                </span>
              </div>
              <div
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  agent
                    ? "rounded-tl-sm border border-border bg-white text-foreground"
                    : "rounded-tr-sm bg-primary text-white",
                )}
              >
                {s.text}
              </div>
            </div>
          </div>
        );
      })}
      <div className="flex items-center gap-3 pt-2">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          End of transcript
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
