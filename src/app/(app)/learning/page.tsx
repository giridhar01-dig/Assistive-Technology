import type { Metadata } from "next";
import { LearningPageView } from "@/components/views/learning-view";

export const metadata: Metadata = {
  title: "Learning Assistant",
  description: "Text simplification and summarization.",
};

export const instant = false;

export default function Page() {
  return <LearningPageView />;
}
