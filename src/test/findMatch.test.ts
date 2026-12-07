// Run with: npm test
// Each test hovers a symbol on an example line and checks which meanings are shown.
// Add a test here whenever you add an entry, so a new pattern can't silently
// "steal" matches from an old one.

import * as assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { categories, getActiveEntries } from "../entries";
import { findMatch } from "../findMatch";
import { getLanguage, languages } from "../languages";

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
  const match = findMatch(line, cursor, entries, getLanguage(languageId)?.commentLine);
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

// --- Languages ---------------------------------------------------------------

function readPackageJson() {
  return JSON.parse(readFileSync(join(__dirname, "../../package.json"), "utf8"));
}

test("package.json activates for exactly the languages in src/languages.ts", () => {
  const activated = readPackageJson()
    .activationEvents.filter((event: string) => event.startsWith("onLanguage:"))
    .map((event: string) => event.slice("onLanguage:".length))
    .sort();
  assert.deepEqual(activated, languages.map((l) => l.id).sort());
});

test("every category has a setting and only uses known languages", () => {
  const settings = Object.keys(readPackageJson().contributes.configuration.properties);
  const known = languages.map((l) => l.id);
  for (const category of categories) {
    assert.ok(settings.includes(`syntaxHover.${category.id}`), `no setting for ${category.id}`);
    for (const id of category.languages) {
      assert.ok(known.includes(id), `${category.id} uses unknown language ${id}`);
    }
  }
});

test("JS entries are not used in C or C++", () => {
  assert.deepEqual(hover("if (a === b) {}", "===", "cpp"), []);
  assert.deepEqual(hover("const f = (n) => n * 2;", "=>", "c"), []);
  assert.deepEqual(hover("x = y || z;", "||", "c"), []);
  assert.deepEqual(hover("x = y || z;", "||", "cpp"), []);
});

test("C++ entries are not used in .c files", () => {
  assert.deepEqual(hover("std::string name;", "::", "c"), []);
  assert.deepEqual(hover("std::string name;", "::", "cpp"), ["Scope resolution `::`"]);
});

// --- C -----------------------------------------------------------------------

test("pointer declaration, whichever side the star is on", () => {
  const title = "Pointer declaration `*`";
  assert.deepEqual(hover("int *p = &count;", "*", "c"), [title]);
  assert.deepEqual(hover("char* name;", "*", "c"), [title]);
  assert.deepEqual(hover("void swap(int *a, int *b) {", "*", "c", { after: "a," }), [title]);
  assert.deepEqual(hover('static const char *msg = "hi";', "*", "c"), [title]);
  assert.deepEqual(hover("    struct Node *next;", "*", "c"), [title]);
  assert.deepEqual(hover("int main(int argc, char **argv) {", "*", "c"), [title]);
  assert.deepEqual(hover("int *list = (int *)malloc(n);", "*", "c", { after: "(int " }), [title]);
});

test("dereference vs multiplication", () => {
  assert.deepEqual(hover("*p = 10;", "*", "c"), ["Dereference `*`"]);
  assert.deepEqual(hover('printf("%d", *p);', "*", "c"), ["Dereference `*`"]);
  assert.deepEqual(hover("return *p;", "*", "c"), ["Dereference `*`"]);
  assert.deepEqual(hover("int area = w * h;", "*", "c"), []);
  assert.deepEqual(hover("total *= 2;", "*", "c"), []);
});

test("a line starting with *ptr is code, not a comment", () => {
  assert.deepEqual(hover("    *ptr = 5;", "*", "c"), ["Dereference `*`"]);
  assert.deepEqual(hover(" * Returns the sum ?", "?", "c"), []);
});

test("address-of vs logical AND vs bitwise AND", () => {
  assert.deepEqual(hover('scanf("%d", &n);', "&", "c"), ["Address-of `&`"]);
  assert.deepEqual(hover("if (a && b) {}", "&", "c"), []);
  assert.deepEqual(hover("int low = x & 0xFF;", "&", "c"), []);
});

test("-> and preprocessor lines", () => {
  assert.deepEqual(hover("p->x = 0;", "->", "c"), ["Member access through a pointer `->`"]);
  assert.deepEqual(hover("#include <stdio.h>", "#", "c"), ["`#include`"]);
  assert.deepEqual(hover("#ifndef PLAYER_H", "ifndef", "c"), [
    "Conditional compilation `#if` / `#ifdef` / `#ifndef` / `#endif`",
  ]);
});

test("array declaration, not indexing", () => {
  assert.deepEqual(hover("int scores[5];", "[", "c"), ["Array declaration `[ ]`"]);
  assert.deepEqual(hover("x = scores[2];", "[", "c"), []);
  assert.deepEqual(hover("return scores[2];", "[", "c"), []);
});

test("format specifiers only inside strings", () => {
  const title = "Format specifier `%d` / `%s` / `%f` …";
  assert.deepEqual(hover('printf("%s has %d points\\n", name, points);', "%d", "c"), [title]);
  assert.deepEqual(hover('printf("%.2f", x);', "%", "c"), [title]);
  assert.deepEqual(hover("int r = i % n;", "%", "c"), []);
});

test("bit shift in C", () => {
  assert.deepEqual(hover("int flags = 1 << 3;", "<<", "c"), ["Bit shift `<<` / `>>`"]);
});

// --- C++ ---------------------------------------------------------------------

