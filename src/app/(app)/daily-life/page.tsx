import type { Metadata } from "next";
import { DailyLifePageView } from "@/components/views/daily-life-view";

export const metadata: Metadata = {
  title: "Daily-Life Assistant",
  description: "Reminders, schedules and task management.",
};

export const instant = false;

export default function Page() {
  return <DailyLifePageView />;
}
