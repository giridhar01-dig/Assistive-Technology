import type { Metadata } from "next";
import { CommunicationPageView } from "@/components/views/communication-view";

export const metadata: Metadata = {
  title: "Communication Assistant",
  description: "Picture boards, sentence building and saved phrases.",
};

export const instant = false;

export default function Page() {
  return <CommunicationPageView />;
}
