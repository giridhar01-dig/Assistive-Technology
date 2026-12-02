/**
 * Local, deterministic text processing used by the Learning Assistant
 * in Phase 1. These are real (if simple) algorithms — not fabricated AI.
 *
 * - summarize(): extractive summarization by sentence word-frequency score.
 * - simplify():  replaces complex vocabulary with plainer alternatives and
 *                splits a few common long constructions.
 *
 * Phase 2 replaces these with model-backed endpoints behind the same
 * result shape (AiJobResult with provider: "local-extractive-v1").
 */

const COMPLEX_TO_PLAIN: Record<string, string> = {
  utilize: "use",
  additional: "more",
  approximately: "about",
  commence: "start",
  terminate: "end",
  purchase: "buy",
  obtain: "get",
  require: "need",
  requires: "needs",
  assist: "help",
  assistance: "help",
  facilitate: "help",
  demonstrate: "show",
  subsequently: "then",
  therefore: "so",
  however: "but",
  although: "even though",
  numerous: "many",
  sufficient: "enough",
  capability: "ability",
  capabilities: "abilities",
  implement: "carry out",
  indicate: "show",
  indicates: "shows",
  component: "part",
  components: "parts",
  functionality: "features",
  significant: "big",
  generate: "make",
  "prior to": "before",
  "in order to": "to",
};

const FILLER_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then", "of", "to", "in",
  "on", "at", "for", "with", "as", "by", "from", "is", "are", "was",
  "were", "be", "been", "it", "its", "that", "this", "these", "those",
  "into", "than", "too", "very", "can", "will", "just", "also",
]);

function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  // Split on sentence-ending punctuation followed by space + capital/quote/digit.
  const parts = normalized.match(/[^.!?]+[.!?]+["')\]]*|\S[^.!?]*$/g);
  const sentences = (parts ?? [normalized])
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
  return sentences;
}

function wordCounts(sentences: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const sentence of sentences) {
    for (const raw of sentence.toLowerCase().split(/[^a-z0-9']+/)) {
      const word = raw.replace(/['']+$/, "");
      if (!word || word.length < 3 || FILLER_WORDS.has(word)) continue;
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return counts;
}

export interface SummarizeOptions {
  /** Number of sentences to keep (1–20). Default 3. */
  sentenceCount?: number;
}

export interface SimplifyOptions {
  /** Target: "basic" uses the largest replacement set. Default "standard". */
  level?: "basic" | "standard";
}

export interface TextTransformResult {
  output: string;
  stats: {
    inputSentences: number;
    outputSentences: number;
    inputWords: number;
    outputWords: number;
  };
  provider: "local-extractive-v1";
}

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Extractive summary: keeps the highest-scoring sentences, in order. */
export function summarize(
  text: string,
  options: SummarizeOptions = {}
): TextTransformResult {
  const sentences = splitSentences(text);
  const requested = Math.min(Math.max(options.sentenceCount ?? 3, 1), 20);
  const keep = Math.min(requested, Math.max(sentences.length, 1));

  if (sentences.length <= keep) {
    const output = sentences.join(" ");
    return {
      output,
      stats: {
        inputSentences: sentences.length,
        outputSentences: sentences.length,
        inputWords: countWords(text),
        outputWords: countWords(output),
      },
      provider: "local-extractive-v1",
    };
  }

  const counts = wordCounts(sentences);
  const scored = sentences.map((sentence, index) => {
    const words = sentence.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    const score =
      words.reduce((sum, w) => sum + (counts.get(w) ?? 0), 0) /
      Math.max(words.length, 1);
    return { sentence, index, score };
  });

  const top = [...scored]
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, keep)
    .sort((a, b) => a.index - b.index);

  const output = top.map((t) => t.sentence).join(" ");
  return {
    output,
    stats: {
      inputSentences: sentences.length,
      outputSentences: top.length,
      inputWords: countWords(text),
      outputWords: countWords(output),
    },
    provider: "local-extractive-v1",
  };
}

/** Simplify wording: vocabulary replacement + minor restructuring. */
export function simplify(
  text: string,
  options: SimplifyOptions = {}
): TextTransformResult {
  const sentences = splitSentences(text);
  const level = options.level ?? "standard";

  const replaceLongestFirst = (input: string): string => {
    let output = input;
    const entries = Object.entries(COMPLEX_TO_PLAIN).sort(
      (a, b) => b[0].length - a[0].length
    );
    for (const [complex, plain] of entries) {
      if (level === "basic" || !["component", "components", "functionality"].includes(complex)) {
        const pattern = new RegExp(`\\b${complex}\\b`, "gi");
        output = output.replace(pattern, plain);
      }
    }
    return output;
  };

  const simplifiedSentences = sentences.map((sentence) => {
    let s = replaceLongestFirst(sentence);
    // Break a common long construction: ", which " → ". This ".
    if (level === "basic") {
      s = s.replace(/,\s*which\s+/i, ". This ");
    }
    return s;
  });

  const output = simplifiedSentences.join(" ");
  return {
    output,
    stats: {
      inputSentences: sentences.length,
      outputSentences: simplifiedSentences.length,
      inputWords: countWords(text),
      outputWords: countWords(output),
    },
    provider: "local-extractive-v1",
  };
}
