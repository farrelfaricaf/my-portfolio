import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAdminProjectById } from "@/lib/data";
import { ProjectForm } from "@/components/admin/ProjectForm";

async function EditProjectContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getAdminProjectById(id);
  if (!project) {
    notFound();
  }
  return <ProjectForm project={project} />;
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
