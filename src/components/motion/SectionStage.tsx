"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function SectionStage({
  id,
  label,
  isHero = false,
  children,
}: {
  id: string;
  label: string;
  isHero?: boolean;
  children: ReactNode;
}) {
  if (isHero) {
    return (
      <div
        data-snap-section
        data-section-id={id}
        data-section-label={label}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-snap-section
      data-section-id={id}
      data-section-label={label}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
