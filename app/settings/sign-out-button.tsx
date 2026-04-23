"use client";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }
  return (
    <button type="button" onClick={signOut} className="text-sm text-red-400/70 hover:text-red-400 transition-colors">
      Sign out
    </button>
  );
}
