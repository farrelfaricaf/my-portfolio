import { connection } from "next/server";
import { Suspense } from "react";
import { getPublicProfile } from "@/lib/data";
import { SettingsForm } from "@/components/admin/SettingsForm";

async function AdminSettingsContent() {
  await connection();
  const profile = await getPublicProfile();
  return <SettingsForm profile={profile} />;
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center font-mono text-xs text-zinc-500">
          Loading settings...
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}
