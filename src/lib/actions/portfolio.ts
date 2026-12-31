"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  EmploymentType,
  ProjectCategory,
  ProjectLink,
  ProjectMetric,
  SocialLink,
} from "@/types/database";

export interface ActionResult {
  error?: string;
  success?: boolean;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseCsvList(value: FormDataEntryValue | null): string[] {
  if (!value || typeof value !== "string") return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseMetrics(value: FormDataEntryValue | null): ProjectMetric[] {
  if (!value || typeof value !== "string") return [];
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(":");
      return {
        label: (label ?? "").trim(),
        value: rest.join(":").trim(),
      };
    })
    .filter((m) => m.label && m.value);
}

function parseSocialLinks(value: FormDataEntryValue | null): SocialLink[] {
  if (!value || typeof value !== "string") return [];
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return { label: "", url: "" };
      return {
        label: line.slice(0, idx).trim(),
        url: line.slice(idx + 1).trim(),
      };
    })
    .filter((item) => item.label && item.url);
}

async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured yet.");
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Unauthorized: Please sign in as admin.");
  }
  return supabase;
}

export async function upsertProjectAction(
  projectId: string | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();

    const title = String(formData.get("title") ?? "").trim();
    const rawSlug = String(formData.get("slug") ?? "").trim();
    const slug = slugify(rawSlug || title);
    const category = String(formData.get("category") ?? "UI/UX") as ProjectCategory;
    const tagline = String(formData.get("tagline") ?? "").trim();
    const summary = String(formData.get("summary") ?? "").trim();
    const content_md = String(formData.get("content_md") ?? "");
    const thumbnail_url = String(formData.get("thumbnail_url") ?? "").trim() || null;
    const gallery_urls = String(formData.get("gallery_urls") ?? "")
      .split("\n")
      .map((u) => u.trim())
      .filter(Boolean);
    let links: ProjectLink[] = [];
    const rawLinks = String(formData.get("links_json") ?? "[]");
    try {
      const parsed = JSON.parse(rawLinks) as ProjectLink[];
      if (Array.isArray(parsed)) {
        links = parsed
          .map((l) => ({
            label: String(l.label ?? "").trim(),
            url: String(l.url ?? "").trim(),
          }))
          .filter((l) => l.label && l.url);
      }
    } catch {
      links = [];
    }
    const sort_order = Number(formData.get("sort_order") ?? 0) || 0;
    const is_featured = formData.get("is_featured") === "on";
    const is_published = formData.get("is_published") === "on";
    const tags = parseCsvList(formData.get("tags"));
    const metrics = parseMetrics(formData.get("metrics"));

    if (!title || !slug || !tagline || !summary) {
      return { error: "Title, slug, tagline, and summary are required." };
    }

    const payload = {
      title,
      slug,
      category,
      tagline,
      summary,
      content_md,
      thumbnail_url,
      gallery_urls,
      tags,
      metrics,
      links,
      demo_url: null,
      repo_url: null,
      figma_url: null,
      sort_order,
      is_featured,
      is_published,
    };

    if (projectId) {
      const { error } = await supabase
        .from("projects")
        .update(payload)
        .eq("id", projectId);
      if (error) return { error: error.message };
    } else {
      const { error } = await supabase.from("projects").insert(payload);
      if (error) return { error: error.message };
    }

    revalidatePath("/");
    revalidatePath(`/projects/${slug}`);
    revalidatePath("/admin");
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to save project." };
  }

  redirect("/admin");
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to delete project." };
  }
}

export async function togglePublishAction(
  id: string,
  nextState: boolean
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("projects")
      .update({ is_published: nextState })
      .eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update status." };
  }
}

