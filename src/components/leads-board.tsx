"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { TestBadge } from "@/components/test-badge";
import { initials, relativeDay, timeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Agent, Analysis, Call, LeadScore } from "@/lib/types";

const PAGE_SIZE = 6;

const TABS: { value: LeadScore; label: string }[] = [
  { value: "hot", label: "Hot" },
  { value: "warm", label: "Warm" },
  { value: "cold", label: "Cold" },
];

export function LeadsBoard({
  calls,
  analyses,
  agents,
}: {
  calls: Call[];
  analyses: Analysis[];
  agents: Agent[];
}) {
  const [tab, setTab] = useState<LeadScore>("hot");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const aMap = useMemo(() => {
    const m = new Map<string, Analysis>();
    for (const a of analyses) m.set(a.callId, a);
    return m;
  }, [analyses]);

  const agentMap = useMemo(() => {
    const m = new Map<string, Agent>();
    for (const ag of agents) m.set(ag.id, ag);
    return m;
  }, [agents]);

  const groups = useMemo(() => {
    const g: Record<LeadScore, Array<{ c: Call; a: Analysis }>> = {
      hot: [],
      warm: [],
      cold: [],
    };
    for (const c of calls) {
      const a = aMap.get(c.id);
      if (a) g[a.leadScore].push({ c, a });
    }
    return g;
  }, [calls, aMap]);

  const counts = useMemo(
    () => ({
      hot: groups.hot.length,
      warm: groups.warm.length,
      cold: groups.cold.length,
    }),
    [groups],
  );

  const rows = groups[tab];
  const visible = rows.slice(0, limit);

  function selectTab(next: LeadScore) {
    setTab(next);
    setLimit(PAGE_SIZE);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => {
          const active = tab === t.value;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => selectTab(t.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-white text-muted-foreground hover:bg-muted",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px] font-bold",
                  active ? "bg-white/20" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[t.value]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-[18px] border border-border bg-white">
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ c, a }) => {
            const ag = c.agentId ? agentMap.get(c.agentId) : undefined;
            return (
              <Link
                key={c.id}
                href={`/calls/${c.id}`}
                className="block rounded-[14px] border border-border bg-white p-3.5 shadow-soft transition hover:border-primary/30 hover:bg-[#F5F8FF]"
              >
                <div className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-nav-active text-[11px] font-bold text-nav-active-foreground">
                    {c.callerName ? initials(c.callerName) : "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                        <span className="truncate">{c.callerName ?? c.phone}</span>
                        {c.isTest ? <TestBadge /> : null}
                      </p>
                      <LeadScoreBadge score={a.leadScore} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {ag?.name ?? "Unassigned"} · {relativeDay(c.startedAt)}{" "}
                      {timeLabel(c.startedAt)}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {a.summary}
                    </p>
                    {a.vehicleInterest ? (
                      <p className="mt-1.5 text-[11px] font-semibold text-foreground">
                        {a.vehicleInterest}
                      </p>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {rows.length === 0 ? (
          <p className="px-4 pb-8 text-center text-sm text-muted-foreground">
            No {tab} leads yet.
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
            <p className="text-xs font-medium text-muted-foreground">
              Showing {visible.length} of {rows.length} {tab} leads
            </p>
            {visible.length < rows.length ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-[10px]"
                onClick={() => setLimit((n) => n + PAGE_SIZE)}
              >
                Load more
              </Button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