test("reference & and rvalue reference &&", () => {
  assert.deepEqual(hover("void add(Player& p) {", "&", "cpp"), ["Reference `&`"]);
  assert.deepEqual(hover("void print(const std::string &text);", "&", "cpp"), ["Reference `&`"]);
  assert.deepEqual(hover("for (auto& item : items) {", "&", "cpp"), ["Reference `&`"]);
  assert.deepEqual(hover("void take(std::string&& text);", "&&", "cpp"), ["Rvalue reference `&&`"]);
  assert.deepEqual(hover("if (a && b) {}", "&&", "cpp"), []);
  assert.deepEqual(hover('scanf("%d", &n);', "&", "cpp"), ["Address-of `&`"]);
});

test("template brackets, not comparison or #include", () => {
  const title = "Template arguments `< >`";
  assert.deepEqual(hover("std::vector<int> scores;", "<", "cpp"), [title]);
  assert.deepEqual(hover("std::vector<int> scores;", ">", "cpp"), [title]);
  assert.deepEqual(hover("std::map<std::string, int> ages;", ">", "cpp"), [title]);
  assert.deepEqual(hover("template <typename T>", "<", "cpp"), [title]);
  assert.deepEqual(hover("if (a < b && c > d) {}", "<", "cpp"), []);
  assert.deepEqual(hover("if (a<b && c>d) {}", "<", "cpp"), []);
  assert.deepEqual(hover("#include <vector>", ">", "cpp"), []);
  assert.deepEqual(hover("#include<vector>", "<", "cpp"), []);
});

test("<< is a stream in cout lines, a shift otherwise", () => {
  const stream = "Stream output / input `<<` / `>>`";
  assert.deepEqual(hover('std::cout << "Hi" << name;', "<<", "cpp"), [stream]);
  assert.deepEqual(hover("std::cin >> name;", ">>", "cpp"), [stream]);
  assert.deepEqual(hover('    << "more\\n";', "<<", "cpp"), [stream]);
  assert.deepEqual(hover("int flags = 1 << 3;", "<<", "cpp"), ["Bit shift `<<` / `>>`"]);
  assert.deepEqual(hover("std::vector<std::vector<int>> grid;", ">>", "cpp"), [
    "Template arguments `< >`",
  ]);
});

test("-> is member access, or a trailing return type after `) `", () => {
  assert.deepEqual(hover("getPlayer()->hit();", "->", "cpp"), ["Member access through a pointer `->`"]);
  assert.deepEqual(hover("auto add(int a, int b) -> int {", "->", "cpp"), [
    "Trailing return type `-> Type`",
  ]);
});

test("const after ) is a const member function only", () => {
  assert.deepEqual(hover("int getScore() const { return score; }", "const", "cpp"), [
    "Const member function `) const`",
  ]);
  assert.deepEqual(hover("const int MAX = 10;", "const", "cpp"), ["`const`"]);
});

test("static in C++ shows both the class and the C meaning", () => {
  assert.deepEqual(hover("static int count;", "static", "cpp"), [
    "Static class member (C++)",
    "`static` (C)",
  ]);
  assert.deepEqual(hover("static int count;", "static", "c"), ["`static` (C)"]);
});

test("access specifier vs inheritance", () => {
  assert.deepEqual(hover("public:", "public", "cpp"), [
    "Access specifier `public:` / `private:` / `protected:`",
  ]);
  assert.deepEqual(hover("class Admin : public User {", "public", "cpp"), ["Inheritance `: public Base`"]);
});

test("lambda capture vs array declaration", () => {
  const lambda = "Lambda `[ ](…) { }`";
  assert.deepEqual(hover("auto f = [&](int x) { return x; };", "[", "cpp"), [lambda]);
  assert.deepEqual(hover("std::sort(v.begin(), v.end(), [](int a, int b) {", "[", "cpp"), [lambda]);
  assert.deepEqual(hover("int nums[3] {1, 2, 3};", "[", "cpp"), ["Array declaration `[ ]`"]);
});

test("= delete, = 0, override, destructor, range-for", () => {
  assert.deepEqual(hover("  Window(const Window&) = delete;", "delete", "cpp"), ["`= delete` / `= default`"]);
  assert.deepEqual(hover("delete p;", "delete", "cpp"), ["`delete` / `delete[]`"]);
  assert.deepEqual(hover("  virtual double area() const = 0;", "=", "cpp"), ["Pure virtual function `= 0`"]);
  assert.deepEqual(hover("  double area() const override;", "override", "cpp"), ["`override` / `final`"]);
  assert.deepEqual(hover("  virtual ~Shape() = default;", "~", "cpp"), ["Destructor `~ClassName()`"]);
  assert.deepEqual(hover("for (const auto& name : names) {", ":", "cpp"), [
    "Range-based for `for (x : list)`",
  ]);
  assert.deepEqual(hover("for (std::string s : names) {", ":", "cpp"), ["Scope resolution `::`"]);
});

test("longer keywords win: enum class, using namespace, static_cast", () => {
  assert.deepEqual(hover("enum class Color { Red };", "enum", "cpp"), ["`enum class`"]);
  assert.deepEqual(hover("using namespace std;", "namespace", "cpp"), ["`using namespace`"]);
  assert.deepEqual(hover("static_cast<int>(d);", "static", "cpp"), [
    "C++ casts `static_cast` / `dynamic_cast` …",
  ]);
});
