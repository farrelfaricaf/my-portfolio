"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Cpu,
  Database,
  Layers,
  Pause,
  PenTool,
  Play,
  Sparkles,
  Terminal,
} from "lucide-react";
import { APPLE_SPRING, Reveal } from "@/components/motion/primitives";
import type { ToolItem } from "@/types/database";

function DefaultToolGlyph({
  name,
  category,
  color,
}: {
  name: string;
  category: string;
  color: string;
}) {
  const lower = name.toLowerCase();
  const iconClass = "h-12 w-12 sm:h-14 sm:w-14";

  if (lower.includes("figma")) {
    return <PenTool className={iconClass} style={{ color }} />;
  }
  if (lower.includes("python") || lower.includes("jupyter") || lower.includes("pandas")) {
    return <Terminal className={iconClass} style={{ color }} />;
  }
  if (lower.includes("supabase") || lower.includes("sql") || lower.includes("postgres")) {
    return <Database className={iconClass} style={{ color }} />;
  }
  if (lower.includes("framer") || lower.includes("motion")) {
    return <Sparkles className={iconClass} style={{ color }} />;
  }
  if (lower.includes("tailwind") || category.toLowerCase().includes("ui")) {
    return <Layers className={iconClass} style={{ color }} />;
  }
  if (category.toLowerCase().includes("data")) {
    return <Cpu className={iconClass} style={{ color }} />;
  }
  return <Code2 className={iconClass} style={{ color }} />;
}

