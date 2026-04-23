"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SpriteViewerProps {
  url: string;
  size?: string;
}

const ZOOM_LEVELS = [1, 2, 4, 8, 16] as const;

export default function SpriteViewer({ url, size = "64" }: SpriteViewerProps) {
  const [zoom, setZoom] = useState<number>(8);
  const [showGrid, setShowGrid] = useState(false);
  const [bg, setBg] = useState<"checker" | "black" | "white">("checker");

  const px = parseInt(size) * zoom;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="shrink-0 flex items-center justify-between border-b border-white/[0.06] bg-[#111] px-3 py-1.5 h-10">
        {/* Zoom */}
        <div className="flex items-center gap-0.5">
          <span className="text-[10px] text-white/25 mr-1.5">Zoom</span>
          {ZOOM_LEVELS.map((z) => (
            <button key={z} type="button" onClick={() => setZoom(z)}
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-mono font-medium transition-colors",
                zoom === z ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60"
              )}>
              {z}×
            </button>
          ))}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Grid toggle */}
          <button type="button" onClick={() => setShowGrid((v) => !v)} title="Toggle pixel grid"
            className={cn("p-1.5 rounded transition-colors", showGrid ? "text-white" : "text-white/25 hover:text-white/60")}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="1" y="1" width="5" height="5"/><rect x="8" y="1" width="5" height="5"/>
              <rect x="1" y="8" width="5" height="5"/><rect x="8" y="8" width="5" height="5"/>
            </svg>
          </button>

          {/* Background options */}
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setBg("checker")} title="Transparent"
              className={cn("size-4 rounded overflow-hidden border transition-all", bg === "checker" ? "border-white/50 scale-110" : "border-white/10")}
              style={{ background: "repeating-conic-gradient(#555 0% 25%, #333 0% 50%) 0 0 / 8px 8px" }} />
            <button type="button" onClick={() => setBg("black")} title="Black background"
              className={cn("size-4 rounded border bg-black transition-all", bg === "black" ? "border-white/50 scale-110" : "border-white/10")} />
            <button type="button" onClick={() => setBg("white")} title="White background"
              className={cn("size-4 rounded border bg-white transition-all", bg === "white" ? "border-violet-400/80 scale-110" : "border-white/10")} />
          </div>
        </div>
      </div>

      {/* Canvas area */}
      <div className="flex flex-1 items-center justify-center overflow-auto bg-[#0d0d0d]"
        style={bg === "checker"
          ? { backgroundImage: "repeating-conic-gradient(#1a1a1a 0% 25%, #111 0% 50%)", backgroundSize: "20px 20px" }
          : { background: bg }
        }>
        <div className="relative" style={{ width: px, height: px }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="Generated sprite"
            width={px}
            height={px}
            style={{ imageRendering: "pixelated", width: px, height: px, display: "block" }}
          />
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)`,
                backgroundSize: `${zoom}px ${zoom}px`,
              }} />
          )}
        </div>
      </div>

      {/* Size info bar */}
      <div className="shrink-0 flex items-center justify-between border-t border-white/[0.06] bg-[#111] px-4 py-2">
        <span className="text-[11px] text-white/25">{size}×{size}px · displayed at {zoom}× zoom</span>
        <a href={url} download className="text-[11px] rounded-lg bg-white/[0.06] px-3 py-1 text-white/60 hover:bg-white/10 transition-colors">
          ↓ PNG
        </a>
      </div>
    </div>
  );
}
