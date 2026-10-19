"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function SmsComposer({
  callId,
  defaultText,
}: {
  callId: string;
  defaultText: string;
}) {
  const [text, setText] = useState(defaultText);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/calls/${callId}/sms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      if (!res.ok) throw new Error("Send failed");
      setSent(true);
    } catch {
      setError("Could not send SMS — try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <Textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSent(false);
        }}
        rows={4}
        className="rounded-[14px] border-border bg-[#F7F9FD] text-sm leading-relaxed"
        disabled={loading}
      />
      <Button
        onClick={send}
        disabled={loading || sent || !text.trim()}
        size="sm"
        className="w-full gap-1.5 rounded-[10px] bg-primary hover:bg-[var(--primary-hover)]"
      >
        {sent ? (
          <>
            <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
            SMS sent
          </>
        ) : (
          <>
            <Send className="h-3.5 w-3.5" strokeWidth={1.8} />
            {loading ? "Sending…" : "Send SMS"}
          </>
        )}
      </Button>
      {sent ? (
        <p className="rounded-[12px] border border-emerald-200/80 bg-[#E6F7EF] px-3 py-2 text-xs font-medium text-[#0B6B43]">
          Follow-up SMS sent successfully.
        </p>
      ) : null}
      {error ? (
        <p className="text-xs font-medium text-[#A3182A]">{error}</p>
      ) : null}
    </div>
  );
}
