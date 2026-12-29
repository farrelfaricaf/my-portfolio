import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { getAdminProjects } from "@/lib/data";
import { ProjectTableActions } from "@/components/admin/ProjectTableActions";

async function AdminProjectsContent() {
  await connection();
  const projects = await getAdminProjects();
  const publishedCount = projects.filter((p) => p.is_published).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h1 className="font-serif text-3xl text-white">Projects</h1>
          <p className="mt-1 text-xs text-zinc-400">
            {projects.length} total projects · {publishedCount} published
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E6D5B8]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#111114]/60 p-14 text-center">
          <p className="text-sm text-zinc-300">No projects in database yet.</p>
          <p className="mt-1 text-xs text-zinc-500">
            Create your first UI/UX, Data Science, or Engineering case study.
          </p>
          <Link
            href="/admin/projects/new"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2 text-xs font-medium text-[#09090B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add first project</span>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/[0.06] bg-white/[0.02] text-xs text-zinc-400">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Project</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Order</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{project.title}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                        /projects/{project.slug}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                        {project.category}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {project.is_published ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/60 px-2.5 py-0.5 text-[11px] text-zinc-400">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-zinc-400">
                      {project.sort_order}
                    </td>
                    <td className="px-5 py-4">
                      <ProjectTableActions
                        id={project.id}
                        isPublished={project.is_published}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-mono text-xs text-zinc-500">
          Loading dashboard...
        </div>
      }
    >
      <AdminProjectsContent />
    </Suspense>
  );
}
