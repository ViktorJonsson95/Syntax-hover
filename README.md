# Syntax Hover

A VS Code extension that explains JavaScript, TypeScript, NestJS, React, C, C++, Java and C# **syntax** when you hover over it.

VS Code's built-in hover explains *names*, such as functions, variables and types. It shows nothing for syntax like `...`, `?.`, `??`, `<T>`, `!`, `->` or `::`. This extension fills that gap. Hover a symbol and you get a short explanation, a small example and a link to the docs.

If a symbol can mean several things (like `...`, which is either spread or rest), all meanings are shown.

[![Hovering `=>` in a TypeScript file shows what an arrow function is, an example and a link to the docs](docs/portfolio-preview.webp)](images/hover-example.png)

## Install

The extension is not on the VS Code Marketplace yet, so you build an install file (`.vsix`) yourself and install that.

### 1. What you need

- [VS Code](https://code.visualstudio.com/) 1.90 or newer
- [Node.js](https://nodejs.org/) 20 or newer (check with `node --version`)
- [Git](https://git-scm.com/)

### 2. Get the code

```bash
git clone https://github.com/ViktorJonsson95/Syntax-hover.git
cd Syntax-hover
```

### 3. Build the install file

```bash
npm install
npm run package
```

`npm install` downloads the build tools (only needed the first time). `npm run package` compiles the code and creates `syntax-hover-<version>.vsix` in the project folder. The extension has no runtime dependencies, so the `.vsix` is small and contains only the compiled code.

### 4. Install it in VS Code

Either in VS Code:

1. Open the Extensions view (`Ctrl+Shift+X` on Windows/Linux, `Cmd+Shift+X` on Mac).
2. Click **"…"** (Views and More Actions) at the top of the view.
3. Choose **Install from VSIX…** and pick the `.vsix` file.

Or from a terminal in the project folder (replace the version number with the one in the file name):

```bash
code --install-extension syntax-hover-0.0.2.vsix
```

### 5. Check that it works

Open a `.ts`, `.js`, `.c`, `.cpp`, `.java` or `.cs` file and hover a symbol such as `?.`, `=>`, `->` or `#include`. The files in `playground/` have examples for every language. If nothing shows, run **Developer: Reload Window** from the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).

### Update

Get the latest code and build again. Installing a newer `.vsix` replaces the old version.

```bash
git pull
npm install
npm run package
```

Then install the new `.vsix` as in step 4 and reload the window.

### Uninstall

Find **Syntax Hover** in the Extensions view and click **Uninstall**, or run:

```bash
code --uninstall-extension local.syntax-hover
```

### Try it without installing

To test changes while developing, open the project folder in VS Code and press `F5` (`Fn+F5` on many laptops), or use **Run → Start Debugging**. A new window, **[Extension Development Host]**, opens with the extension loaded from the source. Other extensions are turned off in that window, so they don't get in the way.

## Settings

Open Settings (`Ctrl+,` on Windows/Linux, `Cmd+,` on Mac) and search for **Syntax Hover**. Each category can be turned on or off, and changes apply immediately.

| Setting | Covers | Used in |
|---|---|---|
| `syntaxHover.javascript` | `...`, `?.`, `??`, `\|\|`, `&&`, `=>`, `===`, `${}`, `async`/`await`, destructuring … | `.js`, `.jsx`, `.ts`, `.tsx` |
| `syntaxHover.typescript` | `<T>`, `?:`, `!`, `as`, `\|`, `&`, `T[]`, `keyof`, `satisfies`, `interface`, `enum` … | `.ts`, `.tsx` |
| `syntaxHover.classes` | `@Decorator`, `constructor`, `private readonly`, `implements`, `extends`, `static` … | JS/TS files (some entries TS only) |
| `syntaxHover.react` | `<>`, `{...props}`, `&&` / `? :` rendering, `={ }`, `{{ }}`, `key` | `.jsx`, `.tsx` |
| `syntaxHover.c` | `*` pointers, `&`, `->`, `#include`, `#define`, `struct`, `typedef`, `sizeof`, `%d`, `\n` … | `.c`, `.cpp` |
| `syntaxHover.cpp` | `::`, `&` / `&&` references, `template`, `<T>`, `auto`, lambdas, `virtual`, `override`, `<<` streams … | `.cpp` |
| `syntaxHover.java` | `@Override`, `->` lambdas, `::`, generics `<T>`, `? extends`, `extends` / `implements`, `record`, `var`, `try (…)`, `%d` … | `.java` |
| `syntaxHover.csharp` | `?.`, `??`, `int?`, `!`, `=>`, `$"{x}"`, `@"…"`, `{ get; set; }`, `[Attribute]`, `async` / `await`, LINQ, `^1` / `..` … | `.cs` |

VS Code decides a file's language from its extension (`.c` → C, `.cpp` → C++). For files like `.h`, which can be either, you can change it in the status bar or with the `files.associations` setting.

What's not covered yet is listed in [docs/missing-syntax.md](docs/missing-syntax.md).

## Project structure

```
src/
├── extension.ts          VS Code glue: registers the hover, reads settings
├── findMatch.ts          Matching logic (no VS Code dependency, easy to test)
├── languages.ts          Supported languages: comment style, code colouring
├── entries/
│   ├── types.ts          Shared types, language groups, docs base URLs
│   ├── index.ts          Combines categories, filters by settings + language
│   ├── javascript.ts
│   ├── typescript.ts
│   ├── classes.ts
│   ├── react.ts
│   ├── c.ts
│   ├── cpp.ts
│   ├── java.ts
│   ├── csharp.ts
│   └── patterns.ts       Regex building blocks shared by several languages
└── test/
    └── findMatch.test.ts
playground/               One file per language to try the hovers in
docs/missing-syntax.md    Syntax that has no hover yet
```

## How matching works

The extension uses plain text matching. Each entry has a regex that is run against the line you are hovering.

1. Comment lines are skipped. Each language in `src/languages.ts` says what a comment line looks like (for C-style languages: starting with `//`, `/*`, or `*` followed by a space).
2. Only entries from enabled categories, and allowed for the file's language, are used. A category lists its languages, and an entry can narrow that further.
3. Among the patterns that cover the cursor, **the longest match wins**. For example, `?.` beats `?`.
4. If several matches are **equally long**, all their meanings are shown. For example, `getEl()!` in a `.ts` file shows both "Non-null assertion" and "Logical NOT".

The order of categories in `entries/index.ts` only decides which meaning is listed first, never which meanings are shown.

## Adding an entry

1. Pick the right file in `src/entries/`.
2. Add an object to `entries`:

   ```typescript
   {
     pattern: /\bsatisfies\b/,
     languages: TS_LANGUAGES, // optional, leave out to use in all languages
     meanings: [
       {
         title: "`satisfies`",
         explanation: "Short explanation in one or two sentences.",
         example: `const config = { port: 3000 } satisfies AppConfig;`,
         docsUrl: `${TS_DOCS}/release-notes/typescript-4-9.html`,
       },
     ],
   },
   ```

3. Add a test in `src/test/findMatch.test.ts`:

   ```typescript
   test("satisfies", () => {
     assert.deepEqual(hover("const c = {} satisfies Config;", "satisfies"), ["`satisfies`"]);
   });
   ```

4. Add a line to the right file in `playground/`, with a `// Hover ...` comment above it.
5. Run `npm test`.

## Adding a language

1. Add it to `src/languages.ts` (VS Code language id, comment style, code block language).
2. Add `"onLanguage:<id>"` to `activationEvents` in `package.json`. A test checks that the two lists match.
3. Add a category file in `src/entries/` with `languages` set, and list it in `src/entries/index.ts`. Reuse helpers from `src/entries/patterns.ts` (generics brackets, format specifiers, for-each `:`) where they fit.
4. Add a `syntaxHover.<category id>` setting in `package.json`. A test checks that every category has one.
5. Add tests, a playground file, a row in the settings table above, and a section in `docs/missing-syntax.md`.

Pattern tips:

- Keep the match as small as possible. A pattern that matches a long span (like the old `<T>` pattern that matched `<string | null>`) will "steal" hovers from shorter symbols inside it.
- Use lookbehind `(?<=...)` and lookahead `(?=...)` to require context without including it in the match.
- [TypeScript AST Viewer](https://ts-ast-viewer.com/) and [regex101](https://regex101.com/) (JavaScript flavor) are handy when writing patterns.

## Scripts

| Command | What it does |
|---|---|
| `npm run compile` | Compiles `src/` to `out/` |
| `npm run watch` | Compiles on every save |
| `npm test` | Compiles and runs the tests |
| `npm run package` | Builds a `.vsix` file to install |

To try changes without installing, see [Try it without installing](#try-it-without-installing).

## Known limitations

- **Text inside strings** can sometimes trigger a hover, for example `...` in `"Loading..."`.
- **Trailing comments** (`code; // comment`) are not skipped, only lines that start with a comment.
- **Multi-line constructs** are not understood, because each line is matched on its own. For example, `private` in a multi-line NestJS constructor shows both meanings (access modifier and parameter property) instead of just the right one.

Switching to TypeScript's own parser would fix these, at the cost of more complexity.
