import type { Metadata } from "next";
import Link from "next/link";
import { AdminYoutubeManager } from "@/components/admin/AdminYoutubeManager";
import { getAdminSubjectsWithUnits } from "@/lib/admin/materials";
import { getAdminYoutubeResources } from "@/lib/admin/youtube";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Manage YouTube Resources",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminYoutubePage() {
  const auth = await requireAdmin("/admin/youtube");

  if (!auth.authorized) {
    return null;
  }

  const [subjects, resources] = await Promise.all([
    getAdminSubjectsWithUnits(),
    getAdminYoutubeResources(),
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
          YouTube Resources
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Add, edit, publish, or remove curated YouTube videos and playlists
          for subjects and units.
        </p>
      </div>

      <AdminYoutubeManager resources={resources} subjects={subjects} />
    </div>
  );
}
