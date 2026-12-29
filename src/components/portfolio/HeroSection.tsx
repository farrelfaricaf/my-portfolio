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
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef(0);
  const pausedRef = useRef(false);

  const slots = useMemo(() => {
    if (projects.length === 0) return [];
    return Array.from({ length: SLOT_COUNT }, (_, idx) => projects[idx % projects.length]);
  }, [projects]);

  // Apply initial 3D concave positions immediately (also used when reduced motion is enabled)
  useEffect(() => {
    const applyTransforms = (offset: number) => {
      slots.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        // Normalized position t in [0, 1), mapped to x in [-1, 1] moving right (+1) -> left (-1)
        const t = (((idx / SLOT_COUNT - offset) % 1) + 1) % 1;
        const x = 1 - t * 2; // +1 at right edge, 0 at center behind portrait, -1 at left edge

        const translateX = x * 52; // vw-like percentage across hero width
        const depthFactor = Math.abs(x); // 0 at center (deep), 1 at edges (close)
        const scale = 0.7 + depthFactor * 0.34; // 0.70 behind portrait -> 1.04 at edges
        const translateZ = -190 + depthFactor * 230; // -190px deep -> +40px forward
        const rotateY = -x * 26; // concave arc inward toward center
        const opacity = depthFactor > 0.94 ? (1 - depthFactor) / 0.06 : 0.95;

        el.style.transform = `translate3d(${translateX}vw, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
        el.style.opacity = `${Math.max(0, Math.min(1, opacity))}`;
      });
    };

    applyTransforms(progressRef.current);
  }, [slots]);

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion || pausedRef.current || slots.length === 0) return;

    progressRef.current = (progressRef.current + delta * TRACK_SPEED) % 1;

    for (let idx = 0; idx < slots.length; idx++) {
      const el = cardRefs.current[idx];
      if (!el) continue;

      const t = (((idx / SLOT_COUNT - progressRef.current) % 1) + 1) % 1;
      const x = 1 - t * 2; // +1 (right) -> 0 (center behind portrait) -> -1 (left)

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
    <section className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden border-b border-black/[0.07] bg-[#FAF9F6] transition-colors dark:border-white/[0.07] dark:bg-[#09090B]">
      {/* Top Status Strip */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 pt-5 text-xs text-zinc-600 sm:px-10 sm:pt-6 dark:text-zinc-400">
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

      {/* LAYER 1 (Back): 3D Concave Depth Project Orbit */}
      <div
        aria-hidden="true"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        className="pointer-events-auto absolute inset-x-0 top-[11%] z-0 flex h-48 items-center justify-center overflow-hidden [perspective:1100px] sm:top-[10%] sm:h-52"
      >
        <div className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]">
          {slots.map((project, idx) => (
            <div
              key={`${project.id}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="absolute h-32 w-52 overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-[0_12px_30px_rgba(0,0,0,0.08)] will-change-transform sm:h-40 sm:w-64 dark:border-white/[0.12] dark:bg-[#141418] dark:shadow-black/50"
            >
              {project.thumbnail_url ? (
                <Image
                  src={project.thumbnail_url}
                  alt={project.title}
                  fill
                  sizes="288px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-stone-100 via-white to-zinc-100 p-4 dark:from-[#18181D] dark:via-[#111114] dark:to-[#1D1B18]">
                  <span className="w-fit rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] text-zinc-800 dark:border-white/[0.1] dark:bg-black/40 dark:text-zinc-300">
                    {project.category}
                  </span>
                  <div>
                    <p className="font-serif text-base leading-snug text-zinc-900 sm:text-lg dark:text-zinc-100">
                      {project.title}
                    </p>
                    <p className="mt-1 line-clamp-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      {project.tagline}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* LAYER 2 (Middle): Transparent Portrait Anchored Flush Bottom-Center */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-end justify-center">
        {profile.avatar_url ? (
          <div className="relative h-[380px] w-[320px] sm:h-[470px] sm:w-[400px] lg:h-[530px] lg:w-[460px]">
            <Image
              src={profile.avatar_url}
              alt={profile.full_name}
              fill
              priority
              sizes="(max-width: 768px) 320px, 460px"
              className="object-contain object-bottom drop-shadow-[0_24px_35px_rgba(0,0,0,0.16)]"
            />
            {/* Soft bottom fade so torso blends seamlessly into the hero background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/80 to-transparent dark:from-[#09090B] dark:via-[#09090B]/80"
            />
          </div>
        ) : (
          <div className="relative flex h-[280px] w-[240px] flex-col items-center justify-end sm:h-[340px] sm:w-[280px]">
            <div className="flex h-[90%] w-full flex-col items-center justify-center rounded-t-full border border-dashed border-black/[0.14] bg-white/80 px-5 text-center backdrop-blur-md dark:border-white/[0.15] dark:bg-[#111114]/80">
              <p className="font-serif text-lg text-zinc-800 dark:text-zinc-100">
                Your Portrait Here
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                Upload foto PNG transparan di{" "}
                <span className="font-mono text-zinc-800 dark:text-zinc-200">
                  /admin/settings
                </span>{" "}
                agar posisimu tampil di depan animasi proyek.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* LAYER 3 (Front): Bottom Left Role + CTA & Bottom Right Quote + Signature */}
      <div className="relative z-20 mx-auto mt-8 w-full max-w-7xl px-6 pb-10 pt-4 sm:mt-10 sm:px-10 sm:pb-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          {/* Bottom Left */}
          <HeroEntrance delay={0.05} className="max-w-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              Hi, I&apos;m {profile.full_name}
            </p>
            <h1 className="mt-1.5 font-serif text-3xl leading-[1.06] tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.4rem] dark:text-white">
              {profile.role_title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/#work"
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

          {/* Bottom Right Quote + Signature */}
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
