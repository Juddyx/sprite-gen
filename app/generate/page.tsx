import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { GenerateClient } from "@/components/generate/generate-client";
import Link from "next/link";

export default async function GeneratePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("credits").eq("id", user.id).single();

  return (
    <div className="flex h-screen flex-col bg-[#0a0a0a]">
      <nav className="shrink-0 flex items-center justify-between px-6 py-3 border-b border-white/[0.06] bg-[#111] h-14">
        <Link href="/" className="text-sm font-bold">✦ SpriteGen</Link>
        <div className="flex items-center gap-4">
          <Link href="/library" className="text-xs text-white/30 hover:text-white/60 transition-colors">Library</Link>
          <Link href="/pricing" className="text-xs text-white/30 hover:text-white/60 transition-colors">Upgrade</Link>
          <Link href="/settings" className="text-xs text-white/30 hover:text-white/60 transition-colors">Settings</Link>
        </div>
      </nav>
      <div className="flex-1 overflow-hidden px-6 py-8">
        <GenerateClient initialCredits={profile?.credits ?? 0} />
      </div>
    </div>
  );
}