function subscribeViewport(callback: () => void) {
  const mq = window.matchMedia("(max-width: 639px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getIsMobileSnapshot() {
  return window.matchMedia("(max-width: 639px)").matches;
}

function getServerIsMobileSnapshot() {
  return false;
}

export function ToolsShowcase({ tools }: { tools: ToolItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const isMobile = useSyncExternalStore(
    subscribeViewport,
    getIsMobileSnapshot,
    getServerIsMobileSnapshot
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(tools.map((t) => t.category)));
    return ["All", ...unique];
  }, [tools]);

  const filteredTools = useMemo(() => {
    if (selectedCategory === "All") return tools;
    return tools.filter((t) => t.category === selectedCategory);
  }, [tools, selectedCategory]);

  useEffect(() => {
    if (!autoplay || filteredTools.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % filteredTools.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [autoplay, filteredTools.length]);

  if (tools.length === 0) return null;

  const safeIndex =
    filteredTools.length > 0 ? activeIndex % filteredTools.length : 0;
  const activeTool = filteredTools[safeIndex] ?? tools[0];

  function handleSelectCategory(cat: string) {
    setSelectedCategory(cat);
    setActiveIndex(0);
  }

  function getRelativeOffset(idx: number) {
    const len = filteredTools.length;
    if (len === 0) return 0;
    let diff = idx - safeIndex;
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    return diff;
  }

  return (
    <section
      id="tools"
      tabIndex={0}
      onKeyDown={(e) => {
        if (filteredTools.length <= 1) return;
        if (e.key === "ArrowLeft") {
          setActiveIndex(
            (prev) => (prev - 1 + filteredTools.length) % filteredTools.length
          );
          setAutoplay(false);
        } else if (e.key === "ArrowRight") {
          setActiveIndex((prev) => (prev + 1) % filteredTools.length);
          setAutoplay(false);
        }
      }}
      className="relative scroll-mt-4 overflow-hidden border-b border-black/[0.025] bg-[#F7F6F2] pb-20 pt-16 transition-colors focus-visible:outline-none sm:pb-28 sm:pt-24 dark:border-white/[0.03] dark:bg-[#0B0B0E]"
    >
      {/* Dynamic Color-Adaptive Glassmorphism Glow (GPU-friendly radial gradients) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-25 transition-[background] duration-700 dark:opacity-20"
          style={{
            background: `radial-gradient(600px circle at 50% 52%, ${activeTool.accent_color}, transparent 70%), radial-gradient(380px circle at 18% 24%, ${activeTool.accent_color}, transparent 70%), radial-gradient(420px circle at 84% 78%, ${activeTool.accent_color}, transparent 70%)`,
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10">
        {/* Section Header + Category Filter Pills */}
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
              Software &amp; Stack
            </p>
            <h2 className="mt-2 text-balance font-serif text-3xl tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
              Tools I craft &amp; analyze with.
            </h2>

            <div
              className="mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-zinc-300/80 bg-white/80 p-1 shadow-xs backdrop-blur-xl dark:border-white/[0.12] dark:bg-white/[0.05]"
              role="tablist"
              aria-label="Filter tools by category"
            >
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCategory(cat)}
                    className={`relative rounded-full px-4 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? "text-white dark:text-[#09090B]"
                        : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="tools-category-pill"
                        transition={APPLE_SPRING}
                        className="absolute inset-0 rounded-full bg-zinc-950 dark:bg-white"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Interactive Arc Fan Card Carousel */}
        <div className="relative mt-8 flex h-[270px] items-center justify-center sm:mt-10 sm:h-[340px]">
          {filteredTools.map((tool, idx) => {
            const offset = getRelativeOffset(idx);
            const absOffset = Math.abs(offset);
            const isVisible = absOffset <= 3;
            const isCenter = offset === 0;

            if (!isVisible) return null;

            const translateX = offset * (isMobile ? 88 : 145);
            const translateY = absOffset * absOffset * 10;
            const rotateZ = offset * 6;
            const scale = isCenter ? 1.06 : Math.max(0.72, 1 - absOffset * 0.13);
            const opacity = isCenter ? 1 : Math.max(0.45, 1 - absOffset * 0.22);

            return (
              <motion.button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setAutoplay(false);
                }}
                animate={{
                  x: translateX,
                  y: translateY,
                  rotateZ,
                  scale,
                  opacity,
                }}
                transition={APPLE_SPRING}
                style={{
                  zIndex: 30 - absOffset,
                }}
                aria-label={`Select ${tool.name}`}
                className={`group absolute flex h-[220px] w-[165px] flex-col items-center justify-between rounded-3xl border p-5 transition-shadow sm:h-[260px] sm:w-[195px] ${
                  isCenter
                    ? "border-zinc-200/90 bg-white/90 shadow-[0_24px_60px_rgba(0,0,0,0.14)] backdrop-blur-md dark:border-white/25 dark:bg-white/[0.12] dark:shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
                    : "border-zinc-200/70 bg-white/80 shadow-lg shadow-black/[0.07] hover:bg-white/90 dark:border-white/10 dark:bg-[#141418]/90 dark:hover:bg-[#18181D]"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-2xl transition-opacity group-hover:opacity-55"
                  style={{ backgroundColor: tool.accent_color }}
                />

                <span className="relative z-10 rounded-full border border-zinc-200 bg-zinc-100/90 px-2.5 py-0.5 font-mono text-[10px] text-zinc-800 dark:border-white/[0.12] dark:bg-black/30 dark:text-zinc-300">
                  {tool.category}
                </span>

                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white shadow-sm sm:h-24 sm:w-24 dark:border-white/[0.1] dark:bg-[#111114]/80">
                  {tool.icon_url ? (
                    <Image
                      src={tool.icon_url}
                      alt={tool.name}
                      width={56}
                      height={56}
                      className="h-12 w-12 object-contain sm:h-14 sm:w-14"
                    />
                  ) : (
                    <DefaultToolGlyph
                      name={tool.name}
                      category={tool.category}
                      color={tool.accent_color}
                    />
                  )}
                </div>

                <span className="relative z-10 text-xs font-semibold tracking-tight text-zinc-900 dark:text-white">
                  {tool.name}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Bottom Spotlight Bar */}
        <div className="mt-4 flex flex-col items-center justify-between gap-6 border-t border-black/[0.07] pt-6 sm:flex-row dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            {filteredTools.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous tool"
                  onClick={() => {
                    setActiveIndex(
                      (prev) =>
                        (prev - 1 + filteredTools.length) % filteredTools.length
                    );
                    setAutoplay(false);
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white/90 text-zinc-900 shadow-xs backdrop-blur-md transition-colors hover:border-zinc-400 hover:bg-white dark:border-white/[0.15] dark:bg-white/[0.07] dark:text-white dark:hover:bg-white/[0.14]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next tool"
                  onClick={() => {
                    setActiveIndex((prev) => (prev + 1) % filteredTools.length);
                    setAutoplay(false);
                  }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white/90 text-zinc-900 shadow-xs backdrop-blur-md transition-colors hover:border-zinc-400 hover:bg-white dark:border-white/[0.15] dark:bg-white/[0.07] dark:text-white dark:hover:bg-white/[0.14]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoplay((prev) => !prev)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white/90 px-3.5 font-mono text-[11px] uppercase tracking-wider text-zinc-800 shadow-xs backdrop-blur-md transition-colors hover:border-zinc-400 hover:bg-white dark:border-white/[0.15] dark:bg-white/[0.07] dark:text-zinc-200 dark:hover:bg-white/[0.14]"
                >
                  {autoplay ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Autoplay</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Paused</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          <div className="flex items-baseline gap-4">
            <div className="text-center sm:text-right">
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {activeTool.category}
              </p>
              <p className="font-serif text-3xl tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                {activeTool.name}
              </p>
            </div>
            <span
              className="select-none font-mono text-4xl font-bold tabular-nums leading-none text-transparent sm:text-5xl"
              style={{
                WebkitTextStroke: "1px currentColor",
              }}
            >
              <span className="text-zinc-900/35 dark:text-white/35">
                {String(safeIndex + 1).padStart(2, "0")}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
