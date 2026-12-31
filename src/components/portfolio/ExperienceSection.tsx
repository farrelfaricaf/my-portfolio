"use client";

import { ArrowUpRight, Award, Briefcase, GraduationCap } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import type { AchievementItem, ExperienceItem } from "@/types/database";

function TimelineColumn({
  title,
  icon,
  items,
}: {
  title: string;
  icon: React.ReactNode;
  items: ExperienceItem[];
}) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
        {icon}
        <span className="font-mono uppercase tracking-[0.14em]">{title}</span>
      </div>

      <div className="relative pl-6 sm:pl-7">
        {/* Continuous vertical hairline track */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 left-[7px] top-3 w-px bg-zinc-300 dark:bg-white/[0.12]"
        />

        <div className="space-y-6">
          {items.map((item, idx) => {
            const isFirst = idx === 0;
            return (
              <Reveal key={item.id} delay={idx * 0.04}>
                <div className="relative">
                  {/* Timeline node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-6 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border sm:-left-7 ${
                      isFirst
                        ? "border-zinc-950 bg-zinc-950 dark:border-[#E6D5B8] dark:bg-[#E6D5B8]"
                        : "border-zinc-400 bg-[#FAF9F6] dark:border-zinc-600 dark:bg-[#09090B]"
                    }`}
                  >
                    {isFirst && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white dark:bg-[#09090B]" />
                    )}
                  </span>

                  <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none dark:hover:border-white/[0.15]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-[#E6D5B8]">
                        {item.period}
                      </span>
                      {item.employment_type !== "Education" && (
                        <span className="rounded-full border border-zinc-200 bg-zinc-100/80 px-2.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300">
                          {item.employment_type}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-base font-medium tracking-tight text-zinc-950 sm:text-lg dark:text-white">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>

                    {item.description && (
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
                        {item.description}
                      </p>
                    )}

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-black/[0.05] pt-3 text-xs text-zinc-600 dark:border-white/[0.06] dark:text-zinc-400">
                        {item.highlights.map((point, pIdx) => (
                          <li
                            key={pIdx}
                            className="flex items-start gap-2 leading-relaxed"
                          >
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ExperienceSection({
  experiences,
  achievements,
}: {
  experiences: ExperienceItem[];
  achievements: AchievementItem[];
}) {
  const educationList = experiences.filter(
    (item) => item.employment_type === "Education"
  );
  const workList = experiences.filter(
    (item) => item.employment_type !== "Education"
  );

  const hasEducation = educationList.length > 0;
  const hasWork = workList.length > 0;
  const hasAchievements = achievements.length > 0;

  const activeColumns =
    (hasEducation ? 1 : 0) + (hasWork ? 1 : 0) + (hasAchievements ? 1 : 0);

  if (activeColumns === 0) {
    return null;
  }

  const gridClass =
    activeColumns === 3
      ? "grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-8"
      : activeColumns === 2
        ? "grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-10"
        : "mx-auto max-w-3xl";

  return (
    <section
      id="experience"
      className="scroll-mt-4 border-b border-black/[0.025] bg-[#FAF9F6] pb-24 pt-20 transition-colors sm:pb-28 sm:pt-24 dark:border-white/[0.03] dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <Reveal>
          <div className="mb-14">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              Track Record
            </p>
            <h2 className="mt-2 text-balance font-serif text-3xl tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
              Education, experience &amp; recognition.
            </h2>
          </div>
        </Reveal>

        <div className={gridClass}>
          {/* Column 1: Education */}
          {hasEducation && (
            <TimelineColumn
              title="Education"
              icon={
                <GraduationCap className="h-4 w-4 text-zinc-950 dark:text-[#E6D5B8]" />
              }
              items={educationList}
            />
          )}

          {/* Column 2: Experience */}
          {hasWork && (
            <TimelineColumn
              title="Experience"
              icon={
                <Briefcase className="h-4 w-4 text-zinc-950 dark:text-[#E6D5B8]" />
              }
              items={workList}
            />
          )}

          {/* Column 3: Achievements & Certifications */}
          {hasAchievements && (
            <div>
              <div className="mb-6 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-white">
                <Award className="h-4 w-4 text-zinc-950 dark:text-[#E6D5B8]" />
                <span className="font-mono uppercase tracking-[0.14em]">
                  Achievements
                </span>
              </div>

              <div className="space-y-4">
                {achievements.map((item, idx) => (
                  <Reveal key={item.id} delay={idx * 0.04}>
                    <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/[0.08] dark:bg-[#111114] dark:shadow-none dark:hover:border-white/[0.15]">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                            {item.year}
                          </span>
                          {item.badge && (
                            <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-800 dark:border-[#E6D5B8]/30 dark:bg-[#E6D5B8]/10 dark:text-[#E6D5B8]">
                              {item.badge}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 text-base font-medium tracking-tight text-zinc-950 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {item.issuer}
                        </p>

                        {item.description && (
                          <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {item.credential_url && (
                        <a
                          href={item.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-medium text-zinc-800 transition-colors hover:text-zinc-950 dark:text-[#E6D5B8] dark:hover:text-white"
                        >
                          <span>View credential</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
