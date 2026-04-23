"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import SpriteViewer from "@/components/viewer/sprite-viewer";
import type { Generation } from "@/types/database";

type Phase = "idle" | "generating" | "done" | "error";

const STYLES = [
  { value: "rpg", label: "RPG" },
  { value: "platformer", label: "Platformer" },
  { value: "top-down", label: "Top-Down" },
  { value: "sci-fi", label: "Sci-Fi" },
  { value: "horror", label: "Horror" },
  { value: "cute", label: "Cute" },
];

const SIZES = [
  { value: "16", label: "16×16" },
  { value: "32", label: "32×32" },
  { value: "64", label: "64×64" },
  { value: "128", label: "128×128" },
  { value: "256", label: "256×256" },
];

const TYPES = [
  { value: "character", label: "Character" },
  { value: "enemy", label: "Enemy" },
  { value: "item", label: "Item" },
  { value: "weapon", label: "Weapon" },
  { value: "tile", label: "Tile" },
  { value: "icon", label: "Icon" },
  { value: "building", label: "Building" },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-2">
      {children}
    </p>
  );
}

const STAGES = [
  { label: "Queuing request…", until: 5 },
  { label: "Initializing model…", until: 15 },
  { label: "Generating sprite…", until: 70 },
  { label: "Uploading to storage…", until: 90 },
  { label: "Almost done…", until: 98 },
];
function stageLabel(p: number) {
  return (STAGES.find((s) => p < s.until) ?? STAGES.at(-1))!.label;
}

