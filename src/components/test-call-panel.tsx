"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileAudio, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const SAMPLES: { id: string; label: string; score: "Hot" | "Warm" | "Cold"; text: string }[] = [
  {
    id: "hot-suv",
    label: "Hot · SUV test drive",
    score: "Hot",
    text: `Agent: Thanks for calling Summit Auto Sales, this is Jessica Moore. How can I help you today?
Customer: Hi Jessica, my name is Arjun Patel. I'm looking for a used SUV under twenty-five thousand for my family.
Agent: Perfect timing — we have several solid SUVs in that range. What's your timeline?
Customer: I'd like to test drive this week if possible. Thursday afternoon works best for me.
Agent: Thursday at three works. I can hold three options under twenty-five K and text them over after this call.
Customer: That would be great. My number is five five five zero one four two zero one zero.
Agent: Got it, Arjun. You're set for Thursday at three. Talk soon.`,
  },
  {
    id: "warm-sedan",
    label: "Warm · sedan later",
    score: "Warm",
    text: `Agent: Summit Auto Sales, David Chen speaking. How can I help?
Customer: Hi, this is Priya Sharma. I'm thinking about a reliable used sedan, something around twenty thousand.
Agent: Nice — we have a few clean Camrys and Accords in that neighborhood. When were you hoping to come in?
Customer: Not sure yet. Maybe in the next couple of weeks. I'm still comparing prices online.
Agent: Totally fine. Want me to email or text a short list so you can look them over at home?
Customer: A text would help. No rush on a test drive for now.
Agent: I'll send three sedan options under twenty K today. Whenever you're ready we can book a visit.
Customer: Thanks, David. Appreciate it.`,
  },
  {
    id: "cold-browse",
    label: "Cold · just looking",
    score: "Cold",
    text: `Agent: Marcus Lee at Summit Auto Sales. How may I assist?
Customer: Hi, this is Vikram Malhotra. I'm just calling to see what you have on the lot. Not really buying right now.
Agent: No problem. Are you browsing SUVs, trucks, or cars?
Customer: Honestly just looking. Maybe later this year if prices drop. No budget set.
Agent: Got it. I can send a general inventory link if that helps.
Customer: Sure, but I probably won't reply for a while. I'm not ready to test drive or talk financing.
Agent: Understood. I'll text the inventory link and you can reach out whenever you're ready.
Customer: Okay, thanks.`,
  },
  {
    id: "hot-tradein",
    label: "Hot · trade-in + finance",
    score: "Hot",
    text: `Agent: Jessica here at Summit Auto Sales. How can I help?
Customer: Hi, my name is Meera Kapoor. I want to trade in my 2016 Honda Civic and get into a used RAV4 or CR-V.
Agent: We can work a trade-in appraisal today. What's your target payment or budget?
Customer: I'd like to stay under four hundred a month with financing, and I can put three thousand down.
Agent: That fits several AWD crossovers we have. Can you come in tomorrow morning for an appraisal and test drive?
Customer: Tomorrow at ten works. Please text me the three best RAV4 and CR-V options under thirty K.
Agent: Done — I'll send those by SMS and hold ten AM for your trade-in appraisal.
Customer: Perfect. Looking forward to it.`,
  },
];

