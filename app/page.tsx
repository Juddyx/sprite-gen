import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/[0.06]">
        <span className="text-sm font-bold tracking-tight">✦ SpriteGen</span>
        <div className="flex items-center gap-4">
          <Link href="/pricing" className="text-sm text-white/40 hover:text-white/70 transition-colors">Pricing</Link>
          <Link href="/login" className="text-sm text-white/40 hover:text-white/70 transition-colors">Sign in</Link>
          <Link href="/signup" className="rounded-lg px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center gap-8 py-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs text-white/50">
          <span className="size-1.5 rounded-full bg-violet-400 animate-pulse" />
          Powered by AI
        </div>

        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight max-w-3xl leading-tight">
          Generate game sprites{" "}
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
            in seconds
          </span>
        </h1>

        <p className="text-lg text-white/40 max-w-xl">
          Describe any character, item, or tile. Get back pixel-perfect sprites ready for your game — in any size and style.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/signup" className="rounded-xl px-6 py-3 text-sm font-semibold text-black"
            style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
            Start generating free
          </Link>
          <Link href="/pricing" className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white/70 hover:bg-white/[0.04] transition-colors">
            View pricing
          </Link>
        </div>

        {/* Example sprite grid */}
        <div className="grid grid-cols-4 gap-3 mt-8 opacity-60">
          {["⚔️", "🧙", "💎", "🏰", "👾", "🌿", "🔥", "🛡️"].map((emoji, i) => (
            <div key={i} className="size-20 rounded-xl border border-white/10 bg-white/[0.03] flex items-center justify-center text-3xl">
              {emoji}
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full mt-8">
          {[
            { icon: "🎮", title: "Game-ready", desc: "PNG with transparent backgrounds, multiple sizes" },
            { icon: "🎨", title: "Any style", desc: "RPG, platformer, top-down, sci-fi and more" },
            { icon: "⚡", title: "Instant", desc: "Generated in seconds, no design skills needed" },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-left">
              <div className="text-2xl mb-3">{f.icon}</div>
              <p className="font-semibold text-sm text-white/80 mb-1">{f.title}</p>
              <p className="text-xs text-white/40">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
