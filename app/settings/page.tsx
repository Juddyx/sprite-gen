import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("*").eq("id", user.id).single();

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/[0.06]">
        <Link href="/" className="text-sm font-bold">✦ SpriteGen</Link>
        <Link href="/dashboard" className="text-sm text-white/40 hover:text-white/70 transition-colors">Dashboard</Link>
      </nav>
      <div className="max-w-xl mx-auto px-8 py-12 space-y-8">
        <h1 className="text-2xl font-bold">Settings</h1>
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-widest">Account</h2>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/60">Email</span>
            <span className="text-sm text-white/40">{user.email}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/60">Plan</span>
            <span className="text-sm text-white/40 capitalize">{profile?.plan ?? "free"}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/60">Credits remaining</span>
            <span className="text-sm text-white/40">{profile?.credits ?? 0}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-widest">Billing</h2>
          {profile?.stripe_customer_id ? (
            <form action="/api/stripe/portal" method="POST">
              <button type="submit" className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/[0.04] transition-colors">
                Manage subscription
              </button>
            </form>
          ) : (
            <Link href="/pricing" className="inline-block rounded-xl border border-white/10 px-4 py-2 text-sm text-white/60 hover:bg-white/[0.04] transition-colors">
              Upgrade plan
            </Link>
          )}
        </div>
        <form action="/api/auth/signout" method="POST">
          <button type="button" onClick={async () => {
            const { createClient } = await import("@/lib/supabase/client");
            const supabase = createClient();
            await supabase.auth.signOut();
            window.location.href = "/";
          }} className="text-sm text-red-400/70 hover:text-red-400 transition-colors">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
