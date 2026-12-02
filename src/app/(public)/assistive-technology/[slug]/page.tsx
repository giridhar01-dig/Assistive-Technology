import { Suspense } from "react";
import type { Metadata } from "next";
import { TechnologyDetailView } from "@/components/knowledge/technology-detail-view";
import { LoadingState } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Assistive Technology Guide",
  description:
    "Detailed, fact-checked educational guide covering how an assistive technology works, benefits, limitations and access considerations.",
};

async function TechnologySlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TechnologyDetailView slug={slug} />;
}

export default function AssistiveTechnologyDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <LoadingState label="Loading assistive technology guide…" />
        </div>
      }
    >
      <TechnologySlugContent params={props.params} />
    </Suspense>
  );
}
