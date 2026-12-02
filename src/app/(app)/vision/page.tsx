import type { Metadata } from "next";
import { VisionPageView } from "@/components/views/vision-view";

export const metadata: Metadata = {
  title: "Vision Assistant",
  description: "Image descriptions, OCR and document reading.",
};

export const instant = false;

export default function Page() {
  return <VisionPageView />;
}
