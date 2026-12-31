"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateProfileAction } from "@/lib/actions/portfolio";
import { DEFAULT_CATEGORIES, type ProfileSettings } from "@/types/database";

export function SettingsForm({ profile }: { profile: ProfileSettings }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [categories, setCategories] = useState<string[]>(
    profile.categories?.length ? profile.categories : DEFAULT_CATEGORIES
  );
  const [newCategory, setNewCategory] = useState("");

  function handleAddCategory() {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setNewCategory("");
      return;
    }
    setCategories((prev) => [...prev, trimmed]);
    setNewCategory("");
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isSupabaseConfigured()) {
      setError("Connect Supabase (.env.local) first to upload your portrait.");
      return;
    }

    setUploadingAvatar(true);
    setError(null);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "png";
      const fileName = `profile/avatar-${Date.now()}.${ext}`;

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

      setAvatarUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Portrait upload failed.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateProfileAction(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSaved(true);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-serif text-2xl text-white">Profile &amp; Skills</h1>
          <p className="text-xs text-zinc-400">
            Update your transparent portrait, hero quote, identity, links, and skill groups.
          </p>
        </div>

        <button
          type="submit"
          disabled={isPending || uploadingAvatar}
          className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-6 py-2.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E6D5B8] disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          <span>Save settings</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>Profile settings updated and live on your portfolio.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Identity & Hero Portrait */}
        <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <h2 className="text-sm font-medium text-white">Identity &amp; Hero</h2>

          {/* Transparent PNG Portrait Upload */}
          <div>
            <label className="mb-1 block text-xs text-zinc-300">
              Hero Portrait (PNG Transparan disarankan)
            </label>
            <p className="mb-2.5 text-[11px] text-zinc-500">
              Ukuran ideal: rasio 4:5 (min. 800×1000 px), setengah badan/dada ke atas.
            </p>
            <input type="hidden" name="avatar_url" value={avatarUrl} />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className="relative h-36 w-32 shrink-0 overflow-hidden rounded-xl border border-white/[0.1]"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #1b1b20 25%, transparent 25%), linear-gradient(-45deg, #1b1b20 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b1b20 75%), linear-gradient(-45deg, transparent 75%, #1b1b20 75%)",
                  backgroundSize: "16px 16px",
                  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                  backgroundColor: "#111114",
                }}
              >
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt="Portrait preview"
                    fill
                    className="object-contain object-bottom"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-2 text-center text-[10px] text-zinc-500">
                    No PNG uploaded
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/[0.2] bg-[#09090B] px-4 py-2 text-xs text-zinc-200 transition-colors hover:border-[#E6D5B8]/60 hover:text-white">
                    {uploadingAvatar ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {uploadingAvatar ? "Uploading..." : "Upload PNG Portrait"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>

                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl("")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-zinc-400 hover:border-red-500/40 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Or paste transparent PNG URL..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-zinc-300 placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">Full Name *</label>
            <input
              name="full_name"
              required
              defaultValue={profile.full_name}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">Role Title *</label>
            <input
              name="role_title"
              required
              defaultValue={profile.role_title}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              Hero Quote (Bottom-right Hero)
            </label>
            <input
              name="hero_quote"
              defaultValue={profile.hero_quote ?? ""}
              placeholder="I shape digital experiences that are as intuitive as they are data-informed."
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              About Headline *
            </label>
            <input
              name="headline"
              required
              defaultValue={profile.headline}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">Bio *</label>
            <textarea
              name="bio"
              required
              rows={3}
              defaultValue={profile.bio}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">Location</label>
              <input
                name="location"
                defaultValue={profile.location ?? ""}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">
                Availability Badge
              </label>
              <input
                name="availability_text"
                defaultValue={profile.availability_text ?? ""}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Contact & Skills */}
        <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <h2 className="text-sm font-medium text-white">Links &amp; Skills</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">Email</label>
              <input
                name="email"
                type="email"
                defaultValue={profile.email ?? ""}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">CV / Resume URL</label>
              <input
                name="cv_url"
                type="url"
                defaultValue={profile.cv_url ?? ""}
                placeholder="https://..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">GitHub URL</label>
              <input
                name="github_url"
                type="url"
                defaultValue={profile.github_url ?? ""}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-zinc-300">LinkedIn URL</label>
              <input
                name="linkedin_url"
                type="url"
                defaultValue={profile.linkedin_url ?? ""}
                className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              Connect Menu Links (one per line: Label: URL)
            </label>
            <textarea
              name="social_links"
              rows={4}
              defaultValue={
                profile.social_links?.length
                  ? profile.social_links
                      .map((s) => `${s.label}: ${s.url}`)
                      .join("\n")
                  : "GitHub: https://github.com\nLinkedIn: https://linkedin.com\nInstagram: https://instagram.com"
              }
              placeholder={"GitHub: https://github.com/username\nLinkedIn: https://linkedin.com/in/username\nInstagram: https://instagram.com/username"}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          {/* Interactive Category Manager */}
          <div id="categories" className="scroll-mt-20 border-t border-white/[0.06] pt-5">
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Project &amp; Tool Categories
            </label>
            <p className="mb-3 text-[11px] text-zinc-500">
              Tambah atau hapus kategori untuk dropdown Projects &amp; Tools (jangan lupa klik Save settings).
            </p>
            <input
              type="hidden"
              name="categories"
              value={categories.join(", ")}
            />

            <div className="mb-3 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#09090B] px-3 py-1 text-xs text-zinc-200"
                >
                  <span>{cat}</span>
                  {categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCategories((prev) => prev.filter((c) => c !== cat))
                      }
                      aria-label={`Remove ${cat}`}
                      className="rounded-full p-0.5 text-zinc-500 hover:bg-white/[0.08] hover:text-red-300"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
                placeholder="Tambah kategori baru (misal: Data Analytics)..."
                className="flex-1 rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.15] bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.12]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              UI/UX Skills (comma-separated)
            </label>
            <input
              name="skills_uiux"
              defaultValue={profile.skills_uiux.join(", ")}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              Data Science Skills (comma-separated)
            </label>
            <input
              name="skills_data"
              defaultValue={profile.skills_data.join(", ")}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              Engineering Skills (comma-separated)
            </label>
            <input
              name="skills_eng"
              defaultValue={profile.skills_eng.join(", ")}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
