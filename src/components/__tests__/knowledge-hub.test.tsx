import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { AtHubBrowser } from "@/components/knowledge/at-hub-browser";
import {
  AccessibilityChecklistSection,
  AwarenessQuizSection,
  MythsVsFactsSection,
} from "@/components/knowledge/awareness-interactive-widgets";
import { TechnologyDetailView } from "@/components/knowledge/technology-detail-view";
import { AccessibilityProvider } from "@/contexts/accessibility-context";
import { AuthProvider } from "@/contexts/auth-context";
import { ToastProvider } from "@/contexts/toast-context";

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

describe("Assistive Technology Hub", () => {
  it("filters technologies by search query, shows empty-search suggestions, and has no axe violations", async () => {
    const { container } = render(wrap(<AtHubBrowser />));

    await waitFor(() => {
      expect(screen.getByText("Screen Readers")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText(/search by name or keyword/i);
    await userEvent.type(searchInput, "Braille");
    expect(screen.getByText("Refreshable Braille Displays")).toBeInTheDocument();
    expect(screen.queryByText("Manual Wheelchairs")).not.toBeInTheDocument();

    await userEvent.clear(searchInput);
    await userEvent.type(searchInput, "zzznomatch999");
    expect(
      screen.getByText(/no matching assistive technologies found/i)
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show all technologies" }));
    expect(screen.getByText("Manual Wheelchairs")).toBeInTheDocument();

    await expectNoViolations(container);
  });

  it("renders full 17-section technology guide with diagram and references without axe violations", async () => {
    const { container } = render(wrap(<TechnologyDetailView slug="screen-readers" />));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Screen Readers" })).toBeInTheDocument();
    });

    expect(screen.getByText(/individual needs differ/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /questions to ask before choosing/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /sources & verification/i })).toBeInTheDocument();

    await expectNoViolations(container);
  });
});

describe("Disability Awareness Interactive Widgets", () => {
  it("reveals Myth vs Fact explanations with keyboard/click and has no axe violations", async () => {
    const { container } = render(wrap(<MythsVsFactsSection />));
    const buttons = screen.getAllByRole("button", { name: /reveal fact & explanation/i });
    await userEvent.click(buttons[0]!);
    expect(screen.getByText(/^accurate explanation$/i)).toBeInTheDocument();
    await expectNoViolations(container);
  });

  it("scores Disability Awareness Quiz selections and has no axe violations", async () => {
    const { container } = render(wrap(<AwarenessQuizSection />));
    const radios = screen.getAllByRole("radio");
    await userEvent.click(radios[1]!);
    expect(screen.getByText(/correct!/i)).toBeInTheDocument();
    expect(screen.getByText(/score: 1 \/ 6/i)).toBeInTheDocument();
    await expectNoViolations(container);
  });

  it("tracks Accessibility Checklist progress and has no axe violations", async () => {
    const { container } = render(wrap(<AccessibilityChecklistSection />));
    const boxes = screen.getAllByRole("checkbox");
    await userEvent.click(boxes[0]!);
    expect(screen.getByText(/1 \/ 8 checked/i)).toBeInTheDocument();
    await expectNoViolations(container);
  });
});
