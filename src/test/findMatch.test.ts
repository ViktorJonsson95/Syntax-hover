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

// --- Java ----------------------------------------------------------------------

test("other languages' entries are not used in Java or C#", () => {
  assert.deepEqual(hover("std::string name;", "::", "csharp"), []);
  assert.deepEqual(hover("int *p = &count;", "*", "java"), []);
  assert.deepEqual(hover("const double = (n) => n * 2;", "=>", "java"), []);
  assert.deepEqual(hover("p->x = 0;", "->", "csharp"), []);
});

test("Java: @Override vs other annotations, not emails", () => {
  assert.deepEqual(hover("  @Override", "@", "java"), ["`@Override`"]);
  assert.deepEqual(hover("  @Test", "@", "java"), ["Annotation `@Something`"]);
  assert.deepEqual(hover('String m = "anna@example.com";', "@", "java"), []);
});

test("Java: extends as inheritance, bound and wildcard", () => {
  assert.deepEqual(hover("public class Admin extends User {", "extends", "java"), ["`extends` (inheritance)"]);
  assert.deepEqual(hover("class Box<T extends Number> extends Base {", "extends", "java"), [
    "Bounded type parameter `<T extends X>`",
  ]);
  assert.deepEqual(
    hover("class Box<T extends Number> extends Base {", "extends", "java", { after: "Number>" }),
    ["`extends` (inheritance)"],
  );
  const wildcard = "Wildcard `?` / `? extends T` / `? super T`";
  assert.deepEqual(hover("double sum(List<? extends Number> nums) {", "?", "java"), [wildcard]);
  assert.deepEqual(hover("double sum(List<? extends Number> nums) {", "extends", "java"), [wildcard]);
  assert.deepEqual(hover("void printAll(List<?> items) {", "?", "java"), [wildcard]);
});

test("Java: ? is a ternary outside generics", () => {
  assert.deepEqual(hover('String label = isAdmin ? "Admin" : "User";', "?", "java"), [
    "Conditional (ternary) operator `? :`",
  ]);
});

test("Java: generics and diamond", () => {
  assert.deepEqual(hover("List<String> names = new ArrayList<>();", "<", "java"), ["Generics `< >`"]);
  assert.deepEqual(hover("List<String> names = new ArrayList<>();", "<>", "java"), ["Diamond `<>`"]);
  assert.deepEqual(hover("public static <T> T first(List<T> items) {", "<", "java"), ["Generics `< >`"]);
  assert.deepEqual(hover("if (a < b && c > d) {}", "<", "java"), []);
});

test("Java: lambda vs switch arm", () => {
  assert.deepEqual(hover("names.forEach(name -> print(name));", "->", "java"), ["Lambda `->`"]);
  assert.deepEqual(hover('  case SATURDAY, SUNDAY -> "Weekend";', "->", "java"), ["Switch arm `case X ->`"]);
  assert.deepEqual(hover('  default -> "Weekday";', "->", "java"), ["Switch arm `case X ->`"]);
  assert.deepEqual(hover("  case START -> run(x -> x + 1);", "->", "java", { after: "run(x" }), [
    "Lambda `->`",
  ]);
});

test("Java: method reference, try-with-resources, varargs, for-each", () => {
  assert.deepEqual(hover("names.forEach(System.out::println);", "::", "java"), ["Method reference `::`"]);
  assert.deepEqual(hover("try (var reader = open(path)) {", "(", "java"), [
    "Try-with-resources `try (…)`",
  ]);
  assert.deepEqual(hover("int sum(int... numbers) {", "...", "java"), ["Varargs `...`"]);
  assert.deepEqual(hover("for (String name : names) {", ":", "java"), ["Enhanced for `for (x : list)`"]);
});

test("Java: format specifiers only inside strings", () => {
  const title = "Format specifier `%d` / `%s` / `%n` …";
  assert.deepEqual(hover('String.format("%s has %d points%n", name, points);', "%n", "java"), [title]);
  assert.deepEqual(hover("int r = i % n;", "%", "java"), []);
});

test("Java: record and var only before a name", () => {
  assert.deepEqual(hover("public record Point(int x, int y) {}", "record", "java"), ["`record`"]);
  assert.deepEqual(hover("String record = load();", "record", "java"), []);
  assert.deepEqual(hover("var names = new ArrayList<String>();", "var", "java"), ["`var`"]);
});

