import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("*").eq("id", user.id).single();
  const { data: generations } = await admin
    .from("generations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(6);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/[0.06]">
        <Link href="/" className="text-sm font-bold">✦ SpriteGen</Link>
        <div className="flex items-center gap-4">
          <Link href="/generate" className="text-sm text-white/40 hover:text-white/70 transition-colors">Generate</Link>
          <Link href="/library" className="text-sm text-white/40 hover:text-white/70 transition-colors">Library</Link>
          <Link href="/settings" className="text-sm text-white/40 hover:text-white/70 transition-colors">Settings</Link>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-8 py-12 space-y-10">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-white/40 mt-1">{user.email}</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Credits</p>
            <p className="text-3xl font-bold">{profile?.credits ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Plan</p>
            <p className="text-3xl font-bold capitalize">{profile?.plan ?? "free"}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <p className="text-xs text-white/40 uppercase tracking-widest mb-2">Sprites</p>
            <p className="text-3xl font-bold">{generations?.length ?? 0}</p>
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white/60 uppercase tracking-widest">Recent sprites</h2>
            <Link href="/library" className="text-xs text-violet-400 hover:text-violet-300">View all</Link>
          </div>
          {generations && generations.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {generations.map((g) => (
                <div key={g.id} className="aspect-square rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden flex items-center justify-center">
                  {g.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.image_url} alt={g.prompt} className="w-full h-full object-contain" style={{ imageRendering: "pixelated" }} />
                  ) : (
                    <span className="text-white/20 text-xs">{g.status}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-12 text-center">
              <p className="text-sm text-white/30 mb-4">No sprites yet</p>
              <Link href="/generate" className="rounded-xl px-5 py-2 text-sm font-semibold text-black"
                style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)" }}>
                Generate your first sprite
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
