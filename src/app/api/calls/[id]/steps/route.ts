import { NextRequest, NextResponse } from "next/server";
import { listNextSteps } from "@/lib/db";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const steps = await listNextSteps(id);
  return NextResponse.json(steps);
}