export function GenerateClient({ initialCredits }: { initialCredits: number }) {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("rpg");
  const [size, setSize] = useState("64");
  const [type, setType] = useState("character");

  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [generation, setGeneration] = useState<Generation | null>(null);
  const [credits, setCredits] = useState(initialCredits);
  const [history, setHistory] = useState<Generation[]>([]);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (pollTimer.current) clearTimeout(pollTimer.current); }, []);

  useEffect(() => {
    fetch("/api/generations")
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setHistory(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (phase !== "generating") return;
    const id = setInterval(() => setProgress((p) => Math.min(p + (98 - p) / 30, 97.9)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  async function poll(id: string, attempt = 0) {
    if (attempt > 60) { setPhase("error"); toast.error("Generation timed out."); return; }
    try {
      const res = await fetch(`/api/generations?id=${id}`);
      if (!res.ok) throw new Error();
      const data: Generation = await res.json();
      if (data.status === "completed") {
        setProgress(100);
        setGeneration(data);
        setCredits((c) => Math.max(0, c - 1));
        setHistory((h) => [data, ...h.filter((g) => g.id !== data.id)]);
        setPhase("done");
        toast.success("Sprite ready!");
      } else if (data.status === "failed") {
        setPhase("error");
        toast.error("Generation failed. Credit refunded.");
      } else {
        pollTimer.current = setTimeout(() => poll(id, attempt + 1), 4000);
      }
    } catch {
      pollTimer.current = setTimeout(() => poll(id, attempt + 1), 4000);
    }
  }

  async function handleGenerate() {
    if (!prompt.trim()) { toast.error("Please enter a prompt"); return; }
    if (credits <= 0) { toast.error("No credits remaining."); return; }
    setPhase("generating"); setProgress(0); setGeneration(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, size, type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      poll(data.id);
    } catch (err) {
      setPhase("error");
      toast.error(err instanceof Error ? err.message : "Generation failed");
    }
  }

  return (
    <div className="flex -mx-6 -my-8 overflow-hidden bg-[#0a0a0a]" style={{ height: "calc(100vh - 3.5rem)" }}>

      {/* ── Left panel ── */}
      <div className="flex w-72 shrink-0 flex-col border-r border-white/[0.06] bg-[#111] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-5">

          <div>
            <SectionLabel>Prompt</SectionLabel>
            <Textarea
              placeholder="A knight in silver armour…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={phase === "generating"}
              className="min-h-24 resize-none text-sm bg-white/[0.04] border-white/[0.08] text-white placeholder:text-white/20 focus-visible:ring-white/20"
              maxLength={300}
            />
            <p className="mt-1 text-right text-[10px] text-white/20">{prompt.length}/300</p>
          </div>

          <div>
            <SectionLabel>Style</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {STYLES.map((o) => (
                <button key={o.value} type="button" onClick={() => setStyle(o.value)}
                  className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    style === o.value ? "bg-white text-black" : "bg-white/[0.06] text-white/50 hover:bg-white/10 hover:text-white/80")}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <SectionLabel>Sprite Type</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {TYPES.map((o) => (
                <button key={o.value} type="button" onClick={() => setType(o.value)}
                  className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    type === o.value ? "bg-white text-black" : "bg-white/[0.06] text-white/50 hover:bg-white/10 hover:text-white/80")}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <SectionLabel>Size</SectionLabel>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((o) => (
                <button key={o.value} type="button" onClick={() => setSize(o.value)}
                  className={cn("rounded-full px-3 py-1 text-xs font-mono font-medium transition-colors",
                    size === o.value ? "bg-white text-black" : "bg-white/[0.06] text-white/50 hover:bg-white/10 hover:text-white/80")}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate button */}
        <div className="shrink-0 border-t border-white/[0.06] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/30">
            <span>Credits</span>
            <span className={cn("font-semibold tabular-nums", credits <= 2 ? "text-red-400" : "text-white/60")}>
              {credits} remaining
            </span>
          </div>
          {credits <= 0 ? (
            <Link href="/pricing"
              className="flex w-full items-center justify-center rounded-xl py-3 text-sm font-semibold text-black"
              style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
              Upgrade to continue
            </Link>
          ) : (
            <button type="button" onClick={handleGenerate}
              disabled={phase === "generating" || !prompt.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-black transition-opacity disabled:opacity-40"
              style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
              {phase === "generating" ? (
                <><span className="size-4 animate-spin rounded-full border-2 border-black/20 border-t-black/80" />Generating…</>
              ) : <>✦ Generate Sprite</>}
            </button>
          )}
        </div>
      </div>

      {/* ── Center: viewer ── */}
      <div className="relative flex flex-1 flex-col bg-[#0d0d0d]">
        {generation?.image_url ? (
          <SpriteViewer url={generation.image_url} size={generation.sprite_size ?? size} />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 select-none">
            {phase === "idle" && (
              <>
                <div className="size-20 rounded-2xl border border-white/10 bg-white/[0.03] flex items-center justify-center text-4xl">✦</div>
                <p className="text-sm text-white/20">Enter a prompt and hit Generate</p>
              </>
            )}
            {phase === "error" && (
              <>
                <div className="size-20 rounded-2xl border border-red-500/20 bg-red-500/5 flex items-center justify-center text-4xl">✕</div>
                <p className="text-sm text-red-400/80">Generation failed — credit refunded</p>
                <button type="button" onClick={() => setPhase("idle")}
                  className="mt-1 text-xs text-white/30 underline underline-offset-2 hover:text-white/60">Try again</button>
              </>
            )}
          </div>
        )}

        {/* Progress overlay */}
        {phase === "generating" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d0d0d]/90 gap-6">
            <div className="relative size-24">
              <svg className="absolute inset-0 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4"/>
                <circle cx="48" cy="48" r="40" fill="none" stroke="url(#spriteGrad)" strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - progress / 100)}`}
                  style={{ transition: "stroke-dashoffset 0.8s ease" }}/>
                <defs>
                  <linearGradient id="spriteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a78bfa"/>
                    <stop offset="100%" stopColor="#ec4899"/>
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-semibold text-white tabular-nums">{Math.round(progress)}%</span>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-white/80">{stageLabel(progress)}</p>
              <p className="mt-1 text-xs text-white/30">&ldquo;{prompt}&rdquo;</p>
            </div>
          </div>
        )}

        {/* Bottom bar when viewing */}
        {generation?.image_url && (
          <div className="shrink-0 flex items-center justify-between gap-3 border-t border-white/[0.06] bg-[#111] px-4 py-3">
            <p className="truncate text-xs text-white/40 max-w-xs">&ldquo;{generation.prompt}&rdquo;</p>
            <button type="button"
              onClick={() => { setPhase("idle"); setGeneration(null); setProgress(0); }}
              className="rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 transition-colors shrink-0">
              New
            </button>
          </div>
        )}
      </div>

      {/* ── Right panel: history ── */}
      <div className="flex w-52 shrink-0 flex-col border-l border-white/[0.06] bg-[#111]">
        <div className="shrink-0 border-b border-white/[0.06] px-4 py-3">
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">History</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {history.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-xs text-white/20">No sprites yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {history.map((g) => (
                <button key={g.id} type="button"
                  onClick={() => { setGeneration(g); setPhase("done"); }}
                  title={g.prompt}
                  className="aspect-square rounded-lg border border-white/[0.06] bg-white/[0.03] overflow-hidden hover:border-white/20 transition-colors">
                  {g.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.image_url} alt={g.prompt} className="w-full h-full object-contain p-1"
                      style={{ imageRendering: "pixelated" }} />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className={cn("text-[8px]",
                        g.status === "failed" ? "text-red-400/60" : "text-white/20")}>
                        {g.status === "failed" ? "✕" : "⋯"}
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
