import Link from "next/link";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSignOutButton } from "@/components/auth/AdminSignOutButton";
import { Badge, Card, Container, buttonClasses } from "@/components/ui";
import { requireAdmin } from "@/lib/auth/require-admin";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const auth = await requireAdmin("/admin");

  if (!auth.authorized) {
    return (
      <Container className="flex max-w-lg flex-col items-center py-20 text-center">
        <Card className="w-full p-8 shadow-sm">
          <Badge variant="danger">Access Denied</Badge>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            Administrator access required
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            Your account is signed in, but it does not have administrator
            permissions for Project_R.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <AdminSignOutButton />
            <Link
              href="/"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              Back to Home
            </Link>
          </div>
        </Card>
      </Container>
    );
  }

  return <AdminShell userEmail={auth.user.email}>{children}</AdminShell>;
}
