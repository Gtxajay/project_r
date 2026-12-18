"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button, FieldError, Input, Label } from "@/components/ui";
import { createSupabaseAuthBrowserClient } from "@/lib/supabase/auth-browser";

interface AdminLoginFormProps {
  redirectTo: string;
}

const GENERIC_ERROR_MESSAGE = "Invalid email or password";

export function AdminLoginForm({ redirectTo }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pendingRef.current || isSubmitting) {
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length === 0) {
      setErrorMessage(GENERIC_ERROR_MESSAGE);
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const supabase = createSupabaseAuthBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(GENERIC_ERROR_MESSAGE);
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setErrorMessage(GENERIC_ERROR_MESSAGE);
    } finally {
      pendingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      <FieldError id="admin-login-error">{errorMessage}</FieldError>

      <div>
        <Label htmlFor="admin-email">Email</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          hasError={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "admin-login-error" : undefined}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@college.edu"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="admin-password" className="mb-0">
            Password
          </Label>
          <Link
            href="/admin/forgot-password"
            className="rounded-sm text-xs font-medium text-primary transition hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          hasError={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "admin-login-error" : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="md"
        loading={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
