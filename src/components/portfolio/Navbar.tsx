"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, Moon, Plus, Sun, X } from "lucide-react";
import { APPLE_SPRING } from "@/components/motion/primitives";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { SocialLink } from "@/types/database";

const BASE_NAV_LINKS = [
  { label: "ABOUT", href: "/#about" },
  { label: "EXPERIENCE", href: "/#experience" },
  { label: "TOOLS", href: "/#tools" },
  { label: "WORKS", href: "/#work" },
  { label: "CONTACT", href: "/#contact" },
];

const FALLBACK_SOCIALS: SocialLink[] = [
  { label: "GitHub", url: "https://github.com" },
  { label: "LinkedIn", url: "https://linkedin.com" },
  { label: "Instagram", url: "https://instagram.com" },
];

function formatLiveTime(location?: string | null) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const offsetMinutes = -now.getTimezoneOffset();
  const offsetHours = Math.floor(offsetMinutes / 60);
  const sign = offsetHours >= 0 ? "+" : "-";
  const utcLabel = `UTC${sign}${Math.abs(offsetHours)}`;

  const city = location ? location.split(",")[0].trim().toUpperCase() : "LOCAL";
  return `${timeStr} ${city} | ${utcLabel}`;
}

function subscribeMinuteTick(callback: () => void) {
  const timer = setInterval(callback, 15000);
  return () => clearInterval(timer);
}

export function Navbar({
  fullName,
  location,
  socialLinks,
  hasExperience = false,
  hasTools = false,
}: {
  fullName: string;
  location?: string | null;
  socialLinks?: SocialLink[];
  hasExperience?: boolean;
  hasTools?: boolean;
}) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const connectRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();

  const navLinks = BASE_NAV_LINKS.filter((item) => {
    if (item.label === "EXPERIENCE" && !hasExperience) return false;
    if (item.label === "TOOLS" && !hasTools) return false;
    return true;
  });

  const links =
    socialLinks && socialLinks.length > 0 ? socialLinks : FALLBACK_SOCIALS;

  const clockText = useSyncExternalStore(
    subscribeMinuteTick,
    () => formatLiveTime(location),
    () => ""
  );

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        connectRef.current &&
        !connectRef.current.contains(e.target as Node)
      ) {
        setConnectOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function smoothScrollToY(targetY: number, nextHashUrl: string) {
    window.scrollTo({
      top: targetY,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    window.history.replaceState(null, "", nextHashUrl);
  }

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    if (pathname !== "/") return;
    const hash = href.split("#")[1];
    if (!hash) return;

    const target = document.getElementById(hash);
    if (!target) return;

    e.preventDefault();
    setOpen(false);
    const snapParent = target.closest<HTMLElement>("[data-snap-section]");
    const targetY = Math.max(0, (snapParent ?? target).offsetTop + 72);
    smoothScrollToY(targetY, href);
  }

  function handleBrandClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/") return;
    e.preventDefault();
    setOpen(false);
    smoothScrollToY(0, "/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.07] bg-[#FAF9F6]/85 backdrop-blur-xl transition-colors dark:border-white/[0.07] dark:bg-[#09090B]/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-10">
        {/* Left: Wordmark + Complete Section Nav */}
        <div className="flex min-w-0 flex-1 items-center gap-6 lg:gap-10">
          <Link
            href="/"
            onClick={handleBrandClick}
            className="truncate font-serif text-lg tracking-tight text-zinc-950 transition-opacity hover:opacity-75 sm:text-2xl dark:text-white"
          >
            {fullName}
          </Link>

          <nav className="hidden items-center gap-5 lg:gap-7 md:flex" aria-label="Primary">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="font-mono text-[11px] tracking-[0.12em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Live Clock + Theme Toggle + CONNECT + Dropdown */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {clockText && (
            <span className="hidden font-mono text-[11px] tracking-[0.08em] text-zinc-500 xl:inline-block dark:text-zinc-400">
              {clockText}
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-800 shadow-xs transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-white/[0.12] dark:bg-[#141417] dark:text-zinc-200 dark:hover:bg-[#1E1E22]"
          >
            {theme === "light" ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
          </button>

          {/* CONNECT + Dropdown */}
          <div ref={connectRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setConnectOpen((prev) => !prev)}
              aria-expanded={connectOpen}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-black/[0.12] bg-zinc-900 px-4 font-mono text-[11px] tracking-[0.1em] text-white transition-colors hover:bg-zinc-800 dark:border-white/[0.15] dark:bg-[#1A1A1F] dark:text-white dark:hover:bg-[#25252B]"
            >
              <span>CONNECT</span>
              <Plus
                className={`h-3 w-3 transition-transform duration-200 ${
                  connectOpen ? "rotate-45" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {connectOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={APPLE_SPRING}
                  className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-black/[0.08] bg-white/95 p-1.5 shadow-xl shadow-black/[0.08] backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#141418]/95 dark:shadow-black/50"
                >
                  {links.map((item) => (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setConnectOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </a>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-black/[0.1] bg-white text-zinc-800 transition-colors hover:bg-zinc-100 md:hidden dark:border-white/[0.12] dark:bg-[#141417] dark:text-zinc-200"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={APPLE_SPRING}
            className="overflow-hidden border-t border-black/[0.07] bg-[#FAF9F6] md:hidden dark:border-white/[0.07] dark:bg-[#09090B]"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {clockText && (
                <p className="mb-2 px-3 font-mono text-[10px] tracking-[0.1em] text-zinc-500">
                  {clockText}
                </p>
              )}
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="rounded-lg px-3 py-2.5 font-mono text-xs tracking-[0.1em] text-zinc-700 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.05]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 border-t border-black/[0.06] pt-2 dark:border-white/[0.06]">
                <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  Connect
                </p>
                {links.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-zinc-700 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.05]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
