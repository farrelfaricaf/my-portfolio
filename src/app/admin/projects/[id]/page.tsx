import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getAdminProjectById, getPublicProfile } from "@/lib/data";
import { ProjectForm } from "@/components/admin/ProjectForm";

async function EditProjectContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const [project, profile] = await Promise.all([
    getAdminProjectById(id),
    getPublicProfile(),
  ]);
  if (!project) {
    notFound();
  }
  return <ProjectForm project={project} categories={profile.categories} />;
}

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-mono text-xs text-zinc-500">
          Loading project...
        </div>
      }
    >
      <EditProjectContent params={params} />
    </Suspense>
  );
}
