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
  // Must be a subset of the category's languages.
  // If not set, the entry is used in all of the category's languages.
  languages?: readonly string[];
}

export interface Category {
  // Must match a setting in package.json: "syntaxHover.<id>"
  id: string;
  // VS Code language ids the category's entries are used in.
  // Every id must be listed in src/languages.ts.
  languages: readonly string[];
  entries: SyntaxEntry[];
}

// Language groups, used in the `languages` fields above.
export const JS_LANGUAGES = ["javascript", "javascriptreact", "typescript", "typescriptreact"] as const;
export const TS_LANGUAGES = ["typescript", "typescriptreact"] as const;
export const JSX_LANGUAGES = ["javascriptreact", "typescriptreact"] as const;
export const C_LANGUAGES = ["c", "cpp"] as const; // C syntax is valid C++ too
export const CPP_LANGUAGES = ["cpp"] as const;
export const JAVA_LANGUAGES = ["java"] as const;
export const CSHARP_LANGUAGES = ["csharp"] as const;

// Base URLs for docs links.
export const MDN = "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference";
export const TS_DOCS = "https://www.typescriptlang.org/docs/handbook";
export const REACT_DOCS = "https://react.dev";
export const CPPREF_C = "https://en.cppreference.com/w/c";
export const CPPREF_CPP = "https://en.cppreference.com/w/cpp";
export const JAVA_TUTORIAL = "https://docs.oracle.com/javase/tutorial";
export const JAVA_LANGUAGE = "https://docs.oracle.com/en/java/javase/21/language";
export const CSHARP_DOCS = "https://learn.microsoft.com/en-us/dotnet/csharp";
