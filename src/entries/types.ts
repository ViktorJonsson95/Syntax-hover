// Shared types and constants used by all entry files.

export interface Meaning {
  title: string;
  explanation: string;
  example: string;
  docsUrl: string;
}

export interface SyntaxEntry {
  pattern: RegExp;
  meanings: Meaning[];
  // If set, the entry is only used in these VS Code language ids.
  // If not set, the entry is used in all supported languages.
  languages?: readonly string[];
}

export interface Category {
  // Must match a setting in package.json: "syntaxHover.<id>"
  id: string;
  entries: SyntaxEntry[];
}

// Language groups, used in the `languages` field above.
export const TS_LANGUAGES = ["typescript", "typescriptreact"] as const;
export const JSX_LANGUAGES = ["javascriptreact", "typescriptreact"] as const;

// Base URLs for docs links.
export const MDN = "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference";
export const TS_DOCS = "https://www.typescriptlang.org/docs/handbook";
export const REACT_DOCS = "https://react.dev";
