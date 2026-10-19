import { NextRequest, NextResponse } from "next/server";
import { getCall, logSms } from "@/lib/db";
import { sendSms } from "@/lib/sms";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const bodyJson = await req.json();
  const body = bodyJson.body;
  const call = await getCall(id);
  if (!call) return NextResponse.json({ error: "not found" }, { status: 404 });
  const res = await sendSms(call.phone, body);
  await logSms({ callId: call.id, phone: call.phone, body, status: res.status });
  return NextResponse.json(res);
}
