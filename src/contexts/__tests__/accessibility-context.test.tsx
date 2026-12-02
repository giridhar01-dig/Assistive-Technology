import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccessibilityProvider, useAccessibility } from "@/contexts/accessibility-context";

function Probe() {
  const { prefs, theme, setTheme, updatePrefs, resolvedTheme } = useAccessibility();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <span data-testid="scale">{prefs.textScale}</span>
      <span data-testid="contrast">{prefs.contrastMode}</span>
      <button type="button" onClick={() => setTheme("dark")}>
        Dark
      </button>
      <button type="button" onClick={() => updatePrefs({ textScale: 1.25, contrastMode: "high" })}>
        Boost
      </button>
    </div>
  );
}

describe("AccessibilityProvider", () => {
  it("applies preferences to the document root", async () => {
    render(
      <AccessibilityProvider>
        <Probe />
      </AccessibilityProvider>
    );

    await userEvent.click(screen.getByRole("button", { name: "Boost" }));

    expect(screen.getByTestId("scale")).toHaveTextContent("1.25");
    expect(screen.getByTestId("contrast")).toHaveTextContent("high");
    expect(document.documentElement.getAttribute("data-contrast")).toBe("high");
    expect(document.documentElement.style.getPropertyValue("--text-scale")).toBe("1.25");
  });

  it("switches the resolved theme", async () => {
    render(
      <AccessibilityProvider>
        <Probe />
      </AccessibilityProvider>
    );

    await userEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("persists preferences to localStorage", async () => {
    render(
      <AccessibilityProvider>
        <Probe />
      </AccessibilityProvider>
    );

    await userEvent.click(screen.getByRole("button", { name: "Boost" }));

    const stored = JSON.parse(window.localStorage.getItem("accessbridge:prefs:v1") ?? "{}");
    expect(stored.textScale).toBe(1.25);
    expect(stored.contrastMode).toBe("high");
  });

  it("clamps out-of-range values", () => {
    window.localStorage.setItem(
      "accessbridge:prefs:v1",
      JSON.stringify({ textScale: 99, contrastMode: "bogus", speechRate: -10 })
    );

    render(
      <AccessibilityProvider>
        <Probe />
      </AccessibilityProvider>
    );

    expect(screen.getByTestId("scale")).toHaveTextContent("1.5");
    expect(screen.getByTestId("contrast")).toHaveTextContent("normal");
  });

  it("throws when the hook is used outside its provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/AccessibilityProvider/);
    spy.mockRestore();
  });
});
