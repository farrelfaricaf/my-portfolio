"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { useAnimationFrame, useReducedMotion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { HeroEntrance } from "@/components/motion/primitives";
import type { ProfileSettings, Project } from "@/types/database";

const SLOT_COUNT = 7;
const TRACK_SPEED = 0.000045; // calm editorial drift (~22s per cycle)

export function HeroSection({
  profile,
  projects,
}: {
  profile: ProfileSettings;
  projects: Project[];
}) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef(0);
  const pausedRef = useRef(false);
  const inViewRef = useRef(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const slots = useMemo(() => {
    if (projects.length === 0) return [];
    return Array.from({ length: SLOT_COUNT }, (_, idx) => projects[idx % projects.length]);
  }, [projects]);

  useEffect(() => {
    const applyTransforms = (offset: number) => {
      slots.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const t = (((idx / SLOT_COUNT - offset) % 1) + 1) % 1;
        const x = 1 - t * 2;

        const translateX = x * 52;
        const depthFactor = Math.abs(x);
        const scale = 0.7 + depthFactor * 0.34;
        const translateZ = -190 + depthFactor * 230;
        const rotateY = -x * 26;
        const opacity = depthFactor > 0.94 ? (1 - depthFactor) / 0.06 : 0.95;

        el.style.transform = `translate3d(${translateX}vw, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
        el.style.opacity = `${Math.max(0, Math.min(1, opacity))}`;
      });
    };

    applyTransforms(progressRef.current);
  }, [slots]);

  useAnimationFrame((_, delta) => {
    if (
      prefersReducedMotion ||
      pausedRef.current ||
      !inViewRef.current ||
      slots.length === 0
    )
      return;

    progressRef.current = (progressRef.current + delta * TRACK_SPEED) % 1;

    for (let idx = 0; idx < slots.length; idx++) {
      const el = cardRefs.current[idx];
      if (!el) continue;

      const t = (((idx / SLOT_COUNT - progressRef.current) % 1) + 1) % 1;
      const x = 1 - t * 2;

      const translateX = x * 52;
      const depthFactor = Math.abs(x);
      const scale = 0.7 + depthFactor * 0.34;
      const translateZ = -190 + depthFactor * 230;
      const rotateY = -x * 26;
      const opacity = depthFactor > 0.94 ? (1 - depthFactor) / 0.06 : 0.95;

      el.style.transform = `translate3d(${translateX}vw, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      el.style.opacity = `${Math.max(0, Math.min(1, opacity))}`;
    }
  });

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col justify-between overflow-hidden border-b border-black/[0.025] bg-[#FAF9F6] transition-colors md:min-h-[calc(100vh-4rem)] dark:border-white/[0.03] dark:bg-[#09090B]"
    >
      {/* Ambient Studio Spotlight Halo behind Marquee & Portrait (GPU-friendly radial-gradient) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-100 dark:opacity-0"
        style={{
          background:
            "radial-gradient(640px circle at 50% 42%, rgba(230, 213, 184, 0.36), rgba(214, 211, 209, 0.14) 48%, transparent 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0 dark:opacity-100"
        style={{
          background:
            "radial-gradient(640px circle at 50% 42%, rgba(230, 213, 184, 0.15), rgba(148, 163, 184, 0.06) 46%, transparent 74%)",
        }}
      />

      {/* Top Status Strip */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 pt-5 text-xs text-zinc-600 sm:px-10 sm:pt-6 dark:text-zinc-400">
        <div className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>{profile.availability_text || "Taking on new projects"}</span>
        </div>
        {profile.location && (
          <div className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-zinc-400" />
            <span>Based in / {profile.location}</span>
          </div>
        )}
      </div>

      {/* LAYER 1 & 2 Stage: Mobile uses clean normal flow; Desktop (md+) uses 3-layer absolute stage */}
      <div className="relative mt-4 flex h-[350px] w-full items-end justify-center sm:h-[390px] md:static md:mt-0 md:h-auto md:flex-1">
        {/* LAYER 1 (Back): 3D Concave Depth Project Orbit */}
        <div
          aria-hidden="true"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
          className="pointer-events-auto absolute inset-x-0 top-[6%] z-0 flex h-44 items-center justify-center overflow-hidden [perspective:1100px] md:top-[10%] md:h-52"
        >
          <div className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]">
            {slots.map((project, idx) => (
              <div
                key={`${project.id}-${idx}`}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="absolute h-28 w-44 overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-[0_12px_30px_rgba(0,0,0,0.08)] will-change-transform sm:h-36 sm:w-56 md:h-40 md:w-64 dark:border-white/[0.12] dark:bg-[#141418] dark:shadow-black/50"
              >
                {project.thumbnail_url ? (
                  <>
                    <Image
                      src={project.thumbnail_url}
                      alt={project.title}
                      fill
                      sizes="256px"
                      className="object-cover opacity-85 dark:opacity-80"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/25 via-45% to-transparent"
                    />
                    <div className="relative z-10 flex h-full flex-col justify-between p-3 sm:p-4">
                      <span className="w-fit rounded-full border border-white/25 bg-black/50 px-2 py-0.5 font-mono text-[9px] text-white backdrop-blur-sm sm:px-2.5 sm:text-[10px]">
                        {project.category}
                      </span>
                      <div>
                        <p className="line-clamp-1 font-serif text-sm leading-snug text-white sm:text-base">
                          {project.title}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[10px] text-zinc-200/90 sm:text-[11px]">
                          {project.tagline}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-stone-100 via-white to-zinc-100 p-3 sm:p-4 dark:from-[#18181D] dark:via-[#111114] dark:to-[#1D1B18]">
                    <span className="w-fit rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[9px] text-zinc-800 sm:px-2.5 sm:text-[10px] dark:border-white/[0.1] dark:bg-black/40 dark:text-zinc-300">
                      {project.category}
                    </span>
                    <div>
                      <p className="line-clamp-1 font-serif text-sm leading-snug text-zinc-900 sm:text-lg dark:text-zinc-100">
                        {project.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[10px] text-zinc-500 sm:text-[11px] dark:text-zinc-400">
                        {project.tagline}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* LAYER 2 (Middle): Transparent Portrait */}
        <div className="pointer-events-none relative z-10 flex items-end justify-center md:absolute md:bottom-0 md:left-1/2 md:-translate-x-1/2">
          {profile.avatar_url ? (
            <div
              className="relative h-[340px] w-[290px] sm:h-[380px] sm:w-[325px] md:h-[530px] md:w-[460px] lg:h-[600px] lg:w-[520px]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.85) 70%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.85) 70%, transparent 100%)",
              }}
            >
              <Image
                src={profile.avatar_url}
                alt={profile.full_name}
                fill
                priority
                sizes="(max-width: 768px) 265px, 450px"
                className="object-contain object-bottom drop-shadow-[0_24px_35px_rgba(0,0,0,0.16)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#FAF9F6] from-20% via-[#FAF9F6]/90 via-55% to-transparent md:h-44 dark:from-[#09090B] dark:via-[#09090B]/90"
              />
            </div>
          ) : (
            <div className="relative flex h-[230px] w-[195px] flex-col items-center justify-end md:h-[320px] md:w-[270px]">
              <div className="flex h-[90%] w-full flex-col items-center justify-center rounded-t-full border border-dashed border-black/[0.14] bg-white/80 px-4 text-center backdrop-blur-md dark:border-white/[0.15] dark:bg-[#111114]/80">
                <p className="font-serif text-base text-zinc-800 md:text-lg dark:text-zinc-100">
                  Your Portrait Here
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-zinc-500 md:text-[11px] dark:text-zinc-400">
                  Upload PNG transparan di{" "}
                  <span className="font-mono text-zinc-800 dark:text-zinc-200">
                    /admin/settings
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* LAYER 3 (Front): Below portrait on Mobile; Bottom-Left & Bottom-Right on Desktop */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pb-10 pt-4 text-center sm:px-10 md:mt-8 md:pb-14 md:text-left">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row md:items-end">
          {/* Role + CTA */}
          <HeroEntrance delay={0.05} className="max-w-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              Hi, I&apos;m {profile.full_name}
            </p>
            <h1 className="mt-1.5 text-balance font-serif text-3xl leading-[1.08] tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.4rem] dark:text-white">
              {profile.role_title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <Link
                href="/#work"
                onClick={(e) => {
                  const workEl = document.getElementById("work");
                  if (!workEl) return;
                  e.preventDefault();
                  const snapParent = workEl.closest<HTMLElement>(
                    "[data-snap-section]"
                  );
                  const targetY = Math.max(0, (snapParent ?? workEl).offsetTop + 72);
                  window.scrollTo({
                    top: targetY,
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                  });
                  window.history.replaceState(null, "", "/#work");
                }}
                className="group inline-flex items-center gap-2.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white transition-transform duration-150 hover:bg-zinc-800 active:scale-[0.98] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E6D5B8]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 dark:bg-black/10">
                  <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
                <span>Explore projects</span>
              </Link>

              {profile.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-xs font-medium text-zinc-900 shadow-xs transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
                >
                  Resume
                </a>
              )}
            </div>
          </HeroEntrance>

          {/* Quote + Signature */}
          <HeroEntrance delay={0.12} className="max-w-xs md:text-right">
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              &ldquo;
              {profile.hero_quote ||
                "I shape digital experiences that are as intuitive as they are data-informed."}
              &rdquo;
            </p>
            <p className="mt-1.5 font-serif text-2xl italic text-zinc-900 dark:text-[#E6D5B8]">
              {profile.full_name}
            </p>
          </HeroEntrance>
        </div>
      </div>
    </section>
  );
}
