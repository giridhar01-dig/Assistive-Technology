import { Suspense } from "react";
import type { Metadata } from "next";
import { ArticleDetailView } from "@/components/knowledge/article-detail-view";
import { LoadingState } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Educational Guide",
  description:
    "Fact-checked educational article from AccessBridge AI with verified primary sources.",
};

async function ArticleSlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ArticleDetailView slug={slug} />;
}

export default function DisabilityAwarenessArticlePage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <LoadingState label="Loading educational article…" />
        </div>
      }
    >
      <ArticleSlugContent params={props.params} />
    </Suspense>
  );
}
