"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, PhoneOff, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Phase = "connecting" | "listening" | "thinking" | "speaking" | "idle";

interface PanelMsg {
  id: string;
  role: "customer" | "agent";
  text: string;
}

const PHASE_META: Record<Phase, { label: string; dot: string }> = {
  connecting: { label: "Connecting…", dot: "bg-amber-400 animate-pulse" },
  listening: { label: "Listening", dot: "bg-emerald-500 animate-pulse" },
  thinking: { label: "Thinking…", dot: "bg-blue-500 animate-pulse" },
  speaking: { label: "Speaking", dot: "bg-blue-500 animate-pulse" },
  idle: { label: "Mic off", dot: "bg-muted-foreground" },
};

const QUICK_PROMPTS = [
  "Used SUV under $25K for my family",
  "Can I test drive this week?",
  "My name is Mike Johnson",
];

function WaveBars({ active }: { active: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-0.5" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "w-0.5 rounded-full bg-primary",
            active ? "animate-wave-bar h-3.5" : "h-1.5 opacity-40",
          )}
          style={active ? { animationDelay: `${i * 0.12}s` } : undefined}
        />
      ))}
    </span>
  );
}

/* Minimal Web Speech API typings (not in the TS DOM lib). */
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: { isFinal: boolean; 0: { transcript: string } };
  };
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function recognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function SimulateSalesCall() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [msgs, setMsgs] = useState<PanelMsg[]>([]);
  const [interim, setInterim] = useState("");
  const [input, setInput] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [ttsSupported] = useState(
    () => typeof window !== "undefined" && "speechSynthesis" in window,
  );
  const [micOn, setMicOn] = useState(false);
  const [active, setActive] = useState(false);

  const phaseRef = useRef<Phase>("idle");
  const callIdRef = useRef<string | null>(null);
  const micWantedRef = useRef(false);
  const busyRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        /* noop */
      }
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, interim]);

  function setPhase(p: Phase) {
    phaseRef.current = p;
    setPhaseState(p);
  }

  function speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        resolve();
        return;
      }
      try {
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = synth.getVoices();
        const pick =
          voices.find(
            (v) =>
              /en(-|_)US/i.test(v.lang) &&
              /female|samantha|zira|jenny|aria|google us english/i.test(v.name),
          ) ??
          voices.find((v) => /^en/i.test(v.lang)) ??
          voices[0];
        if (pick) utterance.voice = pick;
        utterance.rate = 1.03;

        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        utterance.onend = done;
        utterance.onerror = done;
        synth.cancel();
        synth.speak(utterance);
        setTimeout(done, Math.min(30_000, 4000 + text.length * 90));
      } catch {
        resolve();
      }
    });
  }

  function getRecognition(): SpeechRecognitionLike | null {
    if (recognitionRef.current) return recognitionRef.current;
    const Ctor = recognitionCtor();
    if (!Ctor) return null;

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interimText += result[0].transcript;
      }
      setInterim(interimText);
      const final = finalText.trim();
      if (final && phaseRef.current === "listening" && !busyRef.current) {
        void onUserText(final);
      }
    };

    rec.onend = () => {
      if (
        micWantedRef.current &&
        phaseRef.current === "listening" &&
        callIdRef.current
      ) {
        setTimeout(() => {
          try {
            rec.start();
          } catch {
            /* already started */
          }
        }, 250);
      }
    };

    rec.onerror = (event) => {
      const error = event.error;
      if (error === "not-allowed" || error === "service-not-allowed") {
        micWantedRef.current = false;
        setMicOn(false);
        if (callIdRef.current && phaseRef.current === "listening") setPhase("idle");
        setNote("Microphone access was blocked — type as the customer instead.");
      } else if (error === "network") {
        setNote("Speech service unreachable — type as the customer instead.");
      }
    };

    recognitionRef.current = rec;
    return rec;
  }

  function startRecognition() {
    const rec = getRecognition();
    if (!rec) return;
    try {
      rec.start();
    } catch {
      /* already running */
    }
  }

  function stopRecognition() {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* not running */
    }
  }

  async function onUserText(text: string) {
    const callId = callIdRef.current;
    if (!callId || busyRef.current) return;
    busyRef.current = true;
    setInterim("");
    setMsgs((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}-${Math.round(Math.random() * 1e3)}`,
        role: "customer",
        text,
      },
    ]);
    setPhase("thinking");
    stopRecognition();

    let reply = "";
    try {
      const res = await fetch("/api/demo-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "message", callId, text }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      reply = (data.reply ?? "").trim() || "Sorry, could you say that again?";
    } catch {
      reply =
        "Sorry, I lost you for a second — want me to text a few SUV options after we hang up?";
    } finally {
      busyRef.current = false;
    }

    setMsgs((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}-${Math.round(Math.random() * 1e3)}`,
        role: "agent",
        text: reply,
      },
    ]);
    setPhase("speaking");
    await speak(reply);

    if (!callIdRef.current) return;
    if (micWantedRef.current) {
      setPhase("listening");
      startRecognition();
    } else {
      setPhase("idle");
    }
  }

  async function begin() {
    setMsgs([]);
    setInterim("");
    setNote(null);
    setPhase("connecting");
    try {
      const res = await fetch("/api/demo-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start" }),
      });
      const data = (await res.json()) as {
        callId?: string;
        greeting?: string;
        error?: string;
      };
      if (!res.ok || !data.callId) throw new Error(data.error ?? "start failed");
      callIdRef.current = data.callId;
      setActive(true);
      router.refresh();

      if (data.greeting) {
        setMsgs([{ id: "greeting", role: "agent", text: data.greeting }]);
        if (ttsSupported) {
          setPhase("speaking");
          await speak(data.greeting);
        }
      }
      if (!callIdRef.current) return;
      if (micWantedRef.current && recognitionCtor()) {
        setPhase("listening");
        startRecognition();
      } else {
        if (!recognitionCtor()) {
          setNote("Voice input isn't supported in this browser — type as the customer instead.");
        }
        setPhase("idle");
      }
    } catch {
      setNote("Could not start a session — check the dev server is running.");
      setPhase("idle");
      setActive(false);
    }
  }

  async function endCallOnServer(callId: string, keepalive = true) {
    try {
      await fetch("/api/demo-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "end", callId }),
        keepalive,
      });
    } catch {
      /* noop */
    }
  }

  async function finish() {
    const callId = callIdRef.current;
    callIdRef.current = null;
    micWantedRef.current = false;
    busyRef.current = false;
    stopRecognition();
    setInterim("");
    setMicOn(false);
    setActive(false);
    setPhase("idle");
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* noop */
    }

    if (!callId) return;

    await endCallOnServer(callId, true);
    setNote("Call sent to the pipeline — watch status flip on Calls.");
    router.refresh();
  }

  useEffect(() => {
    function flushActiveCall() {
      const callId = callIdRef.current;
      if (!callId) return;
      callIdRef.current = null;
      void endCallOnServer(callId, true);
    }
    window.addEventListener("pagehide", flushActiveCall);
    window.addEventListener("beforeunload", flushActiveCall);
    return () => {
      window.removeEventListener("pagehide", flushActiveCall);
      window.removeEventListener("beforeunload", flushActiveCall);
    };
  }, []);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      const supported = recognitionCtor() !== null;
      micWantedRef.current = supported;
      setMicOn(supported);
      void begin();
    } else {
      void finish();
    }
  }

  function toggleMic() {
    if (!recognitionCtor()) {
      setNote("Voice input isn't supported in this browser — type as the customer instead.");
      return;
    }
    if (micWantedRef.current) {
      micWantedRef.current = false;
      setMicOn(false);
      stopRecognition();
      setPhase("idle");
    } else {
      if (!callIdRef.current) return;
      micWantedRef.current = true;
      setMicOn(true);
      setPhase("listening");
      startRecognition();
    }
  }

  async function submitText(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || !callIdRef.current || busyRef.current) return;
    setInput("");
    await onUserText(text);
  }

  const meta = PHASE_META[phase];
  const live =
    phase === "listening" || phase === "speaking" || phase === "thinking";
  const busy = phase === "thinking" || phase === "speaking" || phase === "connecting";
  const showPrompts = active && msgs.length <= 1 && !busy;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button
          size="sm"
          className="gap-1.5 rounded-[10px] bg-primary text-primary-foreground shadow-soft hover:bg-[var(--primary-hover)]"
        >
          <Mic className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span className="hidden sm:inline">Simulate sales call</span>
          <span className="sm:hidden">Simulate</span>
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 border-l border-border bg-white p-0 sm:max-w-md"
      >
        <SheetHeader className="space-y-0 border-b border-border bg-gradient-to-b from-[#f7f9fd] to-white px-4 py-3.5 text-left">
          <div className="flex items-start gap-3">
            <span className="relative mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ai-gradient text-sm font-bold text-white shadow-soft">
              JM
              {live ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400" />
                  <span className="relative h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                </span>
              ) : null}
            </span>
            <div className="min-w-0 flex-1">
              <SheetTitle className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
                Jessica Moore
                <WaveBars active={phase === "speaking" || phase === "thinking"} />
              </SheetTitle>
              <SheetDescription className="mt-0.5 text-xs leading-snug">
                Summit Auto Sales · you are the customer
              </SheetDescription>
              <div className="mt-2 flex items-center gap-1.5">
                <span
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full",
                    meta.dot,
                    phase === "idle" && "animate-none",
                  )}
                />
                <span className="text-[11px] font-medium text-muted-foreground">
                  {meta.label}
                </span>
              </div>
            </div>
          </div>
        </SheetHeader>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[radial-gradient(28rem_20rem_at_100%_0%,#eef3ff_0%,#ffffff_70%)] px-4 py-4"
        >
          {msgs.length === 0 && phase === "connecting" ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-center animate-fade-up">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                …
              </span>
              <p className="text-sm font-medium text-foreground">Connecting to Jessica</p>
              <p className="text-xs text-muted-foreground">
                Demo call — no Twilio required
              </p>
            </div>
          ) : null}

          {msgs.map((m) => {
            const agent = m.role === "agent";
            return (
              <div
                key={m.id}
                className={cn(
                  "flex gap-2 animate-fade-up",
                  agent ? "" : "justify-end",
                )}
              >
                {agent ? (
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ai-gradient text-[10px] font-semibold text-white shadow-soft">
                    J
                  </span>
                ) : null}
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-soft",
                    agent
                      ? "rounded-tl-md border border-border/80 bg-white text-foreground"
                      : "rounded-tr-md bg-primary text-white",
                  )}
                >
                  {m.text}
                </div>
              </div>
            );
          })}

          {phase === "thinking" ? (
            <div className="flex items-center gap-2 pl-9 text-xs text-muted-foreground animate-fade-up">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400"
                  style={{ animationDelay: "0.3s" }}
                />
              </span>
              Jessica is typing…
            </div>
          ) : null}

          {interim ? (
            <p className="pl-9 text-xs italic text-muted-foreground animate-fade-up">
              {interim}
            </p>
          ) : null}

          {showPrompts ? (
            <div className="space-y-2 pt-1 animate-fade-up">
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                Try saying
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={!active || busy}
                    onClick={() => void onUserText(prompt)}
                    className="rounded-full border border-border bg-white px-3 py-1.5 text-left text-xs font-medium text-foreground shadow-soft transition hover:border-primary/40 hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {note ? (
            <p className="rounded-[12px] border border-emerald-200/80 bg-[#E6F7EF] px-3 py-2.5 text-xs font-medium text-[#0B6B43] animate-fade-up">
              {note}
            </p>
          ) : null}
        </div>

        <div className="border-t border-border bg-white px-4 py-3">
          <form onSubmit={submitText} className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type as the customer…"
              className="h-10 flex-1 rounded-[10px] bg-[#f7f9fd]"
              disabled={phase === "connecting" || !active}
            />
            <Button
              type="submit"
              size="icon-sm"
              variant="outline"
              aria-label="Send message"
              disabled={!input.trim() || !active}
              className="h-10 w-10 rounded-[10px]"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant={micOn && phase === "listening" ? "default" : "outline"}
              onClick={toggleMic}
              aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
              className={cn(
                "h-10 w-10 rounded-[10px]",
                micOn &&
                  phase === "listening" &&
                  "bg-primary text-white hover:bg-[var(--primary-hover)]",
              )}
            >
              {micOn && phase === "listening" ? (
                <Mic className="h-3.5 w-3.5" />
              ) : (
                <MicOff className="h-3.5 w-3.5" />
              )}
            </Button>
          </form>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleOpenChange(false)}
            disabled={!active}
            className="mt-2.5 h-9 w-full gap-1.5 rounded-[10px] border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            End call & analyze
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
