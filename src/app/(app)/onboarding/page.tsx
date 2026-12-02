import type { Metadata } from "next";
import { OnboardingPageView } from "@/components/views/onboarding-view";

export const metadata: Metadata = {
  title: "Accessibility setup",
  description: "Personalise text size, contrast, motion, language and speech.",
};

export const instant = false;

export default function Page() {
  return <OnboardingPageView />;
}
