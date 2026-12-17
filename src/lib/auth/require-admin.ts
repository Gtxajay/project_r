import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { getSafeAdminRedirect } from "@/lib/auth/safe-redirect";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";

export type AdminAuthResult =
  | { authorized: true; user: User }
  | { authorized: false; user: User };

export type AdminSessionVerification =
  | { status: "unauthenticated" }
  | { status: "forbidden"; user: User }
  | { status: "authorized"; user: User; supabase: SupabaseClient };

export async function verifyAdminUser(): Promise<AdminSessionVerification> {
  const supabase = await createSupabaseAuthServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "unauthenticated" };
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");

  if (adminError || isAdmin !== true) {
    return { status: "forbidden", user };
  }

  return { status: "authorized", user, supabase };
}

export async function requireAdmin(
  nextPath: string = "/admin",
): Promise<AdminAuthResult> {
  const safeNext = getSafeAdminRedirect(nextPath);
  const verification = await verifyAdminUser();

  if (verification.status === "unauthenticated") {
    redirect(`/admin/login?next=${encodeURIComponent(safeNext)}`);
  }

  if (verification.status === "forbidden") {
    return { authorized: false, user: verification.user };
  }

  return { authorized: true, user: verification.user };
}
