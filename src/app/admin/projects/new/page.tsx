import { connection } from "next/server";
import { Suspense } from "react";
import { getPublicProfile } from "@/lib/data";
import { ProjectForm } from "@/components/admin/ProjectForm";

async function NewProjectContent() {
  await connection();
  const profile = await getPublicProfile();
  return <ProjectForm categories={profile.categories} />;
}

export default function NewProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-mono text-xs text-zinc-500">
          Loading form...
        </div>
      }
    >
      <NewProjectContent />
    </Suspense>
  );
}
