import type { Metadata } from "next";
import { HearingPageView } from "@/components/views/hearing-view";

export const metadata: Metadata = {
  title: "Hearing Assistant",
  description: "Audio transcription and captions.",
};

export const instant = false;

export default function Page() {
  return <HearingPageView />;
}
