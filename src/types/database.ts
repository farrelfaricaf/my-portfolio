export type ProjectCategory = string;

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  tagline: string;
  summary: string;
  content_md: string;
  thumbnail_url: string | null;
  gallery_urls: string[];
  tags: string[];
  metrics: ProjectMetric[];
  demo_url: string | null;
  repo_url: string | null;
  figma_url: string | null;
  links?: ProjectLink[];
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface ProfileSettings {
  id: number;
  full_name: string;
  role_title: string;
  headline: string;
  bio: string;
  location: string | null;
  availability_text: string | null;
  cv_url: string | null;
  avatar_url: string | null;
  hero_quote: string | null;
  email: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  social_links?: SocialLink[];
  categories?: string[];
  skills_uiux: string[];
  skills_data: string[];
  skills_eng: string[];
  updated_at: string;
}

export interface ToolItem {
  id: string;
  name: string;
  category: ProjectCategory;
  icon_url: string | null;
  accent_color: string;
  sort_order: number;
  created_at: string;
}

export type EmploymentType =
  | "Full-time"
  | "Internship"
  | "Freelance"
  | "Organization"
  | "Education";

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full-time",
  "Internship",
  "Freelance",
  "Organization",
  "Education",
];

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  employment_type: EmploymentType;
  period: string;
  location: string | null;
  description: string;
  highlights: string[];
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  badge: string | null;
  description: string | null;
  credential_url: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export const DEFAULT_CATEGORIES: string[] = [
  "UI/UX",
  "Data Science",
  "Engineering",
  "Other",
];

export const PROJECT_CATEGORIES: ProjectCategory[] = DEFAULT_CATEGORIES;
