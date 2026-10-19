"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function LiveRefresher({ enabled = true }: { enabled?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => router.refresh(), 2000);
    return () => clearInterval(id);
  }, [router, enabled]);
  return null;
}
