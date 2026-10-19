import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CallStatus } from "@/lib/types";

const CONFIG: Record<CallStatus, { label: string; className: string }> = {
  received: {
    label: "Received",
    className: "border-transparent bg-[#EAF1FF] text-[#1747C9]",
  },
  transcribing: {
    label: "Transcribing…",
    className: "border-transparent bg-[#EAF1FF] text-[#1747C9]",
  },
  analyzing: {
    label: "Analyzing…",
    className: "border-transparent bg-[#EAF1FF] text-[#1747C9]",
  },
  done: {
    label: "Done",
    className: "border-transparent bg-[#E6F7EF] text-[#0B6B43]",
  },
  failed: {
    label: "Failed",
    className: "border-transparent bg-[#FDE9EB] text-[#A3182A]",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: CallStatus;
  className?: string;
}) {
  const cfg = CONFIG[status];
  const pending = status === "transcribing" || status === "analyzing";
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[12px] font-bold whitespace-nowrap",
        cfg.className,
        pending && "animate-pulse",
        className,
      )}
    >
      {cfg.label}
    </Badge>
  );
}
