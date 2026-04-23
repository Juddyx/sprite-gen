"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";

const PLANS = [
  { name: "Free", price: "$0", credits: 5, features: ["5 credits on signup", "64×64 sprites", "All styles"], priceId: null },
  { name: "Pro", price: "$10", credits: 50, features: ["50 credits/month", "All sizes up to 256×256", "Priority generation", "Commercial license"], priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO },
  { name: "Studio", price: "$29", credits: 500, features: ["500 credits/month", "All sizes", "Batch generation", "Commercial license", "Priority support"], priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STUDIO },
];

export default function PricingPage() {
  async function checkout(priceId: string) {
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/[0.06]">
        <Link href="/" className="text-sm font-bold">✦ SpriteGen</Link>
        <Link href="/login" className="text-sm text-white/40 hover:text-white/70 transition-colors">Sign in</Link>
      </nav>
      <div className="max-w-4xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Simple pricing</h1>
          <p className="text-white/40">Start free, upgrade when you need more.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {PLANS.map((plan, i) => (
            <div key={plan.name} className={`rounded-2xl border p-8 space-y-6 ${i === 1 ? "border-violet-500/50 bg-violet-500/[0.04]" : "border-white/[0.08] bg-white/[0.02]"}`}>
              {i === 1 && <div className="text-xs font-semibold text-violet-400 uppercase tracking-widest">Most popular</div>}
              <div>
                <p className="font-semibold text-white/80">{plan.name}</p>
                <p className="text-4xl font-bold mt-2">{plan.price}<span className="text-lg text-white/30 font-normal">/mo</span></p>
                <p className="text-sm text-white/40 mt-1">{plan.credits} credits</p>
              </div>
              <ul className="space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-white/60">
                    <span className="text-violet-400">✓</span>{f}
                  </li>
                ))}
              </ul>
              {plan.priceId ? (
                <button onClick={() => checkout(plan.priceId!)}
                  className="w-full rounded-xl py-2.5 text-sm font-semibold text-black"
                  style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
                  Get started
                </button>
              ) : (
                <Link href="/signup" className="block w-full rounded-xl border border-white/10 py-2.5 text-sm text-center text-white/60 hover:bg-white/[0.04] transition-colors">
                  Sign up free
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
