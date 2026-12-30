"use client";

import { useState, useTransition } from "react";
import { Award, Briefcase, Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import {
  createAchievementAction,
  createExperienceAction,
  deleteAchievementAction,
  deleteExperienceAction,
  toggleAchievementPublishAction,
  toggleExperiencePublishAction,
} from "@/lib/actions/portfolio";
import {
  EMPLOYMENT_TYPES,
  type AchievementItem,
  type ExperienceItem,
} from "@/types/database";

export function ExperienceManager({
  experiences,
  achievements,
}: {
  experiences: ExperienceItem[];
  achievements: AchievementItem[];
}) {
  const [activeTab, setActiveTab] = useState<"experiences" | "achievements">(
    "experiences"
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleCreateExperience(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createExperienceAction(formData);
      if (res.error) setError(res.error);
    });
  }

  function handleCreateAchievement(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createAchievementAction(formData);
      if (res.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-serif text-3xl text-white">
            Experience &amp; Achievements
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Manage work history, education, organizations, and awards. Empty sections automatically stay hidden on the public site.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-white/[0.1] bg-[#111114] p-1">
          <button
            type="button"
            onClick={() => setActiveTab("experiences")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "experiences"
                ? "bg-[#FAFAFA] text-[#09090B]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Experiences ({experiences.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("achievements")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "achievements"
                ? "bg-[#FAFAFA] text-[#09090B]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Achievements ({achievements.length})</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {activeTab === "experiences" ? (
        <div className="space-y-8">
          <form
            action={handleCreateExperience}
            className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-6"
          >
            <h2 className="text-sm font-medium text-white">
              Add Experience / Education
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Role / Degree *
                </label>
                <input
                  name="role"
                  required
                  placeholder="e.g., Data Analyst Intern"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Organization / University *
                </label>
                <input
                  name="organization"
                  required
                  placeholder="e.g., Acme Analytics"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">Type *</label>
                <select
                  name="employment_type"
                  defaultValue="Full-time"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Period *
                </label>
                <input
                  name="period"
                  required
                  placeholder="e.g., Jan 2025 — Present"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Location
                </label>
                <input
                  name="location"
                  placeholder="e.g., Remote / Jakarta"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Sort Order
                </label>
                <input
                  name="sort_order"
                  type="number"
                  defaultValue={experiences.length + 1}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Short Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="Brief summary of your responsibilities..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Key Highlights (one bullet per line)
                </label>
                <textarea
                  name="highlights"
                  rows={3}
                  placeholder={"Built automated retention dashboard\nReduced query latency by 35%"}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  name="is_published"
                  defaultChecked
                  className="h-4 w-4 rounded border-white/20 bg-[#09090B] accent-[#E6D5B8]"
                />
                <span>Published (visible on public site)</span>
              </label>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E6D5B8] disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>Add experience</span>
              </button>
            </div>
          </form>

          {/* List of Experiences */}
          <div className="space-y-3">
            {experiences.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#E6D5B8]">
                      {item.period}
                    </span>
                    <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                      {item.employment_type}
                    </span>
                    {!item.is_published && (
                      <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {item.role} — {item.organization}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await toggleExperiencePublishAction(
                          item.id,
                          !item.is_published
                        );
                      })
                    }
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 hover:text-white"
                  >
                    {item.is_published ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      if (!window.confirm("Delete this experience?")) return;
                      startTransition(async () => {
                        await deleteExperienceAction(item.id);
                      });
                    }}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <form
            action={handleCreateAchievement}
            className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-6"
          >
            <h2 className="text-sm font-medium text-white">
              Add Achievement / Certification
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Title *
                </label>
                <input
                  name="title"
                  required
                  placeholder="e.g., Gemastik Data Mining Finalist"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Issuer / Organizer *
                </label>
                <input
                  name="issuer"
                  required
                  placeholder="e.g., Kemendikbudristek / Google"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">Year *</label>
                <input
                  name="year"
                  required
                  placeholder="2025"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Badge (Optional)
                </label>
                <input
                  name="badge"
                  placeholder="e.g., 1st Place / Certified"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Credential URL (Optional)
                </label>
                <input
                  name="credential_url"
                  type="url"
                  placeholder="https://..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">
                  Sort Order
                </label>
                <input
                  name="sort_order"
                  type="number"
                  defaultValue={achievements.length + 1}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">
                Short Description (Optional)
              </label>
              <textarea
                name="description"
                rows={2}
                placeholder="Brief context about the award or certification..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  name="is_published"
                  defaultChecked
                  className="h-4 w-4 rounded border-white/20 bg-[#09090B] accent-[#E6D5B8]"
                />
                <span>Published (visible on public site)</span>
              </label>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E6D5B8] disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>Add achievement</span>
              </button>
            </div>
          </form>

          {/* List of Achievements */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-zinc-400">
                      {item.year}
                    </span>
                    {item.badge && (
                      <span className="rounded-full border border-[#E6D5B8]/30 bg-[#E6D5B8]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#E6D5B8]">
                        {item.badge}
                      </span>
                    )}
                    {!item.is_published && (
                      <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {item.title}
                  </p>
                  <p className="text-xs text-zinc-400">{item.issuer}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await toggleAchievementPublishAction(
                          item.id,
                          !item.is_published
                        );
                      })
                    }
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 hover:text-white"
                  >
                    {item.is_published ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      if (!window.confirm("Delete this achievement?")) return;
                      startTransition(async () => {
                        await deleteAchievementAction(item.id);
                      });
                    }}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
