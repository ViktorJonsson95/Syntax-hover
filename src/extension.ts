import * as vscode from "vscode";
import { categories, getActiveEntries } from "./entries";
import { Meaning } from "./entries/types";
import { findMatch } from "./findMatch";
import { getLanguage, languages } from "./languages";

// Called by VS Code when one of the languages in src/languages.ts is opened.
export function activate(context: vscode.ExtensionContext): void {
  const hoverProvider: vscode.HoverProvider = {
    provideHover(document, position) {
      const language = getLanguage(document.languageId);
      if (!language) {
        return undefined;
      }

      const entries = getActiveEntries(getEnabledCategoryIds(), language.id);
      const lineText = document.lineAt(position.line).text;
      const match = findMatch(lineText, position.character, entries, language.commentLine);

      if (!match) {
        return undefined; // nothing to show, VS Code's normal hover still works
      }

      // The range makes VS Code highlight the whole symbol, e.g. all of `?.`
      const range = new vscode.Range(position.line, match.start, position.line, match.end);
      return new vscode.Hover(buildHoverContent(match.meanings, language.codeBlock), range);
    },
  };

  context.subscriptions.push(
    vscode.languages.registerHoverProvider(
      languages.map((language) => language.id),
      hoverProvider,
    ),
  );
}

// Reads the settings on every hover, so changes apply immediately.
function getEnabledCategoryIds(): string[] {
  const config = vscode.workspace.getConfiguration("syntaxHover");
  return categories
    .map((category) => category.id)
    .filter((id) => config.get<boolean>(id, true));
}

function buildHoverContent(meanings: Meaning[], codeBlockLanguage: string): vscode.MarkdownString {
  const markdown = new vscode.MarkdownString();

  if (meanings.length > 1) {
    markdown.appendMarkdown(`_This syntax can mean ${meanings.length} different things:_\n\n`);
  }

  meanings.forEach((meaning, index) => {
    if (index > 0) {
      markdown.appendMarkdown("\n\n---\n\n");
    }
    markdown.appendMarkdown(`**${meaning.title}**\n\n`);
    markdown.appendMarkdown(`${meaning.explanation}\n\n`);
    markdown.appendCodeblock(meaning.example, codeBlockLanguage);
    markdown.appendMarkdown(`\n[Read the docs](${meaning.docsUrl})`);
  });

  return markdown;
}

export function deactivate(): void {}
