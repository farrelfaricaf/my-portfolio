import { connection } from "next/server";
import { Suspense } from "react";
import { getAdminTools, getPublicProfile } from "@/lib/data";
import { ToolsManager } from "@/components/admin/ToolsManager";

async function AdminToolsContent() {
  await connection();
  const [tools, profile] = await Promise.all([
    getAdminTools(),
    getPublicProfile(),
  ]);
  return <ToolsManager tools={tools} categories={profile.categories} />;
}

export default function AdminToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-mono text-xs text-zinc-500">
          Loading tools...
        </div>
      }
    >
      <AdminToolsContent />
    </Suspense>
  );
}
