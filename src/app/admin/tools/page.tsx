import { connection } from "next/server";
import { Suspense } from "react";
import { getAdminTools } from "@/lib/data";
import { ToolsManager } from "@/components/admin/ToolsManager";

async function AdminToolsContent() {
  await connection();
  const tools = await getAdminTools();
  return <ToolsManager tools={tools} />;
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
