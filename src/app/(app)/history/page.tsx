import type { Metadata } from "next";
import { HistoryPageView } from "@/components/views/history-view";

export const metadata: Metadata = {
  title: "Activity history",
  description: "A log of everything you have done across the platform.",
};

export const instant = false;

export default function Page() {
  return <HistoryPageView />;
}
