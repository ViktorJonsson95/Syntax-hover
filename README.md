# Syntax Hover

A VS Code extension that explains JavaScript, TypeScript, NestJS and React **syntax** when you hover over it.

VS Code's built-in hover explains *names*, such as functions, variables and types. It shows nothing for syntax like `...`, `?.`, `??`, `<T>` or `!`. This extension fills that gap. Hover a symbol and you get a short explanation, a small example and a link to the docs.

If a symbol can mean several things (like `...`, which is either spread or rest), all meanings are shown.

## Install

```bash
npm install
npm run package
```

Then in VS Code, open **Extensions → "…" → Install from VSIX…** and pick the generated `syntax-hover-x.x.x.vsix` file. Installing a newer `.vsix` replaces the old version.

## Settings

Open Settings (`Cmd+,`) and search for **Syntax Hover**. Each category can be turned on or off, and changes apply immediately.

| Setting | Covers | Used in |
|---|---|---|
| `syntaxHover.javascript` | `...`, `?.`, `??`, `\|\|`, `&&`, `=>`, `===`, `${}`, `async`/`await`, destructuring … | all files |
| `syntaxHover.typescript` | `<T>`, `?:`, `!`, `as`, `\|`, `&`, `T[]`, `keyof`, `satisfies`, `interface`, `enum` … | `.ts`, `.tsx` |
| `syntaxHover.classes` | `@Decorator`, `constructor`, `private readonly`, `implements`, `extends`, `static` … | all files (some entries TS only) |
| `syntaxHover.react` | `<>`, `{...props}`, `&&` / `? :` rendering, `={ }`, `{{ }}`, `key` | `.jsx`, `.tsx` |

## Project structure

```
src/
├── extension.ts          VS Code glue: registers the hover, reads settings
├── findMatch.ts          Matching logic (no VS Code dependency, easy to test)
├── entries/
│   ├── types.ts          Shared types, language groups, docs base URLs
│   ├── index.ts          Combines categories, filters by settings + language
│   ├── javascript.ts
│   ├── typescript.ts
│   ├── classes.ts
│   └── react.ts
└── test/
    └── findMatch.test.ts
```

## How matching works

The extension uses plain text matching. Each entry has a regex that is run against the line you are hovering.

1. Comment lines (starting with `//`, `/*` or `*`) are skipped.
2. Only entries from enabled categories, and allowed for the file's language, are used.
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

4. Run `npm test`.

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

To try changes without installing, open the project in VS Code and start **Run → Start Debugging** (or `Fn+F5` on a Mac). This opens a test window with the extension active.

## Known limitations

- **Text inside strings** can sometimes trigger a hover, for example `...` in `"Loading..."`.
- **Trailing comments** (`code; // comment`) are not skipped, only lines that start with a comment.
- **Multi-line constructs** are not understood, because each line is matched on its own. For example, `private` in a multi-line NestJS constructor shows both meanings (access modifier and parameter property) instead of just the right one.

Switching to TypeScript's own parser would fix these, at the cost of more complexity.
