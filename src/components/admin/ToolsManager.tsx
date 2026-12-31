"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createToolAction, deleteToolAction } from "@/lib/actions/portfolio";
import { DEFAULT_CATEGORIES, type ToolItem } from "@/types/database";

export function ToolsManager({
  tools,
  categories = DEFAULT_CATEGORIES,
}: {
  tools: ToolItem[];
  categories?: string[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [iconUrl, setIconUrl] = useState("");
  const [accentColor, setAccentColor] = useState("#6366F1");
  const [uploading, setUploading] = useState(false);

  async function handleIconUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isSupabaseConfigured()) {
      setError("Connect Supabase (.env.local) first to upload custom icons.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "png";
      const fileName = `tools/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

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

      setIconUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Icon upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function handleCreate(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createToolAction(formData);
      if (res.error) {
        setError(res.error);
      } else {
        setIconUrl("");
      }
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Remove this software/tool from your carousel?")) return;
    startTransition(async () => {
      const res = await deleteToolAction(id);
      if (res.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6">
        <h1 className="font-serif text-3xl text-white">Software &amp; Tools</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Add, customize glow colors, upload icons, or remove tools shown in your interactive glassmorphism carousel.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Add New Tool Form */}
      <form
        action={handleCreate}
        className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-5"
      >
        <h2 className="text-sm font-medium text-white">Add Software / Tool</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">Name *</label>
            <input
              name="name"
              required
              placeholder="e.g., Tableau"
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs text-zinc-300">Category *</label>
              <Link
                href="/admin/settings#categories"
                className="text-[11px] text-[#E6D5B8] hover:underline"
              >
                Manage →
              </Link>
            </div>
            <select
              name="category"
              defaultValue={categories[0] ?? "Data Science"}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">
              Glassmorphism Glow Color
            </label>
            <div className="flex items-center gap-2.5">
              <input
                type="color"
                name="accent_color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-white/[0.1] bg-[#09090B] p-1"
              />
              <span className="font-mono text-xs text-zinc-400">{accentColor}</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-300">Sort Order</label>
            <input
              name="sort_order"
              type="number"
              defaultValue={tools.length + 1}
              className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="icon_url" value={iconUrl} />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/[0.2] bg-[#09090B] px-4 py-2 text-xs text-zinc-200 transition-colors hover:border-[#E6D5B8]/60 hover:text-white">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Icon (PNG/SVG)"}</span>
              <input
                type="file"
                accept="image/png,image/svg+xml,image/webp,image/*"
                onChange={handleIconUpload}
                className="hidden"
              />
            </label>

            <input
              type="url"
              value={iconUrl}
              onChange={(e) => setIconUrl(e.target.value)}
              placeholder="Or paste icon URL (optional — uses built-in icon if blank)"
              className="w-72 rounded-xl border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-zinc-300 placeholder:text-zinc-600 focus:border-[#E6D5B8]/60 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || uploading}
            className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E6D5B8] disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>Add tool</span>
          </button>
        </div>
      </form>

      {/* Current Tools Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <div
            key={tool.id}
            className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-4"
          >
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1]"
                style={{ backgroundColor: `${tool.accent_color}22` }}
              >
                {tool.icon_url ? (
                  <Image
                    src={tool.icon_url}
                    alt={tool.name}
                    width={26}
                    height={26}
                    className="h-6 w-6 object-contain"
                  />
                ) : (
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: tool.accent_color }}
                  />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{tool.name}</p>
                <p className="font-mono text-[11px] text-zinc-400">
                  {tool.category} · #{tool.sort_order}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDelete(tool.id)}
              disabled={isPending}
              aria-label={`Delete ${tool.name}`}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
