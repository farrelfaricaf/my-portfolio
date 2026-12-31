"use client";

import { useState } from "react";
import { Check, Copy, Mail, MapPin } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import type { ProfileSettings } from "@/types/database";

export function FooterContact({ profile }: { profile: ProfileSettings }) {
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission is blocked
    }
  }

  return (
    <footer
      id="contact"
      className="relative scroll-mt-4 overflow-hidden bg-white pb-24 pt-20 transition-colors sm:pb-28 sm:pt-24 dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-zinc-200/90 bg-[#F8F6F1] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] sm:p-14 dark:border-white/[0.09] dark:bg-[#111114] dark:shadow-none">
            {/* Layer 1: Architectural Dot-Grid Pattern */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-35"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(120, 113, 108, 0.28) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
                maskImage:
                  "radial-gradient(ellipse at 75% 40%, black 20%, transparent 78%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at 75% 40%, black 20%, transparent 78%)",
              }}
            />

            {/* Layer 2: Ambient Champagne & Slate Mesh Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E6D5B8]/60 blur-[90px] dark:bg-[#E6D5B8]/[0.14]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-amber-200/35 blur-[100px] dark:bg-indigo-500/[0.08]"
            />

            {/* Layer 3: Subtle Editorial Watermark */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 right-8 hidden select-none font-serif text-[9rem] italic leading-none text-black/[0.035] lg:block dark:text-white/[0.03]"
            >
              Connect
            </span>

            <div className="relative z-10 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-[#E6D5B8]">
                  Get in touch
                </p>
                <h2 className="mt-3 text-balance font-serif text-3xl tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
                  Let&apos;s build something thoughtful together.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                  Open to full-time product &amp; data roles, advisory work, and select
                  freelance collaborations.
                </p>
              </div>

              {/* Right Side: Availability Pill + Email CTA & 1-Click Copy */}
              <div className="flex w-full flex-col items-start gap-4 lg:w-auto lg:items-end">
                <div className="inline-flex max-w-full flex-col items-start gap-1.5 rounded-2xl border border-zinc-300/80 bg-white/90 px-4 py-2.5 text-xs text-zinc-700 shadow-xs backdrop-blur-md sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:rounded-full sm:py-2 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span>
                      {profile.availability_text || "Available for opportunities"}
                    </span>
                  </span>
                  {profile.location && (
                    <span className="inline-flex items-center gap-1 border-l-0 pl-0 sm:border-l sm:border-black/[0.1] sm:pl-3 dark:sm:border-white/[0.1]">
                      <MapPin className="h-3 w-3 shrink-0 opacity-70" />
                      <span>{profile.location}</span>
                    </span>
                  )}
                </div>

                {profile.email && (
                  <div className="flex w-full flex-wrap items-center gap-2.5 lg:w-auto lg:justify-end">
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-black/[0.08] transition-transform duration-150 hover:bg-zinc-800 active:scale-[0.98] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E6D5B8]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email me</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-live="polite"
                      className="inline-flex max-w-full items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-3 font-mono text-xs text-zinc-900 shadow-xs transition-colors hover:border-zinc-400 hover:bg-zinc-50 sm:px-5 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.1]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 shrink-0 opacity-70" />
                          <span className="truncate">{profile.email}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-black/[0.07] pt-8 text-xs text-zinc-500 sm:flex-row dark:border-white/[0.06]">
          <p>
            © {new Date().getFullYear()} {profile.full_name}. All rights reserved.
          </p>
          <p className="font-mono">Crafted with Next.js, Framer Motion &amp; Supabase</p>
        </div>
      </div>
    </footer>
  );
}
