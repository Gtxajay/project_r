import type { Metadata } from "next";
import Link from "next/link";
import { AdminMaterialManager } from "@/components/admin/AdminMaterialManager";
import { AdminMaterialUploadForm } from "@/components/admin/AdminMaterialUploadForm";
import {
  getAdminMaterials,
  getAdminSubjectsWithUnits,
} from "@/lib/admin/materials";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Manage Materials",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminMaterialsPage() {
  const auth = await requireAdmin("/admin/materials");

  if (!auth.authorized) {
    return null;
  }

  const [subjects, materials] = await Promise.all([
    getAdminSubjectsWithUnits(),
    getAdminMaterials(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin"
          className="text-xs font-semibold text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          ← Back to Admin Dashboard
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Study Materials
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Upload new PDF study materials or review and update existing material
          metadata.
        </p>
      </div>

      <AdminMaterialUploadForm subjects={subjects} />

      <AdminMaterialManager materials={materials} subjects={subjects} />
    </div>
  );
}
