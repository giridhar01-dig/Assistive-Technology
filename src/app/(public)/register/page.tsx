import type { Metadata } from "next";
import { RegisterPanel } from "@/components/forms/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free AccessBridge AI account.",
};

export default function RegisterPage() {
  return <RegisterPanel />;
}
