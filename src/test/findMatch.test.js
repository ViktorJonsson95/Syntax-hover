"use strict";
// Run with: npm test
// Each test hovers a symbol on an example line and checks which meanings are shown.
// Add a test here whenever you add an entry, so a new pattern can't silently
// "steal" matches from an old one.
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require("node:assert/strict");
const node_test_1 = require("node:test");
const entries_1 = require("../entries");
const findMatch_1 = require("../findMatch");
const ALL_CATEGORIES = entries_1.categories.map((c) => c.id);
/**
 * Hovers the first occurrence of `symbol` in `line` (or the occurrence after
 * `after`, if given) and returns the titles of the meanings shown.
 */
function hover(line, symbol, languageId = "typescript", options = {}) {
    const searchFrom = options.after ? line.indexOf(options.after) + options.after.length : 0;
    const cursor = line.indexOf(symbol, searchFrom);
    assert.notEqual(cursor, -1, `"${symbol}" not found in: ${line}`);
    const entries = (0, entries_1.getActiveEntries)(options.enabled ?? ALL_CATEGORIES, languageId);
    const match = (0, findMatch_1.findMatch)(line, cursor, entries);
    return match ? match.meanings.map((m) => m.title) : [];
}
// --- The original example ---------------------------------------------------
const requestLine = "async function request<T>(path: string, init?: RequestInit): Promise<T> {";
(0, node_test_1.test)("generics: < and > trigger, the name inside does not", () => {
    assert.deepEqual(hover(requestLine, "<"), ["Generics `<T>`"]);
    assert.deepEqual(hover(requestLine, ">", "typescript", { after: "<T" }), ["Generics `<T>`"]);
    assert.deepEqual(hover(requestLine, "T", "typescript", { after: "request<" }), []);
});
(0, node_test_1.test)("optional parameter ?:", () => {
    assert.deepEqual(hover(requestLine, "?:"), ["Optional parameter / property `?:`"]);
});
(0, node_test_1.test)("spread ... shows both meanings", () => {
    assert.equal(hover("  ...init,", "...").length, 2);
});
(0, node_test_1.test)("?. wins over ?", () => {
    assert.deepEqual(hover("const h = init?.headers;", "?"), ["Optional chaining `?.`"]);
});
// --- Equal-length matches are merged -----------------------------------------
(0, node_test_1.test)("! after a name in .ts shows non-null AND logical NOT", () => {
    assert.deepEqual(hover("const el = getEl()!;", "!"), [
        "Non-null assertion `!`",
        "Logical NOT `!`",
    ]);
});
(0, node_test_1.test)("! before a name is only logical NOT", () => {
    assert.deepEqual(hover("if (!ok) {}", "!"), ["Logical NOT `!`"]);
});
(0, node_test_1.test)("! in a .js file is only logical NOT", () => {
    assert.deepEqual(hover("const el = getEl()!;", "!", "javascript"), ["Logical NOT `!`"]);
});
// --- Things that must NOT steal each other's matches ---------------------------
(0, node_test_1.test)("| inside generics is a union, not generics", () => {
    assert.deepEqual(hover("let p: Promise<string | null>;", "|"), ["Union type `|`"]);
});
(0, node_test_1.test)("|| is logical OR, not union", () => {
    assert.deepEqual(hover("const a = b || c;", "||"), ["Logical OR `||`"]);
});
(0, node_test_1.test)("comparison < is not generics", () => {
    assert.deepEqual(hover("if (a < b && c > d) {}", "<"), []);
});
(0, node_test_1.test)("=> is an arrow function, not a closing generic", () => {
    assert.deepEqual(hover("const f = (n) => n * 2;", "=>"), ["Arrow function `=>`"]);
});
(0, node_test_1.test)("=== is strict equality, not loose", () => {
    assert.deepEqual(hover("if (a === b) {}", "==="), ["Strict equality `===` / `!==`"]);
});
(0, node_test_1.test)("emails are not decorators", () => {
    assert.deepEqual(hover("const m = 'viktor@talkative.se';", "@"), []);
});
(0, node_test_1.test)("comment lines are skipped", () => {
    assert.deepEqual(hover("// const x = a ?? b;", "??"), []);
});
// --- as: import rename vs type assertion --------------------------------------
(0, node_test_1.test)("as in an import is a rename only", () => {
    assert.deepEqual(hover("import * as fs from 'fs';", "as"), ["Rename in import/export `as`"]);
});
(0, node_test_1.test)("as outside imports is a type assertion only", () => {
    assert.deepEqual(hover("const u = data as User;", "as"), ["Type assertion `as`"]);
});
// --- NestJS ------------------------------------------------------------------
(0, node_test_1.test)("private in a constructor explains parameter properties", () => {
    const titles = hover("  constructor(private readonly usersService: UsersService) {}", "private");
    assert.ok(titles.includes("Parameter property (in a constructor)"));
});
(0, node_test_1.test)("decorator", () => {
    assert.deepEqual(hover("@Controller('users')", "@"), ["Decorator `@Something`"]);
});
(0, node_test_1.test)("class extends vs generic constraint", () => {
    assert.deepEqual(hover("class Admin extends User {}", "extends"), ["`extends` (inheritance)"]);
    assert.deepEqual(hover("function f<T extends Base>(x: T) {}", "extends"), [
        "Generic constraint `<T extends X>`",
    ]);
});
// --- React -------------------------------------------------------------------
(0, node_test_1.test)("&& before JSX shows logical AND and conditional rendering", () => {
    const titles = hover("{isLoggedIn && <LogoutButton />}", "&&", "typescriptreact");
    assert.deepEqual(titles, ["Conditional rendering with `&&`", "Logical AND `&&`"]);
});
(0, node_test_1.test)("React entries are not used in .ts files", () => {
    assert.deepEqual(hover("{isLoggedIn && <LogoutButton />}", "&&"), ["Logical AND `&&`"]);
});
(0, node_test_1.test)("fragment and spread props", () => {
    assert.deepEqual(hover("return <>", "<>", "typescriptreact"), ["Fragment `<> </>`"]);
    assert.deepEqual(hover("<Button {...props} />", "...", "typescriptreact"), [
        "Spread props `{...props}`",
    ]);
});
(0, node_test_1.test)("JSX tag is not generics", () => {
    assert.deepEqual(hover("return <div>hi</div>;", "<", "typescriptreact", { enabled: ["typescript"] }), []);
});
// --- Settings ----------------------------------------------------------------
(0, node_test_1.test)("disabled categories are not used", () => {
    assert.deepEqual(hover("const a = b ?? c;", "??", "typescript", { enabled: ["typescript"] }), []);
    assert.deepEqual(hover("const el = getEl()!;", "!", "typescript", { enabled: ["typescript"] }), [
        "Non-null assertion `!`",
    ]);
});
//# sourceMappingURL=findMatch.test.js.map