"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { CallNextStep } from "@/lib/types";

export function NextSteps({ callId }: { callId: string }) {
  const [steps, setSteps] = useState<CallNextStep[]>([]);

  useEffect(() => {
    fetch(`/api/calls/${callId}/steps`)
      .then((r) => r.json())
      .then(setSteps)
      .catch(() => {});
  }, [callId]);

  if (steps.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No next steps yet.</p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {steps.map((s) => (
        <li key={s.id}>
          <label className="flex items-start gap-2.5 text-sm leading-snug">
            <Checkbox checked={s.done} disabled className="mt-0.5" />
            <span
              className={
                s.done ? "text-muted-foreground line-through" : "text-foreground"
              }
            >
              {s.text}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
