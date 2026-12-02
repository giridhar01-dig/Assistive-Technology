"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, TextArea, TextInput } from "@/components/ui/form-controls";
import api, { ApiFailure } from "@/lib/api/client";
import { hasErrors, validateContact, type FieldErrors } from "@/lib/utils/validation";
import { useToast } from "@/contexts/toast-context";

const SUBJECT_OPTIONS = [
  { value: "", label: "Choose a subject…" },
  { value: "general", label: "General question" },
  { value: "accessibility", label: "Accessibility issue" },
  { value: "bug", label: "Bug report" },
  { value: "feedback", label: "Product feedback" },
  { value: "other", label: "Something else" },
];

const INITIAL = { name: "", email: "", subject: "", message: "" };

export function ContactForm() {
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { success, error: showError } = useToast();

  const setField = (field: keyof typeof INITIAL, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear the field's error as soon as the user edits it.
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContact(values);
    setErrors(validation);
    if (hasErrors(validation)) {
      // Move focus to the first invalid field for keyboard users.
      const firstField = Object.keys(validation)[0];
      const el = document.querySelector<HTMLElement>(`[name="${firstField}"]`);
      el?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await api.contact.submit(values);
      setSubmitted(true);
      setValues(INITIAL);
      success("Message sent! We'll get back to you soon.");
    } catch (err) {
      if (err instanceof ApiFailure && err.fields) {
        setErrors(err.fields);
        showError(err.message);
      } else {
        showError("Your message could not be sent. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="rounded-xl border-2 border-success-text bg-success-soft p-6"
        role="status"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <span aria-hidden="true">✓</span> Message sent
        </h2>
        <p className="mt-2 text-sm text-text">
          Thanks for reaching out. During Phase 1 messages are stored locally
          and not actually delivered — the contact API connects in Phase 2.
        </p>
        <button
          type="button"
          className="ui-btn ui-btn-secondary mt-4"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="relative">
          <TextInput
            label="Name"
            name="name"
            required
            autoComplete="name"
            value={values.name}
            error={errors.name}
            onChange={(event) => setField("name", event.target.value)}
          />
        </div>
        <TextInput
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(event) => setField("email", event.target.value)}
        />
      </div>
      <Select
        label="Subject"
        name="subject"
        required
        options={SUBJECT_OPTIONS}
        value={values.subject}
        error={errors.subject}
        onChange={(event) => setField("subject", event.target.value)}
      />
      <TextArea
        label="Message"
        name="message"
        required
        rows={6}
        showCount
        maxLength={2000}
        hint="Tell us what you need — 20 characters minimum."
        value={values.message}
        error={errors.message}
        onChange={(event) => setField("message", event.target.value)}
      />
      <Button type="submit" loading={submitting} iconLeft="send">
        Send message
      </Button>
    </form>
  );
}
