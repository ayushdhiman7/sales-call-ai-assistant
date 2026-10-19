import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LeadScore } from "@/lib/types";

const CONFIG: Record<LeadScore, { label: string; className: string }> = {
  hot: {
    label: "Hot",
    className: "border-transparent bg-[#FDE9EB] text-[#A3182A]",
  },
  warm: {
    label: "Warm",
    className: "border-transparent bg-[#FFF4E0] text-[#8A4F05]",
  },
  cold: {
    label: "Cold",
    className: "border-transparent bg-[#F1F4F9] text-[#475569]",
  },
};

export function LeadScoreBadge({
  score,
  className,
}: {
  score: LeadScore;
  className?: string;
}) {
  const cfg = CONFIG[score];
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[12px] font-bold whitespace-nowrap",
        cfg.className,
        className,
      )}
    >
      {cfg.label}
    </Badge>
  );
}
