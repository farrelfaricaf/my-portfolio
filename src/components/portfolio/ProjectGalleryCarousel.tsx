"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import { APPLE_SPRING } from "@/components/motion/primitives";

export function ProjectGalleryCarousel({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft" && images.length > 1) {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, images.length]);

  if (images.length === 0) return null;

  const safeIndex = activeIndex % images.length;
  const activeUrl = images[safeIndex];

  return (
    <div className="mt-8 space-y-4">
      {/* Main Carousel Stage (object-contain so nothing is ever cropped) */}
      <div className="group relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-zinc-100/80 shadow-sm dark:border-white/[0.08] dark:bg-[#111114]">
        <div
          onClick={() => setLightboxOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setLightboxOpen(true);
            }
          }}
          aria-label="Open fullscreen image preview"
          className="relative aspect-video w-full cursor-zoom-in"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeUrl}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={APPLE_SPRING}
              className="relative h-full w-full"
            >
              <Image
                src={activeUrl}
                alt={`${title} visualization ${safeIndex + 1}`}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-contain"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Zoom / Fullscreen Button */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="View fullscreen"
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white/90 px-3 py-1.5 font-mono text-[11px] text-zinc-900 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/[0.15] dark:bg-black/70 dark:text-zinc-100 dark:hover:bg-black/90"
        >
          <Maximize2 className="h-3 w-3" />
          <span>Full view</span>
        </button>

        {/* Prev / Next Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous visualization"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(
                  (prev) => (prev - 1 + images.length) % images.length
                );
              }}
              className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.12] bg-white/90 text-zinc-900 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/[0.15] dark:bg-black/70 dark:text-white dark:hover:bg-black/90"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next visualization"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.12] bg-white/90 text-zinc-900 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/[0.15] dark:bg-black/70 dark:text-white dark:hover:bg-black/90"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip + Counter */}
      {images.length > 1 && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 overflow-x-auto py-1">
            {images.map((url, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select visualization ${idx + 1}`}
                  className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border transition-all ${
                    isSelected
                      ? "border-zinc-950 ring-2 ring-zinc-950/20 dark:border-[#E6D5B8] dark:ring-[#E6D5B8]/30"
                      : "border-zinc-200 opacity-60 hover:opacity-100 dark:border-white/[0.1]"
                  }`}
                >
                  <Image
                    src={url}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>

          <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {String(safeIndex + 1).padStart(2, "0")} /{" "}
            {String(images.length).padStart(2, "0")}
          </span>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen preview"
              className="absolute right-5 top-5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(
                      (prev) => (prev - 1 + images.length) % images.length
                    );
                  }}
                  className="absolute left-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-8"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((prev) => (prev + 1) % images.length);
                  }}
                  className="absolute right-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-8"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-[82vh] w-full max-w-6xl"
            >
              <Image
                src={activeUrl}
                alt={`${title} fullscreen visualization ${safeIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {images.length > 1 && (
              <p className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1 font-mono text-xs tabular-nums text-zinc-200">
                {safeIndex + 1} / {images.length}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
