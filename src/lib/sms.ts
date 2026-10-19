export interface SmsResult {
  status: "sent" | "failed";
  simulated: boolean;
  body: string;
  to: string;
}

export function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return `+${digits}`;
}

export function smsConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_PHONE_NUMBER,
  );
}

export async function sendSms(to: string, body: string): Promise<SmsResult> {
  const target = toE164(to);
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  ) {
    return sendTwilio(target, body);
  }
  console.log(`[sms:demo] to ${target}: ${body}`);
  return { status: "sent", simulated: true, body, to: target };
}

async function sendTwilio(target: string, body: string): Promise<SmsResult> {
  try {
    const { default: Twilio } = await import("twilio");
    const client = Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
    const message = await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER,
      to: target,
      body,
    });
    return {
      status: message.status === "failed" ? "failed" : "sent",
      simulated: false,
      body,
      to: target,
    };
  } catch (error) {
    console.error("[sms] send failed", error);
    return { status: "failed", simulated: false, body, to: target };
  }
}
