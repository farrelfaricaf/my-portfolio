import { Suspense } from "react";
import {
  getPublicProfile,
  getPublicTools,
  getPublishedProjects,
} from "@/lib/data";
import { Navbar } from "@/components/portfolio/Navbar";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { BentoAbout } from "@/components/portfolio/BentoAbout";
import { ToolsShowcase } from "@/components/portfolio/ToolsShowcase";
import { ProjectShowcase } from "@/components/portfolio/ProjectShowcase";
import { FooterContact } from "@/components/portfolio/FooterContact";

async function PortfolioContent() {
  const [profile, projects, tools] = await Promise.all([
    getPublicProfile(),
    getPublishedProjects(),
    getPublicTools(),
  ]);

  return (
    <>
      <Navbar
        fullName={profile.full_name}
        location={profile.location}
        socialLinks={profile.social_links}
      />
      <main>
        <HeroSection profile={profile} projects={projects} />
        <BentoAbout profile={profile} />
        <ToolsShowcase tools={tools} />
        <ProjectShowcase projects={projects} />
      </main>
      <FooterContact profile={profile} />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-xs font-mono text-zinc-500 dark:bg-[#09090B]">
          Loading portfolio...
        </div>
      }
    >
      <PortfolioContent />
    </Suspense>
  );
}
