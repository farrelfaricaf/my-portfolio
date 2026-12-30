import { createClient as createAnonClient } from "@supabase/supabase-js";
import { cache } from "react";
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_EXPERIENCES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_TOOLS,
} from "@/lib/default-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient as createServerClient } from "@/lib/supabase/server";
import type {
  AchievementItem,
  ExperienceItem,
  ProfileSettings,
  Project,
  ToolItem,
} from "@/types/database";

function getPublicClient() {
  return createAnonClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export const getPublicProfile = cache(async (): Promise<ProfileSettings> => {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PROFILE;
  }

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("profile_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_PROFILE;
    return data as ProfileSettings;
  } catch {
    return DEFAULT_PROFILE;
  }
});

export const getPublishedProjects = cache(async (): Promise<Project[]> => {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PROJECTS;
  }

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return DEFAULT_PROJECTS;
    return data as Project[];
  } catch {
    return DEFAULT_PROJECTS;
  }
});

export const getProjectBySlug = cache(
  async (slug: string): Promise<Project | null> => {
    if (!isSupabaseConfigured()) {
      return DEFAULT_PROJECTS.find((p) => p.slug === slug) ?? null;
    }

    try {
      const supabase = getPublicClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (error || !data) return null;
      return data as Project;
    } catch {
      return null;
    }
  }
);

export async function getAdminProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PROJECTS;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Project[];
}

export async function getAdminProjectById(id: string): Promise<Project | null> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_PROJECTS.find((p) => p.id === id) ?? null;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as Project;
}

export const getPublicTools = cache(async (): Promise<ToolItem[]> => {
  if (!isSupabaseConfigured()) {
    return DEFAULT_TOOLS;
  }

  try {
    const supabase = getPublicClient();
    const { data, error } = await supabase
      .from("tools")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_TOOLS;
    return data as ToolItem[];
  } catch {
    return DEFAULT_TOOLS;
  }
});

export async function getAdminTools(): Promise<ToolItem[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_TOOLS;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as ToolItem[];
}

export const getPublicExperiences = cache(
  async (): Promise<ExperienceItem[]> => {
    if (!isSupabaseConfigured()) {
      return DEFAULT_EXPERIENCES;
    }

    try {
      const supabase = getPublicClient();
      const { data, error } = await supabase
        .from("experiences")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return data as ExperienceItem[];
    } catch {
      return [];
    }
  }
);

export const getPublicAchievements = cache(
  async (): Promise<AchievementItem[]> => {
    if (!isSupabaseConfigured()) {
      return DEFAULT_ACHIEVEMENTS;
    }

    try {
      const supabase = getPublicClient();
      const { data, error } = await supabase
        .from("achievements")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return data as AchievementItem[];
    } catch {
      return [];
    }
  }
);

export async function getAdminExperiences(): Promise<ExperienceItem[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_EXPERIENCES;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as ExperienceItem[];
}

export async function getAdminAchievements(): Promise<AchievementItem[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_ACHIEVEMENTS;
  }

  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as AchievementItem[];
}
