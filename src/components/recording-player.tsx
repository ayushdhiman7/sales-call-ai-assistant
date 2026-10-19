"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RecordingPlayer({ src }: { src: string | null }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, []);

  if (!src) {
    return (
      <p className="text-sm text-muted-foreground">No recording available.</p>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-[14px] border border-border bg-[#F7F9FD] px-3 py-2.5">
      <audio ref={audioRef} src={src} preload="metadata" />
      <Button
        type="button"
        size="icon-sm"
        className="h-9 w-9 shrink-0 rounded-full bg-primary text-white hover:bg-[var(--primary-hover)]"
        onClick={() => {
          const el = audioRef.current;
          if (!el) return;
          if (el.paused) void el.play();
          else el.pause();
        }}
        aria-label={playing ? "Pause recording" : "Play recording"}
      >
        {playing ? (
          <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
        ) : (
          <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.8} />
        )}
      </Button>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">Call recording</p>
        <p className="text-xs text-muted-foreground">
          {playing ? "Playing…" : "Tap play to listen"}
        </p>
      </div>
    </div>
  );
}
