import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { ContactForm } from "@/components/forms/contact-form";
import { AccessibilityProvider } from "@/contexts/accessibility-context";
import { AuthProvider } from "@/contexts/auth-context";
import { ToastProvider } from "@/contexts/toast-context";

// Next.js navigation is not available in unit tests.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

function wrap(ui: React.ReactNode) {
  return (
    <AccessibilityProvider>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </AccessibilityProvider>
  );
}

describe("ContactForm", () => {
  it("shows accessible validation errors on empty submit", async () => {
    render(wrap(<ContactForm />));

    await userEvent.click(screen.getByRole("button", { name: /send message/i }));

    // Errors must be announced (role=alert) and linked to fields.
    const alerts = await screen.findAllByRole("alert");
    expect(alerts.length).toBeGreaterThanOrEqual(3);
    expect(screen.getByLabelText(/^name/i)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(/^email/i)).toHaveAttribute("aria-invalid", "true");
  });

  it("clears a field error as soon as the user types", async () => {
    render(wrap(<ContactForm />));

    await userEvent.click(screen.getByRole("button", { name: /send message/i }));
    await screen.findAllByRole("alert");

    const nameInput = screen.getByLabelText(/^name/i);
    await userEvent.type(nameInput, "Sam");
    await waitFor(() =>
      expect(nameInput).not.toHaveAttribute("aria-invalid", "true")
    );
  });

  it("rejects short messages", async () => {
    render(wrap(<ContactForm />));

    await userEvent.type(screen.getByLabelText(/^name/i), "Sam");
    await userEvent.type(screen.getByLabelText(/^email/i), "sam@example.com");
    await userEvent.selectOptions(screen.getByLabelText(/^subject/i), "general");
    await userEvent.type(screen.getByLabelText(/^message/i), "Too short.");
    await userEvent.click(screen.getByRole("button", { name: /send message/i }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts.some((a) => /20 characters/i.test(a.textContent ?? ""))).toBe(true);
  });

  it("has no axe violations before and after errors", async () => {
    const { container } = render(wrap(<ContactForm />));
    expect((await axe(container)).violations).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: /send message/i }));
    await screen.findAllByRole("alert");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("submits successfully with valid data", async () => {
    render(wrap(<ContactForm />));

    await userEvent.type(screen.getByLabelText(/^name/i), "Sam Rivera");
    await userEvent.type(screen.getByLabelText(/^email/i), "sam@example.com");
    await userEvent.selectOptions(screen.getByLabelText(/^subject/i), "accessibility");
    await userEvent.type(
      screen.getByLabelText(/^message/i),
      "This is a long enough message to satisfy the twenty character minimum rule."
    );
    await userEvent.click(screen.getByRole("button", { name: /send message/i }));

    // Success state replaces the form.
    await waitFor(
      () => {
        expect(screen.getByRole("heading", { name: /message sent/i })).toBeInTheDocument();
      },
      { timeout: 4000 }
    );
  }, 6000);
});
