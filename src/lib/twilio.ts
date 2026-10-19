import crypto from "crypto";

/**
 * Validates X-Twilio-Signature per Twilio docs:
 * base64(HMAC-SHA1(AuthToken, fullUrl + sortedPostParams))
 */
export function validateTwilioSignature(
  url: string,
  params: Record<string, string | undefined>,
  signature: string | undefined,
): boolean {
  const secret = process.env.TWILIO_AUTH_TOKEN;
  if (!secret || !signature) return false;

  let data = url;
  const keys = Object.keys(params)
    .filter((k) => params[k] !== undefined)
    .sort();
  for (const k of keys) data += `${k}${params[k]}`;

  const expected = crypto
    .createHmac("sha1", secret)
    .update(Buffer.from(data, "utf8"))
    .digest("base64");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature.trim());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
