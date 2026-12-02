import { describe, expect, it } from "vitest";
import { simplify, summarize } from "@/lib/ai/local-text";

const LONG_TEXT = `
Artificial intelligence has transformed the way organisations handle large
volumes of information on a daily basis. Companies utilise sophisticated
algorithms in order to process documents, images and audio recordings with
remarkable speed and accuracy. However, the additional complexity introduced
by these systems can create significant barriers for people who require
assistive technology. Approximately forty percent of users abandon tools that
fail to accommodate their individual requirements, which demonstrates the
importance of accessible design. Therefore, developers must facilitate
inclusive experiences from the very beginning rather than treating
accessibility as an afterthought component of the product lifecycle.
`.trim();

describe("summarize (extractive)", () => {
  it("returns fewer sentences than the input", () => {
    const result = summarize(LONG_TEXT, { sentenceCount: 2 });
    expect(result.stats.outputSentences).toBeLessThan(result.stats.inputSentences);
    expect(result.provider).toBe("local-extractive-v1");
  });

  it("keeps the requested sentence count when possible", () => {
    const result = summarize(LONG_TEXT, { sentenceCount: 3 });
    expect(result.stats.outputSentences).toBe(3);
  });

  it("never returns an empty summary for non-empty input", () => {
    const result = summarize(LONG_TEXT, { sentenceCount: 1 });
    expect(result.output.trim().length).toBeGreaterThan(0);
  });

  it("handles short input without crashing", () => {
    const result = summarize("One short sentence.", { sentenceCount: 5 });
    expect(result.output).toContain("One short sentence.");
    expect(result.stats.outputSentences).toBe(1);
  });

  it("is deterministic — same input gives same output", () => {
    const a = summarize(LONG_TEXT, { sentenceCount: 3 });
    const b = summarize(LONG_TEXT, { sentenceCount: 3 });
    expect(a.output).toBe(b.output);
  });
});

describe("simplify", () => {
  it("replaces complex vocabulary with plainer words", () => {
    const result = simplify(
      "We will utilize the additional resources to facilitate the process.",
      { level: "standard" }
    );
    expect(result.output.toLowerCase()).toContain("use");
    expect(result.output.toLowerCase()).not.toContain("utilize");
  });

  it("applies more aggressive rewrites at basic level", () => {
    const text = "The component functionality demonstrates significant capability.";
    const basic = simplify(text, { level: "basic" });
    const standard = simplify(text, { level: "standard" });
    expect(basic.output).not.toContain("functionality");
    expect(standard.output.length).toBeGreaterThan(0);
    expect(basic.output.length).toBeGreaterThan(0);
  });

  it("reports input/output statistics", () => {
    const result = simplify(LONG_TEXT);
    expect(result.stats.inputWords).toBeGreaterThan(result.stats.outputWords - 1);
    expect(result.stats.inputSentences).toBeGreaterThan(0);
  });

  it("handles empty input gracefully", () => {
    const result = simplify("");
    expect(result.output).toBe("");
    expect(result.stats.inputSentences).toBe(0);
  });
});
