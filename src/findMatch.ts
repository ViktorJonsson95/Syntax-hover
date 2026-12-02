// Pure matching logic, with no dependency on VS Code (easy to test on its own).

import { Meaning, SyntaxEntry } from "./entries/types";

export interface SyntaxMatch {
  start: number; // index of the first character of the match on the line
  end: number; // index right after the last character
  meanings: Meaning[];
}

interface Candidate {
  entry: SyntaxEntry;
  start: number;
  end: number;
}

/**
 * Finds which syntax the cursor is on.
 * - The longest match wins (so `?.` beats `?`).
 * - If several matches are equally long, ALL their meanings are shown
 *   (so `!` in a .ts file shows both "Non-null" and "Logical NOT").
 */
export function findMatch(
  lineText: string,
  cursor: number,
  entries: SyntaxEntry[],
): SyntaxMatch | undefined {
  // Skip comment lines. Simple check: we only look at how the line starts.
  const trimmed = lineText.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
    return undefined;
  }

  const candidates: Candidate[] = [];

  for (const entry of entries) {
    const regex = new RegExp(entry.pattern, "g");

    for (const match of lineText.matchAll(regex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;

      const cursorIsInside = cursor >= start && cursor < end;
      if (cursorIsInside) {
        candidates.push({ entry, start, end });
      }
    }
  }

  if (candidates.length === 0) {
    return undefined;
  }

  const longestLength = Math.max(...candidates.map((c) => c.end - c.start));
  const winners = candidates.filter((c) => c.end - c.start === longestLength);

  // Collect meanings from all winners, skipping duplicates.
  const meanings: Meaning[] = [];
  for (const winner of winners) {
    for (const meaning of winner.entry.meanings) {
      if (!meanings.some((m) => m.title === meaning.title)) {
        meanings.push(meaning);
      }
    }
  }

  return {
    start: Math.min(...winners.map((w) => w.start)),
    end: Math.max(...winners.map((w) => w.end)),
    meanings,
  };
}
