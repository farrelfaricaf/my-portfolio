import { Suspense } from "react";
import {
  getPublicAchievements,
  getPublicExperiences,
  getPublicProfile,
  getPublicTools,
  getPublishedProjects,
} from "@/lib/data";
import { SectionSnapController } from "@/components/motion/SectionSnapController";
import { SectionStage } from "@/components/motion/SectionStage";
import { Navbar } from "@/components/portfolio/Navbar";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { BentoAbout } from "@/components/portfolio/BentoAbout";
import { ToolsShowcase } from "@/components/portfolio/ToolsShowcase";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { ProjectShowcase } from "@/components/portfolio/ProjectShowcase";
import { FooterContact } from "@/components/portfolio/FooterContact";

async function PortfolioContent() {
  const [profile, projects, tools, experiences, achievements] =
    await Promise.all([
      getPublicProfile(),
      getPublishedProjects(),
      getPublicTools(),
      getPublicExperiences(),
      getPublicAchievements(),
    ]);

  const hasExperience = experiences.length > 0 || achievements.length > 0;

  return (
    <>
      <Navbar
        fullName={profile.full_name}
        location={profile.location}
        socialLinks={profile.social_links}
        hasExperience={hasExperience}
        hasTools={tools.length > 0}
      />
      <SectionSnapController>
        <main>
          <SectionStage id="home" label="Home" isHero>
            <HeroSection profile={profile} projects={projects} />
          </SectionStage>

          <SectionStage id="about" label="About">
            <BentoAbout profile={profile} />
          </SectionStage>

          {hasExperience && (
            <SectionStage id="experience" label="Experience">
              <ExperienceSection
                experiences={experiences}
                achievements={achievements}
              />
            </SectionStage>
          )}

          {tools.length > 0 && (
            <SectionStage id="tools" label="Tools">
              <ToolsShowcase tools={tools} />
            </SectionStage>
          )}

          <SectionStage id="work" label="Folio">
            <ProjectShowcase projects={projects} />
          </SectionStage>
        </main>

        <SectionStage id="contact" label="Contact">
          <FooterContact profile={profile} />
        </SectionStage>
      </SectionSnapController>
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
