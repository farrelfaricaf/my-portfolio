import { connection } from "next/server";
import { Suspense } from "react";
import { getAdminAchievements, getAdminExperiences } from "@/lib/data";
import { ExperienceManager } from "@/components/admin/ExperienceManager";

async function AdminExperienceContent() {
  await connection();
  const [experiences, achievements] = await Promise.all([
    getAdminExperiences(),
    getAdminAchievements(),
  ]);

  return (
    <ExperienceManager
      experiences={experiences}
      achievements={achievements}
    />
  );
}

export default function AdminExperiencePage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-mono text-xs text-zinc-500">
          Loading experience &amp; achievements...
        </div>
      }
    >
      <AdminExperienceContent />
    </Suspense>
  );
}
