"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Upload, Loader2, ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { upsertProjectAction } from "@/lib/actions/portfolio";
import { DEFAULT_CATEGORIES, type Project, type ProjectLink } from "@/types/database";

function getInitialLinks(project?: Project | null): ProjectLink[] {
  if (project?.links && project.links.length > 0) return project.links;
  const legacy: ProjectLink[] = [];
  if (project?.demo_url) legacy.push({ label: "Live Demo", url: project.demo_url });
  if (project?.repo_url) legacy.push({ label: "GitHub / Notebook", url: project.repo_url });
  if (project?.figma_url) legacy.push({ label: "Figma Prototype", url: project.figma_url });
  return legacy.length > 0 ? legacy : [{ label: "", url: "" }];
}

export function ProjectForm({
  project,
  categories = DEFAULT_CATEGORIES,
}: {
  project?: Project | null;
  categories?: string[];
}) {
  const categoryOptions =
    project?.category && !categories.includes(project.category)
      ? [project.category, ...categories]
      : categories;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState(project?.thumbnail_url ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    project?.gallery_urls ?? []
  );
  const [links, setLinks] = useState<ProjectLink[]>(() =>
    getInitialLinks(project)
  );
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const defaultMetrics = project?.metrics?.length
    ? project.metrics.map((m) => `${m.label}: ${m.value}`).join("\n")
    : "";

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isSupabaseConfigured()) {
      setError("Connect Supabase (.env.local) first to upload images.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "png";
      const fileName = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-media")
        .upload(fileName, file, { upsert: true });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data } = supabase.storage
        .from("portfolio-media")
        .getPublicUrl(fileName);

      setThumbnailUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    if (!isSupabaseConfigured()) {
      setError("Connect Supabase (.env.local) first to upload gallery images.");
      return;
    }

    setUploadingGallery(true);
    setError(null);

    try {
      const supabase = createClient();
      const uploaded: string[] = [];

      for (const file of files) {
        const ext = file.name.split(".").pop() || "png";
        const fileName = `projects/gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("portfolio-media")
          .upload(fileName, file, { upsert: true });

        if (uploadError) {
          setError(uploadError.message);
          continue;
        }

        const { data } = supabase.storage
          .from("portfolio-media")
          .getPublicUrl(fileName);
        uploaded.push(data.publicUrl);
      }

      if (uploaded.length > 0) {
        setGalleryUrls((prev) => [...prev, ...uploaded]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gallery upload failed.");
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await upsertProjectAction(project?.id ?? null, formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl text-white">
              {project ? "Edit Project" : "New Project"}
            </h1>
            <p className="text-xs text-zinc-400">
              Manage case study content, metrics, and visibility.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending || uploading || uploadingGallery}
          className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-6 py-2.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E6D5B8] disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>{project ? "Save changes" : "Create project"}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Fields */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Project Title *
                </label>
                <input
                  name="title"
                  required
                  defaultValue={project?.title ?? ""}
                  placeholder="e.g., Vespera Wealth Redesign"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  URL Slug (auto-generated if blank)
                </label>
                <input
                  name="slug"
                  defaultValue={project?.slug ?? ""}
                  placeholder="vespera-wealth-redesign"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Tagline (Short editorial hook) *
              </label>
              <input
                name="tagline"
                required
                defaultValue={project?.tagline ?? ""}
                placeholder="Reimagining portfolio clarity for high-net-worth mobile banking."
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Summary *
              </label>
              <textarea
                name="summary"
                required
                rows={3}
                defaultValue={project?.summary ?? ""}
                placeholder="Concise 1-2 sentence overview shown on the portfolio grid..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Case Study Content (Markdown)
              </label>
              <textarea
                name="content_md"
                rows={12}
                defaultValue={
                  project?.content_md ??
                  `## Overview\n\n## Problem\n\n## Process & Solution\n\n## Impact\n`
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-3 font-mono text-xs leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            {/* Optional Visualizations / Gallery */}
            <div className="border-t border-white/[0.06] pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Visualizations &amp; Gallery (Optional)
                  </label>
                  <p className="text-[11px] text-zinc-500">
                    Upload charts, UI screens, or architecture diagrams shown on the detail page.
                  </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/[0.2] bg-[#09090B] px-3.5 py-2 text-xs text-zinc-200 transition-colors hover:border-[#E6D5B8]/60 hover:text-white">
                  {uploadingGallery ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {uploadingGallery ? "Uploading..." : "Upload images"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {galleryUrls.length > 0 && (
                <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {galleryUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-white/[0.1] bg-[#09090B]"
                    >
                      <Image
                        src={url}
                        alt={`Visualization ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryUrls((prev) =>
                            prev.filter((_, itemIdx) => itemIdx !== idx)
                          )
                        }
                        aria-label="Remove visualization"
                        className="absolute right-2 top-2 rounded-lg bg-black/70 p-1.5 text-zinc-200 opacity-0 transition-opacity hover:bg-red-500/80 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <textarea
                name="gallery_urls"
                rows={2}
                value={galleryUrls.join("\n")}
                onChange={(e) =>
                  setGalleryUrls(
                    e.target.value
                      .split("\n")
                      .map((u) => u.trim())
                      .filter(Boolean)
                  )
                }
                placeholder="Or paste image URLs (one per line)..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2 font-mono text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Sidebar Metadata & Media */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-xs font-medium text-zinc-300">
                  Category *
                </label>
                <Link
                  href="/admin/settings#categories"
                  className="text-[11px] text-[#E6D5B8] hover:underline"
                >
                  Manage categories →
                </Link>
              </div>
              <select
                name="category"
                defaultValue={project?.category ?? categoryOptions[0] ?? "UI/UX"}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Thumbnail Image
              </label>
              <input
                type="hidden"
                name="thumbnail_url"
                value={thumbnailUrl}
              />
              {thumbnailUrl && (
                <div className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090B]">
                  <Image
                    src={thumbnailUrl}
                    alt="Thumbnail preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.16] bg-[#09090B] px-4 py-3 text-xs text-zinc-300 transition-colors hover:border-[#E6D5B8]/50 hover:text-white">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploading ? "Uploading..." : "Upload image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="Or paste external image URL..."
                className="mt-2.5 w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-zinc-300 placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Tags (comma-separated)
              </label>
              <input
                name="tags"
                defaultValue={project?.tags?.join(", ") ?? ""}
                placeholder="Figma, Python, XGBoost"
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Key Metrics (one per line: Label: Value)
              </label>
              <textarea
                name="metrics"
                rows={3}
                defaultValue={defaultMetrics}
                placeholder={"ROC-AUC: 0.91\nRetention Lift: +19%"}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>

            <div className="space-y-3 border-t border-white/[0.06] pt-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-zinc-300">
                  Project Links (Optional)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setLinks((prev) => [...prev, { label: "", url: "" }])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/[0.1]"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add link</span>
                </button>
              </div>

              <input
                type="hidden"
                name="links_json"
                value={JSON.stringify(links)}
              />

              <div className="space-y-2.5">
                {links.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          setLinks((prev) =>
                            prev.map((row, rIdx) =>
                              rIdx === idx
                                ? { ...row, label: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Judul link (misal: Live Dashboard, GitHub, Colab)"
                        className="w-full rounded-lg border border-white/[0.1] bg-[#111114] px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLinks((prev) =>
                            prev.filter((_, rIdx) => rIdx !== idx)
                          )
                        }
                        aria-label="Remove link"
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, url: e.target.value } : row
                          )
                        )
                      }
                      placeholder="https://..."
                      className="w-full rounded-lg border border-white/[0.1] bg-[#111114] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-white/[0.06] pt-4">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-400">
                  Sort Order
                </label>
                <input
                  name="sort_order"
                  type="number"
                  defaultValue={project?.sort_order ?? 0}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  name="is_published"
                  defaultChecked={project?.is_published ?? true}
                  className="h-4 w-4 rounded border-white/20 bg-[#09090B] accent-[#E6D5B8]"
                />
                <span>Published (visible on public site)</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  name="is_featured"
                  defaultChecked={project?.is_featured ?? false}
                  className="h-4 w-4 rounded border-white/20 bg-[#09090B] accent-[#E6D5B8]"
                />
                <span>Featured project</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
