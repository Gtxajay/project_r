import type { Metadata } from "next";
import Link from "next/link";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";
import { Badge, Card, Container } from "@/components/ui";
import { getSafeAdminRedirect } from "@/lib/auth/safe-redirect";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const safePath = getSafeAdminRedirect(resolvedSearchParams.next);

  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-md">
        <Card className="p-7 shadow-sm sm:p-8">
          <Badge variant="accent">Admin Access</Badge>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
            Sign in to Project_R
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted">
            Use your administrator email and password to continue.
          </p>

          <AdminLoginForm redirectTo={safePath} />

          <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
            <Link
              href="/"
              className="rounded-sm font-medium text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              ← Back to Home
            </Link>
          </div>
        </Card>
      </Container>
    </section>
  );
}
