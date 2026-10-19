import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { StatusBadge } from "@/components/status-badge";
import { TestBadge } from "@/components/test-badge";
import { Transcript } from "@/components/transcript";
import { RecordingPlayer } from "@/components/recording-player";
import { SmsComposer } from "@/components/sms-composer";
import { NextSteps } from "@/components/next-steps";
import { LiveRefresher } from "@/components/live-refresher";
import {
  getAnalysis,
  getCall,
  listAgents,
  listCalls,
  listTranscript,
} from "@/lib/db";
import {
  dateLabel,
  durationLabel,
  initials,
  timeLabel,
} from "@/lib/format";

export const metadata = { title: "Call detail · Summit Auto Sales" };

export const instant = false;

export default function CallDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="w-full px-8 py-8">
      <Link
        href="/calls"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
        All calls
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <CallDetail params={params} />
      </Suspense>
    </div>
  );
}

async function CallDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const [call, segments, analysis, agents, allCalls] = await Promise.all([
    getCall(id),
    listTranscript(id),
    getAnalysis(id),
    listAgents(),
    listCalls(),
  ]);

  if (!call) {
    return (
      <div className="rounded-[18px] border border-border p-10 text-center text-sm text-muted-foreground">
        Call not found.
      </div>
    );
  }

  const agent = call.agentId ? agents.find((a) => a.id === call.agentId) : undefined;
  const idx = allCalls.findIndex((c) => c.id === call.id);
  const prev = idx >= 0 ? allCalls[idx + 1] : undefined;
  const next = idx > 0 ? allCalls[idx - 1] : undefined;
  const pending =
    call.status === "received" ||
    call.status === "transcribing" ||
    call.status === "analyzing";

  return (
    <div className="space-y-6">
      <LiveRefresher enabled={pending} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-nav-active text-lg font-bold text-nav-active-foreground">
            {call.callerName ? initials(call.callerName) : "?"}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl font-bold tracking-tight">
                {call.callerName ?? "Unknown caller"}
              </h2>
              {call.isTest ? <TestBadge /> : null}
              {analysis ? <LeadScoreBadge score={analysis.leadScore} /> : null}
              <StatusBadge status={call.status} />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <MetaChip label={call.phone} />
              <MetaChip
                label={`${dateLabel(call.startedAt)} at ${timeLabel(call.startedAt)}`}
              />
              <MetaChip label={durationLabel(call.durationSec)} />
              {agent ? <MetaChip label={agent.name} /> : null}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {prev ? (
            <Button asChild size="sm" variant="outline" className="rounded-[10px]">
              <Link href={`/calls/${prev.id}`}>
                <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                Previous
              </Link>
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="rounded-[10px]" disabled>
              <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
              Previous
            </Button>
          )}
          {next ? (
            <Button asChild size="sm" variant="outline" className="rounded-[10px]">
              <Link href={`/calls/${next.id}`}>
                Next
                <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
              </Link>
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="rounded-[10px]" disabled>
              Next
              <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="rounded-[18px] border-[#C9D7F5] bg-[#F5F8FF] shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.8} />
                AI summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {analysis ? (
                <>
                  <p className="text-[17px] leading-relaxed text-foreground">
                    {analysis.summary}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {analysis.scoreReason}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <MetaChip label={`Intent · ${analysis.customerIntent}`} />
                    <MetaChip label={analysis.vehicleInterest} />
                  </div>
                </>
              ) : (
                <p className="text-[17px] leading-relaxed text-muted-foreground">
                  Summary is being written…
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-[18px] border-border bg-white shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Transcript</CardTitle>
            </CardHeader>
            <CardContent>
              <Transcript
                segments={segments}
                callerName={call.callerName ?? "Customer"}
                agentName={agent?.name ?? "Agent"}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="rounded-[18px] border-border bg-white shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Recording</CardTitle>
            </CardHeader>
            <CardContent>
              <RecordingPlayer src={call.recordingUrl} />
            </CardContent>
          </Card>

          <Card className="rounded-[18px] border-border bg-white shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Next steps</CardTitle>
            </CardHeader>
            <CardContent>
              <NextSteps callId={call.id} />
            </CardContent>
          </Card>

          <Card className="rounded-[18px] border-border bg-white shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Follow-up SMS
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analysis?.suggestedSms ? (
                <SmsComposer
                  callId={call.id}
                  defaultText={analysis.suggestedSms}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Suggested SMS will appear after analysis.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetaChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-white px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {label}
    </span>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Skeleton className="h-28 rounded-[18px]" />
        <Skeleton className="h-96 rounded-[18px]" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-32 rounded-[18px]" />
        <Skeleton className="h-40 rounded-[18px]" />
        <Skeleton className="h-32 rounded-[18px]" />
      </div>
    </div>
  );
}
