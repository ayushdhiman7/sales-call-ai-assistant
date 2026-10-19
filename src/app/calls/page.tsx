import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Clock3, Flame, Phone, PhoneCall, Thermometer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CallsTable } from "@/components/calls-table";
import { StatCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { LiveRefresher } from "@/components/live-refresher";
import {
  avgCallLength,
  callsToday,
  listAgents,
  listAnalyses,
  listCalls,
  outcomeCounts,
} from "@/lib/db";
import { durationLabel, relativeDay, timeLabel } from "@/lib/format";
import type { Analysis, Call, LeadScore } from "@/lib/types";

export const metadata = { title: "Calls · Summit Auto Sales" };

const SCORE_BAR: { key: LeadScore; label: string; color: string }[] = [
  { key: "hot", label: "Hot", color: "#A3182A" },
  { key: "warm", label: "Warm", color: "#8A4F05" },
  { key: "cold", label: "Cold", color: "#475569" },
];

export default function CallsPage() {
  return (
    <div className="w-full px-8 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Calls
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every sales call handled for Summit Auto Sales this week.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
            Main line
          </span>
          <Button
            size="sm"
            className="gap-1.5 rounded-full bg-[#EAF1FF] px-3 font-semibold text-[#1747C9] hover:bg-[#E6EEFE]"
          >
            <Phone className="h-3.5 w-3.5" strokeWidth={1.8} />
            +1 (555) 014-0100
          </Button>
        </div>
      </div>

      <Suspense fallback={<CallsSkeleton />}>
        <CallsFeed />
      </Suspense>
    </div>
  );
}

async function CallsFeed() {
  await connection();
  const [calls, analyses, agents, today, avg, counts] = await Promise.all([
    listCalls(),
    listAnalyses(),
    listAgents(),
    callsToday(),
    avgCallLength(),
    outcomeCounts(),
  ]);

  const aMap = new Map(analyses.map((a) => [a.callId, a]));
  const hotCalls = calls.filter((c) => aMap.get(c.id)?.leadScore === "hot");
  const attention = hotCalls[0] ?? null;
  const pending = calls.some(
    (c) =>
      c.status === "received" ||
      c.status === "transcribing" ||
      c.status === "analyzing",
  );
  const scored = counts.hot + counts.warm + counts.cold || 1;

  return (
    <div className="space-y-6">
      <LiveRefresher enabled={pending} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={PhoneCall}
          label="Calls today"
          value={today}
          hint={`${calls.length} this week`}
        />
        <StatCard
          icon={Flame}
          label="Hot leads"
          value={counts.hot}
          hint="Ready to buy / test drive"
          tint="danger"
        />
        <StatCard
          icon={Thermometer}
          label="Warm leads"
          value={counts.warm}
          hint="Interested, needs follow-up"
          tint="warm"
        />
        <StatCard
          icon={Clock3}
          label="Avg. call length"
          value={durationLabel(avg)}
          hint={`${agents.length} sales agents`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-[18px] border-border bg-white shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Lead mix this week
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex h-3 overflow-hidden rounded-full bg-[#F1F4F9]">
              {SCORE_BAR.map((item) => {
                const n = counts[item.key];
                if (!n) return null;
                return (
                  <span
                    key={item.key}
                    className="h-full"
                    style={{
                      width: `${(n / scored) * 100}%`,
                      backgroundColor: item.color,
                    }}
                    title={`${item.label}: ${n}`}
                  />
                );
              })}
            </div>
            <ul className="grid grid-cols-3 gap-x-4 gap-y-2">
              {SCORE_BAR.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                  </span>
                  <span className="font-semibold text-foreground">
                    {counts[item.key]}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="rounded-[18px] border-[#F5C2C8] bg-[#FFF7F8] shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-[#A3182A]">
              Hot lead to follow up
            </CardTitle>
          </CardHeader>
          <CardContent>
            {attention ? (
              <HotLeadCard
                call={attention}
                analysis={aMap.get(attention.id)!}
                total={hotCalls.length}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                No hot leads waiting right now.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <CallsTable calls={calls} analyses={analyses} agents={agents} />
    </div>
  );
}

function HotLeadCard({
  call,
  analysis,
  total,
}: {
  call: Call;
  analysis: Analysis;
  total: number;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-foreground">
          {call.callerName ?? "Unknown caller"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {analysis.summary}
        </p>
        <p className="mt-2 text-xs font-medium text-muted-foreground">
          {relativeDay(call.startedAt)} {timeLabel(call.startedAt)} ·{" "}
          {analysis.vehicleInterest}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          asChild
          size="sm"
          className="rounded-[10px] bg-primary hover:bg-[var(--primary-hover)]"
        >
          <Link href={`/calls/${call.id}`}>Open call & SMS</Link>
        </Button>
        <Button
          asChild
          size="sm"
          variant="ghost"
          className="rounded-[10px] text-[#A3182A] hover:bg-[#FDE9EB] hover:text-[#A3182A]"
        >
          <Link href="/leads">{total} hot on board</Link>
        </Button>
      </div>
    </div>
  );
}

function CallsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-[18px]" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-40 rounded-[18px]" />
        <Skeleton className="h-40 rounded-[18px]" />
      </div>
      <Skeleton className="h-96 rounded-[18px]" />
    </div>
  );
}
