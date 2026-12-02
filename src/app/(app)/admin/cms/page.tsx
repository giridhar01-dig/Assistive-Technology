import type { Metadata } from "next";
import { AdminCmsView } from "@/components/views/admin-cms-view";

export const metadata: Metadata = {
  title: "Content & Verification CMS",
  description:
    "Authorized editorial management for Assistive Technology Hub, Disability Awareness Centre and Government Resources.",
};

export const instant = false;

export default function AdminCmsPage() {
  return <AdminCmsView />;
}
