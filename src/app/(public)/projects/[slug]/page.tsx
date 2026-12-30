import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ArrowUpRight, Code2, Globe, Layers } from "lucide-react";
import { getProjectBySlug, getPublicProfile } from "@/lib/data";
import { Navbar } from "@/components/portfolio/Navbar";
import { FooterContact } from "@/components/portfolio/FooterContact";

async function CaseStudyContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, profile] = await Promise.all([
    getProjectBySlug(slug),
    getPublicProfile(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <>
      <Navbar
        fullName={profile.full_name}
        location={profile.location}
        socialLinks={profile.social_links}
      />
      <main className="mx-auto max-w-4xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to selected work</span>
        </Link>

        <header className="mt-8 border-b border-black/[0.08] pb-10 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-black/[0.12] bg-zinc-950 px-3 py-1 font-mono text-[11px] text-white dark:border-[#E6D5B8]/30 dark:bg-[#E6D5B8]/10 dark:text-[#E6D5B8]">
              {project.category}
            </span>
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-black/[0.08] bg-white px-3 py-1 text-[11px] text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mt-6 break-words font-serif text-3xl leading-[1.12] tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
            {project.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            {project.summary}
          </p>

          {(project.demo_url || project.repo_url || project.figma_url) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E6D5B8]"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {project.figma_url && (
                <a
                  href={project.figma_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-black/[0.12] bg-white px-5 py-2.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-white/[0.12] dark:bg-white/[0.03] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Figma Prototype</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-black/[0.12] bg-white px-5 py-2.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-white/[0.12] dark:bg-white/[0.03] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Source / Notebook</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </header>

        {project.metrics && project.metrics.length > 0 && (
          <section className="grid grid-cols-1 gap-4 border-b border-black/[0.08] py-8 sm:grid-cols-3 dark:border-white/[0.08]">
            {project.metrics.map((metric, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.07] dark:bg-[#111114]"
              >
                <p className="font-mono text-2xl font-medium text-zinc-950 dark:text-white">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {metric.label}
                </p>
              </div>
            ))}
          </section>
        )}

        {project.thumbnail_url && (
          <div className="relative mt-10 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#111114]">
            <Image
              src={project.thumbnail_url}
              alt={project.title}
              fill
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
              priority
            />
          </div>
        )}

        <article className="mt-12 space-y-6 text-zinc-700 dark:text-zinc-300 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-zinc-950 dark:[&_h2]:text-white [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-medium [&_h3]:text-zinc-950 dark:[&_h3]:text-white [&_li]:ml-5 [&_li]:list-disc [&_li]:leading-relaxed [&_p]:leading-relaxed [&_strong]:font-medium [&_strong]:text-zinc-950 dark:[&_strong]:text-white [&_ul]:space-y-2">
          <ReactMarkdown>{project.content_md}</ReactMarkdown>
        </article>

        {/* Optional Visualizations & Artifacts Gallery */}
        {project.gallery_urls && project.gallery_urls.length > 0 && (
          <section className="mt-16 border-t border-black/[0.08] pt-12 dark:border-white/[0.08]">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              Visualizations &amp; Artifacts
            </p>
            <h2 className="mt-2 font-serif text-2xl text-zinc-950 sm:text-3xl dark:text-white">
              Screens, charts &amp; process views.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {project.gallery_urls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#111114]"
                >
                  <Image
                    src={url}
                    alt={`${project.title} visualization ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 440px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <FooterContact profile={profile} />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found — Farrel Farica" };
  }
  return {
    title: `${project.title} — Farrel Farica`,
    description: project.summary,
  };
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-xs font-mono text-zinc-500 dark:bg-[#09090B]">
          Loading case study...
        </div>
      }
    >
      <CaseStudyContent params={params} />
    </Suspense>
  );
}
