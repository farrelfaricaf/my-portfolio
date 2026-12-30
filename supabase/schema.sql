-- ============================================================
-- Portfolio & Admin CRUD Schema for Supabase (PostgreSQL)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Projects Table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null check (category in ('UI/UX', 'Data Science', 'Engineering', 'Other')),
  tagline text not null,
  summary text not null,
  content_md text not null default '',
  thumbnail_url text,
  gallery_urls text[] not null default '{}',
  tags text[] not null default '{}',
  metrics jsonb not null default '[]'::jsonb,
  demo_url text,
  repo_url text,
  figma_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast public filtering and slug lookup
create index if not exists idx_projects_published_order
  on public.projects (is_published, sort_order asc, created_at desc);

create index if not exists idx_projects_category
  on public.projects (category)
  where is_published = true;

-- 2. Profile Settings Table (Single-row configuration editable from /admin/settings)
create table if not exists public.profile_settings (
  id integer primary key default 1 check (id = 1),
  full_name text not null,
  role_title text not null default 'Product Designer & Data Scientist',
  headline text not null,
  bio text not null,
  location text default 'Jakarta, Indonesia',
  availability_text text default 'Available for select projects & roles',
  cv_url text,
  avatar_url text,
  hero_quote text default 'I shape digital experiences that are as intuitive as they are data-informed.',
  email text,
  github_url text,
  linkedin_url text,
  social_links jsonb not null default '[{"label":"GitHub","url":"https://github.com"},{"label":"LinkedIn","url":"https://linkedin.com"},{"label":"Instagram","url":"https://instagram.com"}]'::jsonb,
  skills_uiux text[] not null default '{"Product Design","Design Systems","User Research","Prototyping","Figma"}',
  skills_data text[] not null default '{"Python & SQL","Machine Learning","Exploratory Analysis","Data Visualization","Experimentation"}',
  skills_eng text[] not null default '{"Next.js & React","TypeScript","Tailwind CSS","Framer Motion","PostgreSQL"}',
  updated_at timestamptz not null default now()
);

-- 3. Auto-update updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

drop trigger if exists set_profile_updated_at on public.profile_settings;
create trigger set_profile_updated_at
  before update on public.profile_settings
  for each row execute function public.handle_updated_at();

-- 4. Enable Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.profile_settings enable row level security;

-- Public read access (only published projects)
create policy "Public can view published projects"
  on public.projects
  for select
  to anon, authenticated
  using (is_published = true or (select auth.uid()) is not null);

-- Authenticated admin full CRUD on projects
create policy "Admin can insert projects"
  on public.projects
  for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin can update projects"
  on public.projects
  for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin can delete projects"
  on public.projects
  for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- Public read access for profile_settings
create policy "Public can view profile settings"
  on public.profile_settings
  for select
  to anon, authenticated
  using (true);

-- Authenticated admin update/insert for profile_settings
create policy "Admin can insert profile settings"
  on public.profile_settings
  for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin can update profile settings"
  on public.profile_settings
  for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

-- 5. Storage Bucket for Project Thumbnails & Case Study Media
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

create policy "Public can view portfolio media"
  on storage.objects
  for select
  to public
  using (bucket_id = 'portfolio-media');

create policy "Admin can upload portfolio media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and (select auth.uid()) is not null);

create policy "Admin can update portfolio media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media' and (select auth.uid()) is not null);

create policy "Admin can delete portfolio media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and (select auth.uid()) is not null);

-- 6. Seed Initial Profile Row (can be edited anytime in /admin/settings)
insert into public.profile_settings (
  id,
  full_name,
  role_title,
  headline,
  bio,
  location,
  availability_text,
  email,
  github_url,
  linkedin_url
) values (
  1,
  'Your Name',
  'UI/UX Designer & Data Scientist',
  'Crafting intuitive interfaces and data-driven systems.',
  'I bridge human-centered product design with applied data science—turning complex analytical problems into calm, high-clarity digital experiences.',
  'Jakarta, Indonesia',
  'Available for select projects & roles',
  'hello@example.com',
  'https://github.com',
  'https://linkedin.com'
) on conflict (id) do nothing;

-- 7. Software & Tools Table (Dynamic CRUD from /admin/tools)
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('UI/UX', 'Data Science', 'Engineering', 'Other')),
  icon_url text,
  accent_color text not null default '#6366F1',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_tools_order
  on public.tools (sort_order asc, created_at asc);

alter table public.tools enable row level security;

create policy "Public can view tools"
  on public.tools
  for select
  to anon, authenticated
  using (true);

create policy "Admin can insert tools"
  on public.tools
  for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin can update tools"
  on public.tools
  for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin can delete tools"
  on public.tools
  for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 8. Experiences Table
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  organization text not null,
  employment_type text not null default 'Full-time',
  period text not null,
  location text,
  description text not null default '',
  highlights text[] not null default '{}',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_experiences_published_order
  on public.experiences (is_published, sort_order asc, created_at desc);

alter table public.experiences enable row level security;

create policy "Public can view published experiences"
  on public.experiences
  for select
  to anon, authenticated
  using (is_published = true or (select auth.uid()) is not null);

create policy "Admin can insert experiences"
  on public.experiences
  for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin can update experiences"
  on public.experiences
  for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin can delete experiences"
  on public.experiences
  for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- 9. Achievements & Certifications Table
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  year text not null,
  badge text,
  description text,
  credential_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_achievements_published_order
  on public.achievements (is_published, sort_order asc, created_at desc);

alter table public.achievements enable row level security;

create policy "Public can view published achievements"
  on public.achievements
  for select
  to anon, authenticated
  using (is_published = true or (select auth.uid()) is not null);

create policy "Admin can insert achievements"
  on public.achievements
  for insert
  to authenticated
  with check ((select auth.uid()) is not null);

create policy "Admin can update achievements"
  on public.achievements
  for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

create policy "Admin can delete achievements"
  on public.achievements
  for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- Explicit Grants for anon & authenticated roles
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.profile_settings, public.tools, public.experiences, public.achievements to anon;
grant all on public.projects, public.profile_settings, public.tools, public.experiences, public.achievements to authenticated;
