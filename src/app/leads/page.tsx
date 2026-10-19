import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { LeadsBoard } from "@/components/leads-board";
import { listAgents, listAnalyses, listCalls } from "@/lib/db";

export const metadata = { title: "Leads · Summit Auto Sales" };

export default function LeadsPage() {
  return (
    <div className="w-full px-8 py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Leads
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cards grouped by AI lead score from the latest sales calls.
        </p>
      </div>
      <Suspense fallback={<LeadsSkeleton />}>
        <LeadsFeed />
      </Suspense>
    </div>
  );
}

async function LeadsFeed() {
  await connection();
  const [calls, analyses, agents] = await Promise.all([
    listCalls(),
    listAnalyses(),
    listAgents(),
  ]);
  return <LeadsBoard calls={calls} analyses={analyses} agents={agents} />;
}

function LeadsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-20 rounded-full" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-[18px]" />
    </div>
  );
}
