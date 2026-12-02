import type { Metadata } from "next";
import { LoginPanel } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your AccessBridge AI account.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <LoginPanel />
    </div>
  );
}
