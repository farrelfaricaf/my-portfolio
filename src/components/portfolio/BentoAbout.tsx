"use client";

import { Layers, BarChart3, Code2, MapPin } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import type { ProfileSettings } from "@/types/database";

export function BentoAbout({ profile }: { profile: ProfileSettings }) {
  return (
    <section
      id="about"
      className="scroll-mt-4 border-b border-black/[0.025] bg-[#FAF9F6] pb-24 pt-20 transition-colors sm:pb-28 sm:pt-24 dark:border-white/[0.03] dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Capabilities &amp; Craft
              </p>
              <h2 className="mt-2 text-balance font-serif text-3xl tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                Where design clarity meets analytical rigor.
              </h2>
            </div>
            {profile.location && (
              <div className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-zinc-900 dark:text-[#E6D5B8]" />
                <span>{profile.location}</span>
              </div>
            )}
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Card 1: Multidisciplinary Summary */}
          <Reveal className="md:col-span-7" delay={0.04}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none dark:hover:border-white/[0.15]">
              <div>
                <span className="inline-block rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-[11px] text-zinc-800 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300">
                  Perspective
                </span>
                <h3 className="mt-5 text-xl font-medium tracking-tight text-zinc-950 dark:text-white">
                  {profile.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {profile.bio}
                </p>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-black/[0.06] pt-6 dark:border-white/[0.06]">
                <div>
                  <p className="font-serif text-2xl text-zinc-950 dark:text-white">
                    UI/UX
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">Systems &amp; Research</p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-zinc-950 dark:text-white">
                    Data
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">ML &amp; Analytics</p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-zinc-950 dark:text-white">
                    Code
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">Full-Stack Motion</p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Card 2: UI/UX Skills */}
          <Reveal className="md:col-span-5" delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none dark:hover:border-white/[0.15]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-950 dark:text-white">
                    UI/UX &amp; Product
                  </span>
                  <Layers className="h-4 w-4 text-zinc-800 dark:text-[#E6D5B8]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Crafting calm, high-contrast interfaces and scalable design systems.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {profile.skills_uiux.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-zinc-200 bg-zinc-100/80 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-white/[0.07] dark:bg-white/[0.03] dark:font-normal dark:text-zinc-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Card 3: Data Science Skills */}
          <Reveal className="md:col-span-6" delay={0.12}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none dark:hover:border-white/[0.15]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-950 dark:text-white">
                    Data Science &amp; ML
                  </span>
                  <BarChart3 className="h-4 w-4 text-zinc-800 dark:text-[#E6D5B8]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Extracting signal from noisy telemetry through modeling and experimentation.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {profile.skills_data.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-zinc-200 bg-zinc-100/80 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-white/[0.07] dark:bg-white/[0.03] dark:font-normal dark:text-zinc-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Card 4: Engineering & Motion */}
          <Reveal className="md:col-span-6" delay={0.16}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none dark:hover:border-white/[0.15]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-950 dark:text-white">
                    Engineering &amp; Motion
                  </span>
                  <Code2 className="h-4 w-4 text-zinc-800 dark:text-[#E6D5B8]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Shipping fast, accessible web applications with fluid physical motion.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {profile.skills_eng.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-zinc-200 bg-zinc-100/80 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-white/[0.07] dark:bg-white/[0.03] dark:font-normal dark:text-zinc-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