export async function updateProfileAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();

    const payload = {
      id: 1,
      full_name: String(formData.get("full_name") ?? "").trim(),
      role_title: String(formData.get("role_title") ?? "").trim(),
      headline: String(formData.get("headline") ?? "").trim(),
      bio: String(formData.get("bio") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim() || null,
      availability_text:
        String(formData.get("availability_text") ?? "").trim() || null,
      cv_url: String(formData.get("cv_url") ?? "").trim() || null,
      avatar_url: String(formData.get("avatar_url") ?? "").trim() || null,
      hero_quote: String(formData.get("hero_quote") ?? "").trim() || null,
      email: String(formData.get("email") ?? "").trim() || null,
      github_url: String(formData.get("github_url") ?? "").trim() || null,
      linkedin_url: String(formData.get("linkedin_url") ?? "").trim() || null,
      social_links: parseSocialLinks(formData.get("social_links")),
      categories: (() => {
        const parsed = parseCsvList(formData.get("categories"));
        return parsed.length > 0
          ? parsed
          : ["UI/UX", "Data Science", "Engineering", "Other"];
      })(),
      skills_uiux: parseCsvList(formData.get("skills_uiux")),
      skills_data: parseCsvList(formData.get("skills_data")),
      skills_eng: parseCsvList(formData.get("skills_eng")),
    };

    if (!payload.full_name || !payload.headline || !payload.bio) {
      return { error: "Full name, headline, and bio are required." };
    }

    const { error } = await supabase.from("profile_settings").upsert(payload);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update profile." };
  }
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function createToolAction(formData: FormData): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();

    const name = String(formData.get("name") ?? "").trim();
    const category = String(formData.get("category") ?? "UI/UX") as ProjectCategory;
    const icon_url = String(formData.get("icon_url") ?? "").trim() || null;
    const accent_color = String(formData.get("accent_color") ?? "#6366F1").trim();
    const sort_order = Number(formData.get("sort_order") ?? 0) || 0;

    if (!name) {
      return { error: "Software / tool name is required." };
    }

    const { error } = await supabase.from("tools").insert({
      name,
      category,
      icon_url,
      accent_color,
      sort_order,
    });

    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/tools");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to add tool." };
  }
}

export async function deleteToolAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("tools").delete().eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/tools");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to delete tool." };
  }
}

export async function createExperienceAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();

    const role = String(formData.get("role") ?? "").trim();
    const organization = String(formData.get("organization") ?? "").trim();
    const employment_type = String(
      formData.get("employment_type") ?? "Full-time"
    ) as EmploymentType;
    const period = String(formData.get("period") ?? "").trim();
    const location = String(formData.get("location") ?? "").trim() || null;
    const description = String(formData.get("description") ?? "").trim();
    const highlights = String(formData.get("highlights") ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const sort_order = Number(formData.get("sort_order") ?? 0) || 0;
    const is_published = formData.get("is_published") === "on";

    if (!role || !organization || !period) {
      return { error: "Role, organization, and period are required." };
    }

    const { error } = await supabase.from("experiences").insert({
      role,
      organization,
      employment_type,
      period,
      location,
      description,
      highlights,
      sort_order,
      is_published,
    });

    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/experience");
    return { success: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to add experience.",
    };
  }
}

export async function toggleExperiencePublishAction(
  id: string,
  nextState: boolean
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("experiences")
      .update({ is_published: nextState })
      .eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/experience");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update." };
  }
}

export async function deleteExperienceAction(
  id: string
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.from("experiences").delete().eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/experience");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to delete." };
  }
}

export async function createAchievementAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();

    const title = String(formData.get("title") ?? "").trim();
    const issuer = String(formData.get("issuer") ?? "").trim();
    const year = String(formData.get("year") ?? "").trim();
    const badge = String(formData.get("badge") ?? "").trim() || null;
    const description =
      String(formData.get("description") ?? "").trim() || null;
    const credential_url =
      String(formData.get("credential_url") ?? "").trim() || null;
    const sort_order = Number(formData.get("sort_order") ?? 0) || 0;
    const is_published = formData.get("is_published") === "on";

    if (!title || !issuer || !year) {
      return { error: "Title, issuer, and year are required." };
    }

    const { error } = await supabase.from("achievements").insert({
      title,
      issuer,
      year,
      badge,
      description,
      credential_url,
      sort_order,
      is_published,
    });

    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/experience");
    return { success: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to add achievement.",
    };
  }
}

export async function toggleAchievementPublishAction(
  id: string,
  nextState: boolean
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("achievements")
      .update({ is_published: nextState })
      .eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/experience");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update." };
  }
}

export async function deleteAchievementAction(
  id: string
): Promise<ActionResult> {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase
      .from("achievements")
      .delete()
      .eq("id", id);
    if (error) return { error: error.message };

    revalidatePath("/");
    revalidatePath("/admin/experience");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to delete." };
  }
}
