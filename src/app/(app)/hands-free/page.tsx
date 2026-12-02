import type { Metadata } from "next";
import { HandsFreePageView } from "@/components/views/hands-free-view";

export const metadata: Metadata = {
  title: "Hands-Free Assistant",
  description: "Voice commands and keyboard navigation.",
};

export const instant = false;

export default function Page() {
  return <HandsFreePageView />;
}