export function TestCallPanel() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("text");
  const [activeSample, setActiveSample] = useState(SAMPLES[0].id);
  const [text, setText] = useState(SAMPLES[0].text);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function submitAudio() {
    if (!file) {
      setError("Choose an audio file first (mp3, wav, m4a, webm).");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Uploading & sending to Deepgram…");
    try {
      const form = new FormData();
      form.append("audio", file);
      const res = await fetch("/api/test-call", { method: "POST", body: form });
      const data = (await res.json()) as { error?: string; callId?: string };
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      await finish(data.callId!);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  async function submitText() {
    if (!text.trim()) {
      setError("Paste a transcript first.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Analyzing with Gemini…");
    try {
      const res = await fetch("/api/test-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as { error?: string; callId?: string };
      if (!res.ok) throw new Error(data.error ?? "Analyze failed");
      await finish(data.callId!);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  async function finish(callId: string) {
    setStatus("Queued — opening call…");
    setOpen(false);
    setFile(null);
    router.push(`/calls/${callId}`);
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          size="sm"
          data-testid="test-call-open"
          type="button"
          onClick={() => setOpen(true)}
          className="gap-1.5 rounded-full bg-primary px-3 font-semibold text-primary-foreground hover:bg-[var(--primary-hover)]"
        >
          <Upload className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span className="hidden sm:inline">Test call</span>
          <span className="sm:hidden">Test</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="space-y-1.5 border-b border-border p-0 px-6 pb-5 pt-6 pr-14">
          <SheetTitle>Test the pipeline</SheetTitle>
          <SheetDescription>
            Upload a call recording (Deepgram → Gemini) or paste a transcript
            (Gemini only). No Twilio needed.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="w-full">
              <TabsTrigger value="audio" data-testid="test-call-tab-audio" className="flex-1">
                Upload audio
              </TabsTrigger>
              <TabsTrigger value="text" data-testid="test-call-tab-text" className="flex-1">
                Paste text
              </TabsTrigger>
            </TabsList>

            <TabsContent value="audio" className="mt-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Deepgram transcribes the audio, then Gemini decides who is the
                Agent vs Customer and scores the lead.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-border bg-[#F7F9FD] px-4 py-10 text-center transition-colors hover:border-primary/40 hover:bg-[#F0F5FF]",
                  file && "border-primary/50 bg-[#EEF3FF]",
                )}
              >
                <FileAudio className="h-8 w-8 text-primary" strokeWidth={1.5} />
                {file ? (
                  <>
                    <span className="text-sm font-semibold text-foreground">
                      {file.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB · click to change
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-foreground">
                      Drop or choose an audio file
                    </span>
                    <span className="text-xs text-muted-foreground">
                      mp3, wav, m4a, webm · max 25 MB
                    </span>
                  </>
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                data-testid="test-call-audio-input"
                accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
                className="hidden"
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setError(null);
                }}
              />
              <Button
                className="w-full rounded-[10px]"
                data-testid="test-call-submit-audio"
                disabled={busy || !file}
                onClick={submitAudio}
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing…
                  </>
                ) : (
                  "Transcribe & analyze"
                )}
              </Button>
            </TabsContent>

            <TabsContent value="text" className="mt-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Skips Deepgram. Pick a demo below, or paste your own{" "}
                <code className="rounded bg-muted px-1 text-xs">Agent:</code> /{" "}
                <code className="rounded bg-muted px-1 text-xs">Customer:</code>{" "}
                lines.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setActiveSample(s.id);
                      setText(s.text);
                      setError(null);
                    }}
                    className={cn(
                      "rounded-[12px] border px-3 py-2.5 text-left transition-colors",
                      activeSample === s.id
                        ? "border-primary bg-[#EEF3FF]"
                        : "border-border bg-white hover:bg-[#F7F9FD]",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wide",
                        s.score === "Hot" && "text-[#A3182A]",
                        s.score === "Warm" && "text-[#8A4F05]",
                        s.score === "Cold" && "text-slate-500",
                      )}
                    >
                      {s.score}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-foreground">
                      {s.label.replace(/^(Hot|Warm|Cold) · /, "")}
                    </span>
                  </button>
                ))}
              </div>
              <Textarea
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setActiveSample("");
                }}
                rows={10}
                disabled={busy}
                className="rounded-[14px] border-border bg-[#F7F9FD] font-mono text-xs leading-relaxed"
              />
              <Button
                className="w-full rounded-[10px]"
                data-testid="test-call-submit-text"
                disabled={busy || !text.trim()}
                onClick={submitText}
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  "Analyze transcript"
                )}
              </Button>
            </TabsContent>
          </Tabs>

          {status ? (
            <p className="rounded-[12px] border border-[#C9D7F5] bg-[#F5F8FF] px-3 py-2 text-xs font-medium text-primary">
              {status}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-[12px] border border-[#F5C2C8] bg-[#FFF7F8] px-3 py-2 text-xs font-medium text-[#A3182A]">
              {error}
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
