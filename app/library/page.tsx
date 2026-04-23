import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";

export default async function LibraryPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const { data: generations } = await admin
    .from("generations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/[0.06]">
        <Link href="/" className="text-sm font-bold">✦ SpriteGen</Link>
        <div className="flex items-center gap-4">
          <Link href="/generate" className="text-sm text-white/40 hover:text-white/70 transition-colors">Generate</Link>
          <Link href="/dashboard" className="text-sm text-white/40 hover:text-white/70 transition-colors">Dashboard</Link>
        </div>
      </nav>
      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">My Sprites</h1>
          <Link href="/generate" className="rounded-xl px-4 py-2 text-sm font-semibold text-black"
            style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
            Generate new
          </Link>
        </div>
        {generations && generations.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {generations.map((g) => (
              <div key={g.id} className="group relative aspect-square rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
                {g.image_url ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.image_url} alt={g.prompt} className="w-full h-full object-contain p-2"
                      style={{ imageRendering: "pixelated" }} />
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                      <p className="text-[10px] text-white/80 text-center line-clamp-2">{g.prompt}</p>
                      <a href={g.image_url} download className="text-[10px] rounded-lg bg-white/10 px-2 py-1 hover:bg-white/20 transition-colors">
                        Download
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className={`text-[10px] ${g.status === "failed" ? "text-red-400/60" : "text-white/20"}`}>{g.status}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="text-sm text-white/30 mb-4">No sprites yet</p>
            <Link href="/generate" className="rounded-xl px-5 py-2 text-sm font-semibold text-black"
              style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
              Generate your first sprite
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
