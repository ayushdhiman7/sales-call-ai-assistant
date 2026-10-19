import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
  tint = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  className?: string;
  tint?: "default" | "danger" | "warm";
}) {
  return (
    <Card
      className={cn(
        "rounded-[18px] border-border bg-white shadow-none",
        tint === "danger" && "border-[#F5C2C8] bg-[#FFF7F8]",
        tint === "warm" && "border-[#F5D9A8] bg-[#FFF8EE]",
        className,
      )}
    >
      <CardContent className="px-4 py-3.5">
        <div className="flex items-start gap-3">
          {Icon ? (
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]",
                tint === "danger"
                  ? "bg-[#FDE9EB] text-[#A3182A]"
                  : tint === "warm"
                    ? "bg-[#FFF4E0] text-[#8A4F05]"
                    : "bg-nav-active text-nav-active-foreground",
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
          ) : null}
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
              {value}
            </p>
            {hint ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
