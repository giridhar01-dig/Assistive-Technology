import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the AccessBridge AI team.",
};

const CHANNELS = [
  {
    icon: "mail",
    title: "Email",
    body: "support@accessbridge.example",
    note: "Replies within 2 business days",
  },
  {
    icon: "accessibility",
    title: "Accessibility desk",
    body: "accessibility@accessbridge.example",
    note: "Barrier reports are prioritised",
  },
  {
    icon: "message",
    title: "Product feedback",
    body: "Use the form on this page",
    note: "Every message is read by a human",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Contact us
        </h1>
        <p className="mt-4 text-lg text-muted">
          Questions, bug reports and accessibility barriers — we want to hear
          from you.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          {CHANNELS.map((channel) => (
            <div key={channel.title} className="ui-card flex gap-4 p-5">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text"
              >
                <Icon name={channel.icon} size={20} />
              </span>
              <div>
                <h2 className="font-bold">{channel.title}</h2>
                <p className="mt-0.5 text-sm text-text">{channel.body}</p>
                <p className="mt-0.5 text-xs text-muted">{channel.note}</p>
              </div>
            </div>
          ))}
          <div className="rounded-xl border border-border bg-surface-2 p-5 text-sm text-muted">
            <p>
              <strong className="text-text">Phase 1 note:</strong> the form
              validates fully and stores messages locally; delivery connects
              with the backend in Phase 2.
            </p>
          </div>
        </div>

        <div className="ui-card p-6">
          <h2 className="text-xl font-bold">Send a message</h2>
          <div className="mt-5">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
