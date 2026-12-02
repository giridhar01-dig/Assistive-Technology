import type { Metadata } from "next";
import { SettingsPageView } from "@/components/views/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Profile, accessibility preferences and account data.",
};

export const instant = false;

export default function Page() {
  return <SettingsPageView />;
}
