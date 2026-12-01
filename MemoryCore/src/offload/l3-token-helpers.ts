/**
 * Heuristic token estimate (中文/1.7 + 非中文/4) when tiktoken is disabled or fails.
 */

import { countCjkChars } from "../utils/cjk.js";

export function estimateL3MixedTokensHeuristic(text: string): number {
  const cjk = countCjkChars(text);
  const rest = Math.max(0, text.length - cjk);
  return Math.ceil(cjk / 1.7 + rest / 4);
}
