"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { APPLE_SPRING, Reveal } from "@/components/motion/primitives";
import {
  PROJECT_CATEGORIES,
  type Project,
  type ProjectCategory,
} from "@/types/database";

type FilterValue = "All" | ProjectCategory;

const COVER_ACCENTS: Record<ProjectCategory, string> = {
  "UI/UX":
    "from-stone-900 via-zinc-800 to-neutral-900 text-stone-100 border-stone-700/60",
  "Data Science":
    "from-slate-900 via-indigo-950 to-zinc-900 text-slate-100 border-indigo-800/50",
  Engineering:
    "from-emerald-950 via-zinc-900 to-neutral-950 text-emerald-50 border-emerald-800/50",
  Other:
    "from-amber-950 via-stone-900 to-neutral-950 text-amber-50 border-amber-800/50",
};

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("All");
  const [activeIndex, setActiveIndex] = useState(0);

  const filters: FilterValue[] = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return ["All", ...PROJECT_CATEGORIES.filter((cat) => present.has(cat))];
  }, [projects]);

  const filtered = useMemo(() => {
    if (activeFilter === "All") return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [projects, activeFilter]);

  const safeIndex = Math.min(activeIndex, Math.max(filtered.length - 1, 0));
  const activeProject = filtered[safeIndex] ?? null;

  function handleFilterChange(category: FilterValue) {
    setActiveFilter(category);
    setActiveIndex(0);
  }

  return (
    <section
      id="work"
      className="relative scroll-mt-4 overflow-hidden border-b border-black/[0.025] bg-white pb-24 pt-20 transition-colors sm:pb-28 sm:pt-24 dark:border-white/[0.03] dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {/* Giant Editorial Backdrop Title + Filter Tabs */}
        <Reveal>
          <div className="relative flex flex-col items-center text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
              Selected Works
            </p>
            <h2 className="mt-2 select-none font-serif text-6xl leading-none tracking-tight text-zinc-950 sm:text-8xl lg:text-[9rem] dark:text-white">
              Folio
            </h2>

            {/* Category Filter Pills */}
            <div
              className="mt-6 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-zinc-200 bg-zinc-100/80 p-1 dark:border-white/[0.1] dark:bg-[#111114]"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {filters.map((category) => {
                const isSelected = activeFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleFilterChange(category)}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "text-white dark:text-[#09090B]"
                        : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="folio-filter-pill"
                        transition={APPLE_SPRING}
                        className="absolute inset-0 rounded-full bg-zinc-950 dark:bg-[#FAFAFA]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* 3D Cascading Book-Stack Shelf */}
        {filtered.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-dashed border-black/[0.12] p-16 text-center dark:border-white/[0.12]">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No published projects in this category yet.
            </p>
          </div>
        ) : (
          <div className="mt-12">
            {/* Desktop & Tablet 3D Cascade / Mobile Horizontal Scroll */}
            <div
              className={`relative flex min-h-[360px] items-center overflow-x-auto px-4 pb-8 pt-12 sm:min-h-[430px] sm:justify-center sm:overflow-visible [perspective:1400px] ${
                filtered.length <= 1 ? "justify-center" : "justify-start"
              }`}
            >
              <div className="flex items-end">
                {filtered.map((project, idx) => {
                  const isActive = idx === safeIndex;
                  const accentClass =
                    COVER_ACCENTS[project.category] ?? COVER_ACCENTS.Other;

                  return (
                    <motion.div
                      key={project.id}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      animate={{
                        y: isActive ? -28 : idx * 6,
                        scale: isActive ? 1.05 : 1,
                        rotateY: isActive ? -5 : -18,
                      }}
                      transition={APPLE_SPRING}
                      style={{
                        zIndex: isActive ? 40 : filtered.length - idx,
                        transformStyle: "preserve-3d",
                      }}
                      className={`relative shrink-0 cursor-pointer ${
                        idx === 0 ? "ml-0" : "-ml-12 sm:-ml-16"
                      }`}
                    >
                      <Link
                        href={`/projects/${project.slug}`}
                        className={`group relative flex h-[290px] w-[205px] flex-col justify-between overflow-hidden rounded-r-xl rounded-l-[4px] border bg-gradient-to-br shadow-[12px_18px_36px_rgba(0,0,0,0.22)] transition-shadow sm:h-[340px] sm:w-[240px] ${accentClass} ${
                          isActive
                            ? "ring-2 ring-zinc-900/20 dark:ring-[#E6D5B8]/60"
                            : ""
                        }`}
                      >
                        {/* 3D Book Spine Highlight on Left Edge */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white/25 via-white/5 to-transparent"
                        />

                        {project.thumbnail_url ? (
                          <>
                            <Image
                              src={project.thumbnail_url}
                              alt={project.title}
                              fill
                              sizes="240px"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />
                            <div className="relative z-10 flex items-center justify-between p-4 pl-5">
                              <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
                                {project.category}
                              </span>
                              <ArrowUpRight className="h-4 w-4 text-white/80" />
                            </div>
                            <div className="relative z-10 p-4 pl-5">
                              <h3 className="font-serif text-xl leading-snug text-white">
                                {project.title}
                              </h3>
                              <p className="mt-1 line-clamp-2 text-[11px] text-zinc-300">
                                {project.tagline}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="relative z-10 flex items-center justify-between p-5 pl-6">
                              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px]">
                                {project.category}
                              </span>
                              <ArrowUpRight className="h-4 w-4 opacity-75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </div>

                            <div className="relative z-10 p-5 pl-6">
                              <p className="font-mono text-[10px] uppercase tracking-wider opacity-60">
                                Case Study {String(idx + 1).padStart(2, "0")}
                              </p>
                              <h3 className="mt-2 font-serif text-2xl leading-[1.15]">
                                {project.title}
                              </h3>
                              <p className="mt-2 line-clamp-3 text-xs leading-relaxed opacity-75">
                                {project.tagline}
                              </p>
                            </div>
                          </>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Active Project Spotlight Bar + Shelf Controls */}
            {activeProject && (
              <div className="mx-auto mt-6 flex max-w-4xl flex-col justify-between gap-6 rounded-2xl border border-zinc-200 bg-[#F5F4F0] p-6 shadow-xs sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-[#E6D5B8]">
                      {activeProject.category}
                    </span>
                    {activeProject.metrics?.[0] && (
                      <span className="rounded-full border border-zinc-300/80 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200">
                        {activeProject.metrics[0].label}:{" "}
                        {activeProject.metrics[0].value}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl text-zinc-950 dark:text-white">
                    {activeProject.title}
                  </h3>
                  <p className="max-w-xl text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                    {activeProject.summary}
                  </p>
                </div>

                <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2.5 sm:w-auto">
                  {filtered.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous project"
                        onClick={() =>
                          setActiveIndex((prev) =>
                            prev <= 0 ? filtered.length - 1 : prev - 1
                          )
                        }
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-800 shadow-xs transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-white/[0.12] dark:bg-[#18181D] dark:text-zinc-200 dark:hover:bg-[#222228]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next project"
                        onClick={() =>
                          setActiveIndex((prev) =>
                            prev >= filtered.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-800 shadow-xs transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-white/[0.12] dark:bg-[#18181D] dark:text-zinc-200 dark:hover:bg-[#222228]"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <Link
                    href={`/projects/${activeProject.slug}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E6D5B8]"
                  >
                    <span>Read case study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
