"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { deleteProjectAction, togglePublishAction } from "@/lib/actions/portfolio";

export function ProjectTableActions({
  id,
  isPublished,
}: {
  id: string;
  isPublished: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      await togglePublishAction(id, !isPublished);
    });
  }

  function handleDelete() {
    if (!window.confirm("Delete this project permanently?")) return;
    startTransition(async () => {
      await deleteProjectAction(id);
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        title={isPublished ? "Unpublish (move to Draft)" : "Publish"}
        className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition-colors hover:border-white/[0.16] hover:text-white disabled:opacity-40"
      >
        {isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>

      <Link
        href={`/admin/projects/${id}`}
        title="Edit project"
        className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition-colors hover:border-white/[0.16] hover:text-white"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Link>

      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        title="Delete project"
        className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
