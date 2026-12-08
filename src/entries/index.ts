// Combines all categories into one list.

import { cCategory } from "./c";
import { classesCategory } from "./classes";
import { cppCategory } from "./cpp";
import { csharpCategory } from "./csharp";
import { javaCategory } from "./java";
import { javascriptCategory } from "./javascript";
import { reactCategory } from "./react";
import { Category, SyntaxEntry } from "./types";
import { typescriptCategory } from "./typescript";

// The order here only decides the ORDER meanings are listed in when several
// entries match equally well (e.g. `!` shows "Non-null" before "Logical NOT").
// It never decides WHICH meanings are shown: all equal matches are shown.
export const categories: Category[] = [
  typescriptCategory,
  classesCategory,
  reactCategory,
  javascriptCategory,
  cppCategory,
  cCategory,
  javaCategory,
  csharpCategory,
];

/**
 * Returns the entries that should be used for a file:
 * only enabled categories, and only entries allowed for the file's language.
 */
export function getActiveEntries(enabledCategoryIds: string[], languageId: string): SyntaxEntry[] {
  return categories
    .filter((category) => enabledCategoryIds.includes(category.id))
    .filter((category) => category.languages.includes(languageId))
    .flatMap((category) => category.entries)
    .filter((entry) => !entry.languages || entry.languages.includes(languageId));
}
