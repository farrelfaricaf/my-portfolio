import type {
  AchievementItem,
  ExperienceItem,
  ProfileSettings,
  Project,
  ToolItem,
} from "@/types/database";

export const DEFAULT_PROFILE: ProfileSettings = {
  id: 1,
  full_name: "Your Name",
  role_title: "UI/UX Designer & Data Scientist",
  headline: "Crafting intuitive interfaces and data-driven systems.",
  bio: "I bridge human-centered product design with applied data science—turning complex analytical problems into calm, high-clarity digital experiences.",
  location: "Jakarta, Indonesia",
  availability_text: "Available for select projects & roles",
  cv_url: null,
  avatar_url: null,
  hero_quote:
    "I shape digital experiences that are as intuitive as they are data-informed.",
  email: "hello@example.com",
  github_url: "https://github.com",
  linkedin_url: "https://linkedin.com",
  social_links: [
    { label: "GitHub", url: "https://github.com" },
    { label: "LinkedIn", url: "https://linkedin.com" },
    { label: "Instagram", url: "https://instagram.com" },
  ],
  categories: ["UI/UX", "Data Science", "Engineering", "Other"],
  skills_uiux: [
    "Product Design",
    "Design Systems",
    "User Research",
    "Interaction Design",
    "Figma & Prototyping",
  ],
  skills_data: [
    "Python & SQL",
    "Predictive Modeling",
    "Exploratory Analysis",
    "A/B Experimentation",
    "Data Visualization",
  ],
  skills_eng: [
    "Next.js & React",
    "TypeScript",
    "Tailwind CSS",
    "Framer Motion",
    "PostgreSQL / Supabase",
  ],
  updated_at: "2026-01-01T00:00:00.000Z",
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "demo-1",
    title: "Vespera Wealth — Private Banking Redesign",
    slug: "vespera-wealth-redesign",
    category: "UI/UX",
    tagline: "Reimagining portfolio clarity for high-net-worth mobile banking.",
    summary:
      "End-to-end UX research, information architecture, and design system overhaul that reduced onboarding drop-off and elevated daily portfolio comprehension.",
    content_md: `## Overview
Vespera Wealth needed a calmer, more transparent mobile experience for clients managing multi-currency portfolios.

## Problem
Legacy screens buried key allocation metrics under five nested menus, causing high support ticket volume and 42% onboarding abandonment.

## Process & Solution
- Conducted 14 moderated usability sessions with active investors.
- Consolidated 18 account views into a single progressive-disclosure wealth canvas.
- Built a tokenized dark-first design system in Figma with strict WCAG AA contrast.

## Impact
- **-38%** onboarding drop-off within 60 days of launch.
- **4.8 / 5.0** post-release usability satisfaction score.`,
    thumbnail_url: null,
    gallery_urls: [],
    tags: ["Figma", "Design System", "Usability Testing", "FinTech"],
    metrics: [
      { label: "Onboarding Drop-off", value: "-38%" },
      { label: "Task Completion", value: "96%" },
      { label: "SUS Score", value: "88/100" },
    ],
    demo_url: null,
    repo_url: null,
    figma_url: "https://figma.com",
    is_featured: true,
    is_published: true,
    sort_order: 1,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-2",
    title: "ChurnPulse — Predictive Retention Engine",
    slug: "churnpulse-predictive-retention",
    category: "Data Science",
    tagline: "Gradient-boosted customer churn scoring with explainable SHAP drivers.",
    summary:
      "Built an end-to-end machine learning pipeline and executive decision dashboard that flags at-risk SaaS accounts 30 days before renewal.",
    content_md: `## Objective
Identify subscription accounts likely to churn before renewal so Customer Success teams can intervene early.

## Data & Methodology
- Engineered 42 behavioral features from product telemetry, billing events, and support tickets.
- Evaluated Logistic Regression, Random Forest, and XGBoost with time-based cross-validation.
- Integrated SHAP values so account managers see *why* each account is flagged.

## Results
- **0.91 ROC-AUC** on out-of-time validation split.
- **+19% retention lift** across the pilot cohort targeted by automated playbooks.`,
    thumbnail_url: null,
    gallery_urls: [],
    tags: ["Python", "XGBoost", "SHAP", "PostgreSQL"],
    metrics: [
      { label: "ROC-AUC", value: "0.91" },
      { label: "Retention Lift", value: "+19%" },
      { label: "Lead Window", value: "30 Days" },
    ],
    demo_url: null,
    repo_url: "https://github.com",
    figma_url: null,
    is_featured: true,
    is_published: true,
    sort_order: 2,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-3",
    title: "Kinetix — Interactive Telemetry Workbench",
    slug: "kinetix-telemetry-workbench",
    category: "Engineering",
    tagline: "Real-time Next.js analytics workspace with sub-50ms filter transitions.",
    summary:
      "Full-stack web application combining crisp editorial typography, keyboard-first command navigation, and streaming server-rendered metrics.",
    content_md: `## Architecture
Designed and engineered a unified analytics workspace where product and data teams inspect live funnel cohorts without writing SQL.

## Highlights
- Built with Next.js App Router, TypeScript, and Tailwind CSS.
- Implemented optimistic UI updates and spring-physics micro-interactions using Framer Motion.
- Reduced initial bundle payload by 44% via server components and dynamic chart imports.`,
    thumbnail_url: null,
    gallery_urls: [],
    tags: ["Next.js", "TypeScript", "Framer Motion", "Tailwind"],
    metrics: [
      { label: "Lighthouse", value: "99/100" },
      { label: "Bundle Reduction", value: "-44%" },
    ],
    demo_url: "https://vercel.com",
    repo_url: "https://github.com",
    figma_url: null,
    is_featured: false,
    is_published: true,
    sort_order: 3,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

export const DEFAULT_TOOLS: ToolItem[] = [
  {
    id: "tool-1",
    name: "Figma",
    category: "UI/UX",
    icon_url: null,
    accent_color: "#A259FF",
    sort_order: 1,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tool-2",
    name: "Python",
    category: "Data Science",
    icon_url: null,
    accent_color: "#3776AB",
    sort_order: 2,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tool-3",
    name: "Next.js",
    category: "Engineering",
    icon_url: null,
    accent_color: "#0EA5E9",
    sort_order: 3,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tool-4",
    name: "Framer Motion",
    category: "Engineering",
    icon_url: null,
    accent_color: "#EC4899",
    sort_order: 4,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tool-5",
    name: "Supabase",
    category: "Engineering",
    icon_url: null,
    accent_color: "#10B981",
    sort_order: 5,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tool-6",
    name: "Jupyter",
    category: "Data Science",
    icon_url: null,
    accent_color: "#F97316",
    sort_order: 6,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "tool-7",
    name: "Tailwind CSS",
    category: "Engineering",
    icon_url: null,
    accent_color: "#06B6D4",
    sort_order: 7,
    created_at: "2026-01-01T00:00:00.000Z",
  },
];

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [];
export const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [];
