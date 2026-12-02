"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, TextInput } from "@/components/ui/form-controls";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import { ApiFailure } from "@/lib/api/client";
import { DEMO_CREDENTIALS } from "@/lib/utils/constants";
import {
  hasErrors,
  validateRegister,
  type FieldErrors,
} from "@/lib/utils/validation";

export function RegisterPanel() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { success, error: showError } = useToast();

  const [values, setValues] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setField = <K extends keyof typeof values>(field: K, value: (typeof values)[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateRegister(values);
    setErrors(validation);
    if (hasErrors(validation)) {
      const firstField = Object.keys(validation)[0];
      document.querySelector<HTMLElement>(`[name="${firstField}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await signUp(values.displayName, values.email, values.password);
      success("Account created! Let's set up your accessibility preferences.");
      router.replace("/onboarding");
    } catch (err) {
      if (err instanceof ApiFailure) {
        setErrors(err.fields ?? {});
        showError(err.message);
      } else {
        showError("Registration failed. Please try again.");
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Create your account</h1>
        <p className="mt-2 text-muted">
          Free during Phase 1 — no credit card required.
        </p>
      </div>

      <div className="ui-card p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-label="Registration form">
          <TextInput
            label="Display name"
            name="displayName"
            required
            autoComplete="name"
            value={values.displayName}
            error={errors.displayName}
            onChange={(event) => setField("displayName", event.target.value)}
          />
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
              autoComplete="new-password"
              hint="At least 8 characters, including a letter and a number."
              value={values.password}
              error={errors.password}
              onChange={(event) => setField("password", event.target.value)}
            />
            <button
              type="button"
              className="mt-2 text-sm font-semibold text-primary-text underline"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
            >
              {showPassword ? "Hide password" : "Show password"}
            </button>
          </div>

          <TextInput
            label="Confirm password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={values.confirmPassword}
            error={errors.confirmPassword}
            onChange={(event) => setField("confirmPassword", event.target.value)}
          />

          <Checkbox
            name="agreeTerms"
            label={
              <>
                I agree to the{" "}
                <Link href="/about" className="font-semibold text-primary-text underline">
                  terms and privacy policy
                </Link>
              </>
            }
            checked={values.agreeTerms}
            error={errors.agreeTerms}
            onChange={(event) => setField("agreeTerms", event.target.checked)}
          />

          <Button type="submit" loading={submitting} className="w-full">
            Create account
          </Button>

          <p className="text-center text-sm text-muted">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-primary-text underline">
              Log in
            </Link>
          </p>
        </form>

        <div className="mt-5 rounded-lg border border-border bg-surface-2 p-4 text-sm">
          <p className="font-semibold">Prefer to explore first?</p>
          <p className="mt-1 text-muted">
            Use the demo account: {DEMO_CREDENTIALS.email} ·{" "}
            {DEMO_CREDENTIALS.password}
          </p>
          <Link href="/login" className="ui-btn ui-btn-secondary ui-btn-sm mt-2">
            Go to login
          </Link>
        </div>
      </div>
    </div>
  );
}
