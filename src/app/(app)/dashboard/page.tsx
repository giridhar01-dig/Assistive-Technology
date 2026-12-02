import type { Metadata } from "next";
import { DashboardPageView } from "@/components/views/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your assistants, reminders and recent activity at a glance.",
};

export const instant = false;

export default function Page() {
  return <DashboardPageView />;
}
