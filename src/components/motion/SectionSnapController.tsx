"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

interface SectionMeta {
  id: string;
  el: HTMLElement;
}

const NAVBAR_HEIGHT = 64;
const SNAP_DURATION = 0.85;
const SNAP_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function SectionSnapController({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const isAnimatingRef = useRef(false);
  const lastSnapAtRef = useRef(0);
  const sectionsRef = useRef<SectionMeta[]>([]);

  // Discover all [data-snap-section] elements dynamically
  useEffect(() => {
    const collect = () => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-snap-section]")
      );
      sectionsRef.current = nodes.map((el, idx) => ({
        id: el.dataset.sectionId || `section-${idx}`,
        el,
      }));
    };

    collect();

    const observer = new MutationObserver(collect);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback(
    (index: number) => {
      const list = sectionsRef.current;
      if (index < 0 || index >= list.length) return;

      const targetEl = list[index].el;
      // Align section top flush with viewport top so previous section never peeks under sticky navbar
      const targetY = index === 0 ? 0 : Math.max(0, targetEl.offsetTop);

      if (prefersReducedMotion) {
        window.scrollTo(0, targetY);
        return;
      }

      isAnimatingRef.current = true;
      lastSnapAtRef.current = Date.now();

      const startY = window.scrollY;
      const controls = animate(startY, targetY, {
        duration: SNAP_DURATION,
        ease: SNAP_EASE,
        onUpdate: (latest) => {
          window.scrollTo(0, latest);
        },
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });

      return () => controls.stop();
    },
    [prefersReducedMotion]
  );

  // Desktop (>= 1024px) Edge-Aware Wheel + Keyboard Snap
  useEffect(() => {
    if (prefersReducedMotion) return;

    const getCurrentSectionIndex = () => {
      const list = sectionsRef.current;
      const probeY = window.scrollY + NAVBAR_HEIGHT + window.innerHeight * 0.35;
      let idx = 0;
      for (let i = 0; i < list.length; i++) {
        if (probeY >= list[i].el.offsetTop) idx = i;
      }
      return idx;
    };

    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024) return;
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaY) < 12) return;

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const now = Date.now();
      if (isAnimatingRef.current || now - lastSnapAtRef.current < 900) {
        e.preventDefault();
        return;
      }

      const list = sectionsRef.current;
      if (list.length === 0) return;

      const currentIdx = getCurrentSectionIndex();
      const currentEl = list[currentIdx].el;
      const rect = currentEl.getBoundingClientRect();
      const goingDown = e.deltaY > 0;

      const edgeTolerance = 28;
      if (goingDown) {
        const atBottomEdge = rect.bottom <= window.innerHeight + edgeTolerance;
        if (!atBottomEdge) return;
        if (currentIdx < list.length - 1) {
          e.preventDefault();
          scrollToSection(currentIdx + 1);
        }
      } else {
        const atTopEdge = rect.top >= -edgeTolerance;
        if (!atTopEdge) return;
        if (currentIdx > 0) {
          e.preventDefault();
          scrollToSection(currentIdx - 1);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 1024) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "PageDown" || (e.key === "ArrowDown" && e.altKey)) {
        e.preventDefault();
        const idx = getCurrentSectionIndex();
        scrollToSection(Math.min(sectionsRef.current.length - 1, idx + 1));
      } else if (e.key === "PageUp" || (e.key === "ArrowUp" && e.altKey)) {
        e.preventDefault();
        const idx = getCurrentSectionIndex();
        scrollToSection(Math.max(0, idx - 1));
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [prefersReducedMotion, scrollToSection]);

  return <div className="relative">{children}</div>;
}
