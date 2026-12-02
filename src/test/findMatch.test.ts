// Run with: npm test
// Each test hovers a symbol on an example line and checks which meanings are shown.
// Add a test here whenever you add an entry, so a new pattern can't silently
// "steal" matches from an old one.

import * as assert from "node:assert/strict";
import { test } from "node:test";
import { categories, getActiveEntries } from "../entries";
import { findMatch } from "../findMatch";

const ALL_CATEGORIES = categories.map((c) => c.id);

/**
 * Hovers the first occurrence of `symbol` in `line` (or the occurrence after
 * `after`, if given) and returns the titles of the meanings shown.
 */
function hover(
  line: string,
  symbol: string,
  languageId = "typescript",
  options: { after?: string; enabled?: string[] } = {},
): string[] {
  const searchFrom = options.after ? line.indexOf(options.after) + options.after.length : 0;
  const cursor = line.indexOf(symbol, searchFrom);
  assert.notEqual(cursor, -1, `"${symbol}" not found in: ${line}`);

  const entries = getActiveEntries(options.enabled ?? ALL_CATEGORIES, languageId);
  const match = findMatch(line, cursor, entries);
  return match ? match.meanings.map((m) => m.title) : [];
}

// --- The original example ---------------------------------------------------

const requestLine = "async function request<T>(path: string, init?: RequestInit): Promise<T> {";

test("generics: < and > trigger, the name inside does not", () => {
  assert.deepEqual(hover(requestLine, "<"), ["Generics `<T>`"]);
  assert.deepEqual(hover(requestLine, ">", "typescript", { after: "<T" }), ["Generics `<T>`"]);
  assert.deepEqual(hover(requestLine, "T", "typescript", { after: "request<" }), []);
});

test("optional parameter ?:", () => {
  assert.deepEqual(hover(requestLine, "?:"), ["Optional parameter / property `?:`"]);
});

test("spread ... shows both meanings", () => {
  assert.equal(hover("  ...init,", "...").length, 2);
});

test("?. wins over ?", () => {
  assert.deepEqual(hover("const h = init?.headers;", "?"), ["Optional chaining `?.`"]);
});

// --- Equal-length matches are merged -----------------------------------------

test("! after a name in .ts shows non-null AND logical NOT", () => {
  assert.deepEqual(hover("const el = getEl()!;", "!"), [
    "Non-null assertion `!`",
    "Logical NOT `!`",
  ]);
});

test("! before a name is only logical NOT", () => {
  assert.deepEqual(hover("if (!ok) {}", "!"), ["Logical NOT `!`"]);
});

test("! in a .js file is only logical NOT", () => {
  assert.deepEqual(hover("const el = getEl()!;", "!", "javascript"), ["Logical NOT `!`"]);
});

// --- Things that must NOT steal each other's matches ---------------------------

test("| inside generics is a union, not generics", () => {
  assert.deepEqual(hover("let p: Promise<string | null>;", "|"), ["Union type `|`"]);
});

test("|| is logical OR, not union", () => {
  assert.deepEqual(hover("const a = b || c;", "||"), ["Logical OR `||`"]);
});

test("comparison < is not generics", () => {
  assert.deepEqual(hover("if (a < b && c > d) {}", "<"), []);
});

test("=> is an arrow function, not a closing generic", () => {
  assert.deepEqual(hover("const f = (n) => n * 2;", "=>"), ["Arrow function `=>`"]);
});

test("=== is strict equality, not loose", () => {
  assert.deepEqual(hover("if (a === b) {}", "==="), ["Strict equality `===` / `!==`"]);
});

test("emails are not decorators", () => {
  assert.deepEqual(hover("const m = 'viktor@talkative.se';", "@"), []);
});

test("comment lines are skipped", () => {
  assert.deepEqual(hover("// const x = a ?? b;", "??"), []);
});

// --- as: import rename vs type assertion --------------------------------------

test("as in an import is a rename only", () => {
  assert.deepEqual(hover("import * as fs from 'fs';", "as"), ["Rename in import/export `as`"]);
});

test("as outside imports is a type assertion only", () => {
  assert.deepEqual(hover("const u = data as User;", "as"), ["Type assertion `as`"]);
});

// --- NestJS ------------------------------------------------------------------

test("private in a constructor explains parameter properties", () => {
  const titles = hover("  constructor(private readonly usersService: UsersService) {}", "private");
  assert.ok(titles.includes("Parameter property (in a constructor)"));
});

test("decorator", () => {
  assert.deepEqual(hover("@Controller('users')", "@"), ["Decorator `@Something`"]);
});

test("class extends vs generic constraint", () => {
  assert.deepEqual(hover("class Admin extends User {}", "extends"), ["`extends` (inheritance)"]);
  assert.deepEqual(hover("function f<T extends Base>(x: T) {}", "extends"), [
    "Generic constraint `<T extends X>`",
  ]);
});

// --- React -------------------------------------------------------------------

test("&& before JSX shows logical AND and conditional rendering", () => {
  const titles = hover("{isLoggedIn && <LogoutButton />}", "&&", "typescriptreact");
  assert.deepEqual(titles, ["Conditional rendering with `&&`", "Logical AND `&&`"]);
});

test("React entries are not used in .ts files", () => {
  assert.deepEqual(hover("{isLoggedIn && <LogoutButton />}", "&&"), ["Logical AND `&&`"]);
});

test("fragment and spread props", () => {
  assert.deepEqual(hover("return <>", "<>", "typescriptreact"), ["Fragment `<> </>`"]);
  assert.deepEqual(hover("<Button {...props} />", "...", "typescriptreact"), [
    "Spread props `{...props}`",
  ]);
});

test("JSX tag is not generics", () => {
  assert.deepEqual(hover("return <div>hi</div>;", "<", "typescriptreact", { enabled: ["typescript"] }), []);
});

// --- Settings ----------------------------------------------------------------

test("disabled categories are not used", () => {
  assert.deepEqual(hover("const a = b ?? c;", "??", "typescript", { enabled: ["typescript"] }), []);
  assert.deepEqual(hover("const el = getEl()!;", "!", "typescript", { enabled: ["typescript"] }), [
    "Non-null assertion `!`",
  ]);
});