// --- C# --------------------------------------------------------------------------

test("C#: ?. ?? ??= and nullable types", () => {
  assert.deepEqual(hover("string? city = user?.Address;", "?.", "csharp"), ["Null-conditional `?.` / `?[]`"]);
  assert.deepEqual(hover('string name = input ?? "Anon";', "??", "csharp"), ["Null-coalescing `??`"]);
  assert.deepEqual(hover("options.Timeout ??= 5000;", "??=", "csharp"), ["Null-coalescing assignment `??=`"]);
  const nullable = "Nullable type `T?`";
  assert.deepEqual(hover("string? city = user?.Address;", "?", "csharp"), [nullable]);
  assert.deepEqual(hover("int? age = null;", "?", "csharp"), [nullable]);
  assert.deepEqual(hover("List<User?> users;", "?", "csharp"), [nullable]);
  assert.deepEqual(hover("int?[] scores;", "?", "csharp"), [nullable]);
});

test("C#: ternary needs spaces, nullable touches the type", () => {
  assert.deepEqual(hover('string label = isAdmin ? "Admin" : "User";', "?", "csharp"), [
    "Conditional (ternary) operator `? :`",
  ]);
});

test("C#: null-forgiving ! vs logical not and !=", () => {
  const title = "Null-forgiving `!`";
  assert.deepEqual(hover("string name = user.Nickname!;", "!", "csharp"), [title]);
  assert.deepEqual(hover("var length = FindName()!.Length;", "!", "csharp"), [title]);
  assert.deepEqual(hover("if (!isReady) {}", "!", "csharp"), []);
  assert.deepEqual(hover("if (a != b) {}", "!", "csharp"), []);
});

test("C#: => as lambda, expression-bodied member and switch arm", () => {
  assert.deepEqual(hover("var adults = users.Where(u => u.Age >= 18);", "=>", "csharp"), ["Lambda `=>`"]);
  assert.deepEqual(hover("Func<int, int> twice = n => n * 2;", "=>", "csharp"), ["Lambda `=>`"]);
  const member = "Expression-bodied member `=>`";
  assert.deepEqual(hover("public int Area => Width * Height;", "=>", "csharp"), [member]);
  assert.deepEqual(hover('  public override string ToString() => $"{Name}";', "=>", "csharp"), [member]);
  assert.deepEqual(hover("public T Create<T>() where T : new() => new T();", "=>", "csharp"), [member]);
  const arm = "Switch expression arm `pattern =>`";
  assert.deepEqual(hover('  >= 90 => "Great",', "=>", "csharp"), [arm]);
  assert.deepEqual(hover('  _ => "Try again",', "=>", "csharp"), [arm]);
  assert.deepEqual(hover("  Circle c => c.Radius,", "=>", "csharp"), [arm]);
  assert.deepEqual(hover('  Role.Admin => "Admin",', "=>", "csharp"), [arm]);
});

test("C#: switch expression vs statement, discard", () => {
  assert.deepEqual(hover("string label = score switch", "switch", "csharp"), ["Switch expression `x switch { … }`"]);
  assert.deepEqual(hover("switch (score) {", "switch", "csharp"), []);
  assert.deepEqual(hover('  _ => "Try again",', "_", "csharp"), ["Discard `_`"]);
  assert.deepEqual(hover("_cache = Load();", "_", "csharp"), []);
});

test("C#: strings", () => {
  assert.deepEqual(hover('string t = $"{name} has {points}";', "$", "csharp"), ["Interpolated string `$\"…{x}…\"`"]);
  assert.deepEqual(hover('string p = @"C:\\Users";', "@", "csharp"), ["Verbatim string `@\"…\"`"]);
  assert.deepEqual(hover('string json = """', '"""', "csharp"), ["Raw string literal `\"\"\"`"]);
});

