"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, TextInput } from "@/components/ui/form-controls";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { ApiFailure } from "@/lib/api/client";
import { DEMO_CREDENTIALS } from "@/lib/utils/constants";
import {
  hasErrors,
  validateLogin,
  type FieldErrors,
} from "@/lib/utils/validation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useAuth();
  const { success, error: showError } = useToast();

  const [values, setValues] = useState({ email: "", password: "", remember: true });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setField = (field: "email" | "password", value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const fillDemo = () => {
    setValues((prev) => ({
      ...prev,
      email: DEMO_CREDENTIALS.email,
      password: DEMO_CREDENTIALS.password,
    }));
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateLogin(values);
    setErrors(validation);
    if (hasErrors(validation)) {
      document.querySelector<HTMLElement>('[name="email"]')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await signIn(values.email, values.password);
      success("Welcome back!");
      const next = searchParams.get("next");
      // Only allow same-site relative redirects (open-redirect guard).
      const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      router.replace(target);
    } catch (err) {
      if (err instanceof ApiFailure) {
        setErrors(err.fields ?? {});
        showError(err.message);
      } else {
        showError("Sign-in failed. Please try again.");
      }
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-label="Log in form">
      <TextInput
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        value={values.email}
        error={errors.email}
        onChange={(event) => setField("email", event.target.value)}
      />

      <div>
        <TextInput
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="current-password"
          value={values.password}
          error={errors.password}
          onChange={(event) => setField("password", event.target.value)}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            className="text-sm font-semibold text-primary-text underline"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide password" : "Show password"}
          </button>
          <Link
            href="/login#reset"
            className="text-sm font-semibold text-primary-text underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <Checkbox
        label="Keep me signed in on this device"
        checked={values.remember}
        onChange={(event) => setValues((prev) => ({ ...prev, remember: event.target.checked }))}
      />

      <Button type="submit" loading={submitting} className="w-full">
        Log in
      </Button>

      <div className="rounded-lg border border-border bg-surface-2 p-4 text-sm">
        <p className="font-semibold">Demo account (Phase 1)</p>
        <p className="mt-1 text-muted">
          {DEMO_CREDENTIALS.email} · {DEMO_CREDENTIALS.password}
        </p>
        <button
          type="button"
          className="ui-btn ui-btn-secondary ui-btn-sm mt-2"
          onClick={fillDemo}
        >
          Fill demo credentials
        </button>
      </div>

      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary-text underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

function PasswordResetPanel() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { requestPasswordReset } = await import("@/lib/api/client").then((m) => ({
        requestPasswordReset: m.default.auth.requestPasswordReset,
      }));
      const result = await requestPasswordReset(email);
      setMessage(result.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="reset"
      aria-labelledby="reset-heading"
      className="mt-8 scroll-mt-24 rounded-xl border border-border bg-surface-2 p-5"
    >
      <h2 id="reset-heading" className="text-base font-bold">
        Reset your password
      </h2>
      {message ? (
        <p role="status" className="mt-2 text-sm text-text">
          {message}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <TextInput
              label="Account email"
              name="reset-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" loading={busy} className="sm:self-end">
            Send reset link
          </Button>
        </form>
      )}
    </section>
  );
}


export function LoginPanel() {
  return (
    <>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-muted">Log in to continue to your assistants.</p>
      </div>
      <div className="ui-card p-6">
        <Suspense fallback={<p className="text-sm text-muted">Loading form…</p>}>
          <LoginForm />
        </Suspense>
      </div>
      <PasswordResetPanel />
    </>
  );
}
