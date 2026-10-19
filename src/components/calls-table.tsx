"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { StatusBadge } from "@/components/status-badge";
import { TestBadge } from "@/components/test-badge";
import { durationLabel, initials, relativeDay, timeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Agent, Analysis, Call, LeadScore } from "@/lib/types";

type Filter = "all" | LeadScore | "test";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All calls" },
  { value: "hot", label: "Hot" },
  { value: "warm", label: "Warm" },
  { value: "cold", label: "Cold" },
  { value: "test", label: "Test" },
];

function oneLine(summary: string): string {
  const first = summary.split(/(?<=[.!?])\s+/)[0] ?? summary;
  return first.length > 96 ? `${first.slice(0, 93)}…` : first;
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function CallsTable({
  calls,
  analyses,
  agents,
}: {
  calls: Call[];
  analyses: Analysis[];
  agents: Agent[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);

  const aMap = useMemo(() => {
    const m = new Map<string, Analysis>();
    for (const a of analyses) m.set(a.callId, a);
    return m;
  }, [analyses]);

  const agMap = useMemo(() => {
    const m = new Map<string, Agent>();
    for (const ag of agents) m.set(ag.id, ag);
    return m;
  }, [agents]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {
      all: calls.length,
      hot: 0,
      warm: 0,
      cold: 0,
      test: 0,
    };
    for (const call of calls) {
      const score = aMap.get(call.id)?.leadScore;
      if (score) c[score] = (c[score] ?? 0) + 1;
      if (call.isTest) c.test += 1;
    }
    return c;
  }, [calls, aMap]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calls.filter((call) => {
      const analysis = aMap.get(call.id);
      if (filter === "test") {
        if (!call.isTest) return false;
      } else if (filter !== "all" && analysis?.leadScore !== filter) {
        return false;
      }
      if (!q) return true;
      const agent = call.agentId ? agMap.get(call.agentId) : undefined;
      return (
        (call.callerName ?? "").toLowerCase().includes(q) ||
        call.phone.toLowerCase().includes(q) ||
        (agent?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [calls, filter, query, aMap, agMap]);

  const visible = rows.slice(0, limit);

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; items: Call[] }>();
    for (const call of visible) {
      const key = dayKey(call.startedAt);
      const label = relativeDay(call.startedAt);
      const existing = map.get(key);
      if (existing) existing.items.push(call);
      else map.set(key, { label, items: [call] });
    }
    return Array.from(map.values());
  }, [visible]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setFilter(f.value);
                setLimit(10);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-white text-muted-foreground hover:bg-muted",
              )}
            >
              {f.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px] font-bold",
                  active ? "bg-white/20" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[f.value] ?? 0}
              </span>
            </button>
          );
        })}
        <div className="relative ml-auto w-full sm:w-64">
          <Search
            className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.8}
          />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(10);
            }}
            placeholder="Search name, agent, or number"
            aria-label="Search name, agent, or number"
            className="h-9 rounded-[10px] border-border bg-white pl-8 text-sm"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-[18px] border border-border bg-white">
        <Table>
          <TableHeader className="bg-table-header">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[100px] text-xs font-semibold text-muted-foreground">
                Time
              </TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground">
                Caller
              </TableHead>
              <TableHead className="text-xs font-semibold text-muted-foreground">
                Agent
              </TableHead>
              <TableHead className="min-w-[200px] text-xs font-semibold text-muted-foreground">
                Summary
              </TableHead>
              <TableHead className="w-[90px] text-xs font-semibold text-muted-foreground">
                Length
              </TableHead>
              <TableHead className="w-[100px] text-xs font-semibold text-muted-foreground">
                Score
              </TableHead>
              <TableHead className="w-[120px] text-xs font-semibold text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((group) => (
              <Fragment key={group.label}>
                <TableRow className="bg-table-header/70 hover:bg-table-header/70">
                  <TableCell
                    colSpan={8}
                    className="py-2 text-xs font-bold tracking-wide text-muted-foreground uppercase"
                  >
                    {group.label}
                  </TableCell>
                </TableRow>
                {group.items.map((call) => {
                  const analysis = aMap.get(call.id);
                  const agent = call.agentId ? agMap.get(call.agentId) : undefined;
                  return (
                    <TableRow
                      key={call.id}
                      className="group border-border hover:bg-[#F5F8FF]"
                    >
                      <TableCell className="py-3.5">
                        <Link
                          href={`/calls/${call.id}`}
                          className="block text-sm font-medium text-foreground"
                        >
                          {timeLabel(call.startedAt)}
                        </Link>
                      </TableCell>
                      <TableCell className="py-3.5">
                        <Link
                          href={`/calls/${call.id}`}
                          className="flex items-center gap-3"
                        >
                          <Avatar className="h-8 w-8 border border-border">
                            <AvatarFallback className="bg-nav-active text-[11px] font-bold text-nav-active-foreground">
                              {call.callerName ? initials(call.callerName) : "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-semibold text-foreground">
                                {call.callerName ?? "Unknown caller"}
                              </span>
                              {call.isTest ? <TestBadge /> : null}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {call.phone}
                            </span>
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="py-3.5 text-sm text-muted-foreground">
                        {agent?.name ?? "—"}
                      </TableCell>
                      <TableCell className="py-3.5">
                        <Link
                          href={`/calls/${call.id}`}
                          className="block text-sm text-muted-foreground"
                        >
                          {analysis ? oneLine(analysis.summary) : "Waiting for analysis…"}
                        </Link>
                      </TableCell>
                      <TableCell className="py-3.5 text-sm text-muted-foreground">
                        {durationLabel(call.durationSec)}
                      </TableCell>
                      <TableCell className="py-3.5">
                        {analysis ? (
                          <LeadScoreBadge score={analysis.leadScore} />
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="py-3.5">
                        <StatusBadge status={call.status} />
                      </TableCell>
                      <TableCell className="py-3.5 text-right">
                        <Link
                          href={`/calls/${call.id}`}
                          aria-label={`Open call with ${call.callerName ?? "unknown caller"}`}
                          className="inline-flex text-muted-foreground group-hover:text-primary"
                        >
                          <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-10 text-center text-sm text-muted-foreground"
                >
                  No calls match this filter.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3">
          <p className="text-xs font-medium text-muted-foreground">
            Showing {visible.length} of {rows.length} calls
          </p>
          {visible.length < rows.length ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-[10px]"
              onClick={() => setLimit((n) => n + 10)}
            >
              Load more
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
