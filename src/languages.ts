// Every language the extension supports, and the few things that differ
// between them. No dependency on VS Code (easy to test on its own).
//
// To add a language: add it here, add `onLanguage:<id>` to "activationEvents"
// in package.json (a test checks they match), then add a category for it.

export interface LanguageInfo {
  // VS Code language id. VS Code picks it from the file extension (.c → "c")
  // or from the user's choice in the status bar.
  id: string;
  // A line matching this is a comment line and never shows a hover.
  commentLine: RegExp;
  // Language used to colour the examples in the hover.
  codeBlock: string;
}

// `//`, `/*`, or a `*` that continues a block comment (`* text`, `*/`).
// A `*` directly followed by a name (`*ptr = 5;` in C) is code, not a comment.
export const C_STYLE_COMMENT = /^\s*(?:\/\/|\/\*|\*(?:\s|\/|$))/;

export const languages: LanguageInfo[] = [
  // JS examples are coloured as TypeScript, since many of them contain types.
  { id: "javascript", commentLine: C_STYLE_COMMENT, codeBlock: "typescript" },
  { id: "javascriptreact", commentLine: C_STYLE_COMMENT, codeBlock: "typescript" },
  { id: "typescript", commentLine: C_STYLE_COMMENT, codeBlock: "typescript" },
  { id: "typescriptreact", commentLine: C_STYLE_COMMENT, codeBlock: "typescript" },
  { id: "c", commentLine: C_STYLE_COMMENT, codeBlock: "c" },
  { id: "cpp", commentLine: C_STYLE_COMMENT, codeBlock: "cpp" },
  { id: "java", commentLine: C_STYLE_COMMENT, codeBlock: "java" },
  { id: "csharp", commentLine: C_STYLE_COMMENT, codeBlock: "csharp" },
];

export function getLanguage(languageId: string): LanguageInfo | undefined {
  return languages.find((language) => language.id === languageId);
}
