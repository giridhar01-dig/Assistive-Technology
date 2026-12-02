import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { Button } from "@/components/ui/button";
import { Checkbox, TextInput } from "@/components/ui/form-controls";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ToastProvider, useToast } from "@/contexts/toast-context";
import { AccessibilityProvider } from "@/contexts/accessibility-context";
import { AuthProvider } from "@/contexts/auth-context";

function wrap(ui: React.ReactNode) {
  return (
    <AccessibilityProvider>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </AccessibilityProvider>
  );
}

async function expectNoViolations(container: HTMLElement) {
  const results = await axe(container);
  expect(results.violations).toEqual([]);
}

describe("Button", () => {
  it("renders and fires onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press me</Button>);
    const button = screen.getByRole("button", { name: /press me/i });
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled while loading and exposes aria-busy", () => {
    render(
      <Button loading aria-label="Saving">
        Save
      </Button>
    );
    const button = screen.getByRole("button", { name: /saving/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="ghost" disabled>
          Ghost
        </Button>
      </div>
    );
    await expectNoViolations(container);
  });
});

describe("TextInput", () => {
  it("links label, hint and error with aria-describedby", () => {
    render(
      <TextInput
        label="Email"
        hint="We never share it."
        error="Enter a valid email."
        value=""
        onChange={() => {}}
      />
    );
    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy).toBeTruthy();
    expect(screen.getByRole("alert")).toHaveTextContent(/valid email/i);
    expect(document.getElementById(describedBy.split(" ")[0])).toHaveTextContent(/never share/i);
  });

  it("has no axe violations (valid state)", async () => {
    const { container } = render(
      <TextInput label="Full name" value="" onChange={() => {}} />
    );
    await expectNoViolations(container);
  });
});

describe("Checkbox", () => {
  it("toggles and reports state", async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Enable captions" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText(/enable captions/i));
    expect(onChange).toHaveBeenCalled();
  });

  it("associates error text with the input", () => {
    render(<Checkbox label="Terms" checked={false} onChange={() => {}} error="Required." />);
    const input = screen.getByLabelText(/terms/i);
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)).toHaveTextContent("Required.");
  });
});

describe("Modal", () => {
  it("renders with dialog semantics when open", () => {
    render(
      wrap(
        <Modal open onClose={() => {}} title="Test dialog">
          <p>Body content</p>
        </Modal>
      )
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Test dialog");
  });

  it("closes on Escape", async () => {
    const onClose = vi.fn();
    render(
      wrap(
        <Modal open onClose={onClose} title="Escapable">
          <p>Body</p>
        </Modal>
      )
    );
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  it("moves focus into the dialog on open", async () => {
    render(
      wrap(
        <Modal open onClose={() => {}} title="Focus test">
          <button type="button">Inner button</button>
        </Modal>
      )
    );
    await waitFor(() => {
      expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
    });
  });

  it("has no axe violations", async () => {
    const { container } = render(
      wrap(
        <Modal
          open
          onClose={() => {}}
          title="Accessible dialog"
          description="A description."
          footer={<Button>Confirm</Button>}
        >
          <TextInput label="Field" value="" onChange={() => {}} />
        </Modal>
      )
    );
    await expectNoViolations(container);
  });
});

describe("ConfirmDialog", () => {
  it("calls onConfirm when confirmed", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();
    render(
      wrap(
        <ConfirmDialog
          open
          title="Delete item?"
          message="This cannot be undone."
          confirmLabel="Delete"
          destructive
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      )
    );
    await userEvent.click(screen.getByRole("button", { name: /delete/i }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());
  });

  it("calls onCancel on the cancel button", async () => {
    const onCancel = vi.fn();
    render(
      wrap(
        <ConfirmDialog
          open
          title="Sure?"
          message="..."
          onConfirm={() => {}}
          onCancel={onCancel}
        />
      )
    );
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalled();
  });
});

describe("Status components", () => {
  it("EmptyState shows title and action", () => {
    render(
      <EmptyState
        title="Nothing here"
        description="Add something."
        action={<Button>Add</Button>}
      />
    );
    expect(screen.getByRole("heading", { name: /nothing here/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
  });

  it("ErrorState announces itself and retries", async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Boom happened" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/boom happened/i);
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("PageHeader renders an h1 exactly once", () => {
    render(<PageHeader title="Dashboard" description="Overview" />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});

describe("Toast system", () => {
  it("announces success messages in a live region", async () => {
    function Trigger() {
      const { success } = useToast();
      return <button onClick={() => success("Saved successfully")}>Save</button>;
    }

    render(wrap(<Trigger />));
    await userEvent.click(screen.getByRole("button", { name: /save/i }));
    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent(/saved successfully/i);
  });

  it("announces error messages with role=alert", async () => {
    function Trigger() {
      const { error } = useToast();
      return <button onClick={() => error("Something failed")}>Fail</button>;
    }

    render(wrap(<Trigger />));
    await userEvent.click(screen.getByRole("button", { name: /fail/i }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/something failed/i);
  });
});