test("C#: properties, inheritance, constructor chaining, attributes", () => {
  assert.deepEqual(hover("public string Name { get; set; }", "get", "csharp"), ["Property `{ get; set; }`"]);
  assert.deepEqual(hover("public int Id { get; init; }", "init", "csharp"), ["Property `{ get; set; }`"]);
  assert.deepEqual(hover("public class Admin : User, IComparable<Admin>", ":", "csharp"), [
    "Inheritance / implements `:`",
  ]);
  assert.deepEqual(hover("public Admin(string name) : base(name)", ":", "csharp"), [
    "Constructor chaining `: base(…)` / `: this(…)`",
  ]);
  const attribute = "Attribute `[Something]`";
  assert.deepEqual(hover('[Route("api/users")]', "[", "csharp"), [attribute]);
  assert.deepEqual(hover("public IActionResult Create([FromBody] User user)", "[", "csharp"), [attribute]);
  assert.deepEqual(hover("int first = scores[0];", "[", "csharp"), []);
});

test("C#: generics and where constraint vs LINQ where", () => {
  assert.deepEqual(hover("var names = new List<string>();", "<", "csharp"), ["Generics `< >`"]);
  assert.deepEqual(hover("public T Create<T>() where T : new() => new T();", "where", "csharp"), [
    "Generic constraint `where T : …`",
  ]);
  const linq = "LINQ query syntax `from … where … select`";
  assert.deepEqual(hover("var adults = from u in users where u.Age >= 18 select u;", "where", "csharp"), [linq]);
  assert.deepEqual(hover("             select u.Name;", "select", "csharp"), [linq]);
  assert.deepEqual(hover("var adults = from u in users", "from", "csharp"), [linq]);
});

test("C#: in, out, ref, params", () => {
  const modifiers = "Parameter modifiers `out` / `ref` / `in` / `params`";
  assert.deepEqual(hover("if (int.TryParse(text, out int number)) {}", "out", "csharp"), [modifiers]);
  assert.deepEqual(hover("void Swap(ref int a, ref int b) {}", "ref", "csharp"), [modifiers]);
  assert.deepEqual(hover("int Sum(params int[] numbers) => numbers.Sum();", "params", "csharp"), [modifiers]);
  assert.deepEqual(hover("double Length(in Vector v) => v.Length;", "in", "csharp"), [modifiers]);
  assert.deepEqual(hover("foreach (var name in names) {", " in", "csharp"), []);
  assert.deepEqual(hover("foreach (var name in names) {", "in ", "csharp", { after: "name " }), [
    "`in` (foreach / LINQ)",
  ]);
});

test("C#: using directive vs using statement", () => {
  const directive = "`using` directive";
  const statement = "`using` statement / declaration";
  assert.deepEqual(hover("using System.Text.Json;", "using", "csharp"), [directive]);
  assert.deepEqual(hover("using static System.Math;", "using", "csharp"), [directive]);
  assert.deepEqual(hover("using Scores = Dictionary<string, int>;", "using", "csharp"), [directive]);
  assert.deepEqual(hover("using var file = File.OpenRead(path);", "using", "csharp"), [statement]);
  assert.deepEqual(hover("using (var client = new HttpClient())", "using", "csharp"), [statement]);
});

test("C#: index from end and ranges", () => {
  assert.deepEqual(hover("int last = scores[^1];", "^", "csharp"), ["Index from end `^`"]);
  assert.deepEqual(hover("var lastTwo = scores[^2..];", "^", "csharp"), ["Index from end `^`"]);
  assert.deepEqual(hover("int[] firstThree = scores[..3];", "..", "csharp"), ["Range `..`"]);
  assert.deepEqual(hover("int x = a ^ b;", "^", "csharp"), []);
});

test("C#: extension method this", () => {
  assert.deepEqual(hover("public static bool IsBlank(this string text) =>", "this", "csharp"), [
    "Extension method `this`",
  ]);
  assert.deepEqual(hover("this.name = name;", "this", "csharp"), []);
});

test("longer keywords win: enum class, using namespace, static_cast", () => {
  assert.deepEqual(hover("enum class Color { Red };", "enum", "cpp"), ["`enum class`"]);
  assert.deepEqual(hover("using namespace std;", "namespace", "cpp"), ["`using namespace`"]);
  assert.deepEqual(hover("static_cast<int>(d);", "static", "cpp"), [
    "C++ casts `static_cast` / `dynamic_cast` …",
  ]);
});
