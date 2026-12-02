import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ResourcesView } from "@/components/knowledge/resources-view";

export const metadata: Metadata = {
  title: "Government Support & Resources",
  description:
    "Verified India and international disability & assistive technology resources: RPwD Act 2016, DEPwD, ADIP/ARJUN, UDID, ALIMCO, Sugamya Bharat, ISLRTC, WHO and WCAG 2.2.",
};

export default function ResourcesPage() {
  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-primary-soft to-bg">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-primary-text">
              <Icon name="shield" size={16} />
              Assistive Technology: Access and Support in India &amp; Global Standards
            </p>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Government Support &amp; Verified Resources
            </h1>
            <p className="mt-4 text-lg text-muted">
              Official portals, assistive-device subsidy schemes, disability rights legislation,
              National Institutes and international accessibility standards—each accompanied by a
              verification date and primary links.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/assistive-technology" className="ui-btn ui-btn-secondary">
                Assistive Tech Hub
              </Link>
              <Link href="/disability-awareness" className="ui-btn ui-btn-secondary">
                Disability Awareness Centre
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ResourcesView />
      </div>
    </>
  );
}
