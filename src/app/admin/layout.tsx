import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Award, FolderKanban, LogOut, Settings, Wrench } from "lucide-react";
import { signOutAction } from "@/lib/actions/portfolio";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090B]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-sm font-medium text-white">
              Portfolio Admin
            </Link>

            <nav className="flex items-center gap-1 overflow-x-auto">
              <Link
                href="/admin"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <FolderKanban className="h-3.5 w-3.5" />
                <span>Projects</span>
              </Link>
              <Link
                href="/admin/tools"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>Tools</span>
              </Link>
              <Link
                href="/admin/experience"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Experience</span>
              </Link>
              <Link
                href="/admin/settings"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Profile &amp; Categories</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
            >
              <span>View Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {configured && (
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </header>

      {!configured && (
        <div className="border-b border-amber-500/20 bg-amber-500/10 px-6 py-3">
          <div className="mx-auto max-w-6xl text-xs text-amber-200">
            <strong>Preview Mode:</strong> Supabase belum terhubung. Salin{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5">.env.example</code> ke{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5">.env.local</code>, isi
            URL &amp; Anon Key Supabase, dan jalankan{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5">supabase/schema.sql</code>{" "}
            untuk mengaktifkan Login &amp; CRUD database.
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
