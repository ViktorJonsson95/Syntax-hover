// C# syntax. Only used in .cs files.

import { angleBrackets } from "./patterns";
import { Category, CSHARP_DOCS, CSHARP_LANGUAGES } from "./types";

const OPERATORS = `${CSHARP_DOCS}/language-reference/operators`;
const KEYWORDS = `${CSHARP_DOCS}/language-reference/keywords`;

// Modifiers that can start a member declaration.
const MEMBER_MODIFIERS = String.raw`(?:(?:public|private|protected|internal|static|override|virtual|abstract|sealed|async|readonly|required|new|partial|extern|unsafe)\s+)*`;

// A type in a declaration: `int`, `string?`, `List<User>`, `Dictionary<string, int>`, `int[]`.
const TYPE = String.raw`[A-Za-z_][\w.]*(?:<[\w.<>?,\[\] ]*>)?\??(?:\[\])*\??`;

// Before `=>` in an expression-bodied member: `public int Area`, `public override string ToString()`.
// No `=` or `(` before the name, so `Func<int, int> f = x => ...` is not matched.
// The name starts with a capital letter (C# convention for members), so a switch arm
// with a type pattern like `Circle c =>` is not matched.
const MEMBER_BEFORE_ARROW = String.raw`^\s*${MEMBER_MODIFIERS}${TYPE}\s+[A-Z]\w*(?:<[^>]*>)?(?:\s*\([^()]*\))?(?:\s+where\s+[^=]*?)?\s*`;

// Before `=>` in a switch expression arm: a line starting with a pattern such as
// `_`, `"admin"`, `42`, `Role.Admin`, `> 100`, `null`, `not null`, `{ Age: > 18 }`, `Circle c`,
// optionally followed by `when ...`.
const SWITCH_ARM_BEFORE_ARROW = String.raw`^\s*(?:_|null|not\s+\S+|"[^"]*"|'[^']*'|-?\d[\w.]*|[A-Z]\w*(?:\.\w+)+|[<>]=?\s*-?\d[\w.]*|\{[^}]*\}|[A-Z]\w*\s+[a-z]\w*)(?:\s+when\b.*?)?\s*`;

// What follows a nullable type's `?`: a name and `;` `=` `,` `)` `{`, or `>` `,` `)` `[` `]`.
const NULLABLE_FOLLOWS = String.raw`\s+[A-Za-z_]\w*\s*[;=,){]|\s*[>,)\]]|\[\]`;

export const csharpCategory: Category = {
  id: "csharp",
  languages: CSHARP_LANGUAGES,
  entries: [
    {
      // `?.` and `?[` (but not `int?[]`)
      pattern: /\?\.(?!\d)|\?\[(?!\])/,
      meanings: [
        {
          title: "Null-conditional `?.` / `?[]`",
          explanation:
            "Reads the member only if the value on the left is not `null`. Otherwise the whole expression becomes `null` instead of throwing a NullReferenceException.",
          example: `string? city = user?.Address?.City;\nint? first = list?[0];`,
          docsUrl: `${OPERATORS}/member-access-operators#null-conditional-operators--and-`,
        },
      ],
    },
    {
      pattern: /\?\?=/,
      meanings: [
        {
          title: "Null-coalescing assignment `??=`",
          explanation: "Assigns the right side only if the variable is currently `null`.",
          example: `options.Timeout ??= 5000;\n_cache ??= LoadCache();`,
          docsUrl: `${OPERATORS}/null-coalescing-operator`,
        },
      ],
    },
    {
      pattern: /\?\?/,
      meanings: [
        {
          title: "Null-coalescing `??`",
          explanation:
            "Uses the right side if the left side is `null`. Often used for default values, or with `throw` to fail early.",
          example: `string name = input ?? "Anonymous";\nvar user = FindUser(id) ?? throw new NotFoundException();`,
          docsUrl: `${OPERATORS}/null-coalescing-operator`,
        },
      ],
    },
    {
      // `int?`, `string?`, `List<User>?` : `?` touching a type, followed by a name or `>` `,` `)` ...
      pattern: new RegExp(String.raw`(?<=[\w>\]])\?(?=${NULLABLE_FOLLOWS})`),
      meanings: [
        {
          title: "Nullable type `T?`",
          explanation:
            "The variable may be `null`. For value types (`int?`, `bool?`) it really allows null. For reference types (`string?`) it tells the compiler you expect null, so it warns where you forget to check.",
          example: `int? age = null;\nstring? nickname = user.Nickname;\nif (age.HasValue) { /* ... */ }`,
          docsUrl: `${CSHARP_DOCS}/nullable-references`,
        },
      ],
    },
    {
      // `?` with spaces around it (C# style), not `?.`, `??` or a nullable type
      pattern: /(?<=\s)\?(?=\s)/,
      meanings: [
        {
          title: "Conditional (ternary) operator `? :`",
          explanation: "A short if/else: `condition ? valueIfTrue : valueIfFalse`.",
          example: `string label = isAdmin ? "Admin" : "User";`,
          docsUrl: `${OPERATORS}/conditional-operator`,
        },
      ],
    },
    {
      // `name!.`, `GetUser()!;` : `!` after a name, `)` or `]`, not `!=`
      pattern: /(?<=[\w)\]])!(?!=)(?=[.;,)\]\s[]|$)/,
      meanings: [
        {
          title: "Null-forgiving `!`",
          explanation:
            "Tells the compiler \"this is not null, trust me\" and turns off the nullable warning. It does nothing at runtime: if the value is null anyway, you still get an exception.",
          example: `string name = user.Nickname!;\nvar length = FindName()!.Length;`,
          docsUrl: `${OPERATORS}/null-forgiving`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<=${MEMBER_BEFORE_ARROW})=>`),
      meanings: [
        {
          title: "Expression-bodied member `=>`",
          explanation:
            "A method or property whose body is a single expression. `public int Area => Width * Height;` is short for a getter that returns that value.",
          example: `public int Area => Width * Height;\npublic override string ToString() => $"{Name} ({Age})";`,
          docsUrl: `${CSHARP_DOCS}/programming-guide/statements-expressions-operators/expression-bodied-members`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<=${SWITCH_ARM_BEFORE_ARROW})=>`),
      meanings: [
        {
          title: "Switch expression arm `pattern =>`",
          explanation:
            "In a `switch` expression, each arm is `pattern => result`. The first pattern that matches gives the value. `_` matches anything (the default).",
          example: `string label = score switch\n{\n  >= 90 => "Great",\n  >= 50 => "OK",\n  _ => "Try again",\n};`,
          docsUrl: `${OPERATORS}/switch-expression`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<!${MEMBER_BEFORE_ARROW})(?<!${SWITCH_ARM_BEFORE_ARROW})=>`),
      meanings: [
        {
          title: "Lambda `=>`",
          explanation:
            "A short way to write a function, often passed to another method (like LINQ's `Where` and `Select`). Parameters on the left, body on the right. Without `{ }` the expression is returned automatically.",
          example: `var adults = users.Where(u => u.Age >= 18);\nFunc<int, int> twice = n => n * 2;`,
          docsUrl: `${OPERATORS}/lambda-expressions`,
        },
      ],
    },
    {
      // `x switch {` (expression), not `switch (x)` (statement)
      pattern: /(?<=[\w)\]]\s+)switch\b(?!\s*\()/,
      meanings: [
        {
          title: "Switch expression `x switch { … }`",
          explanation:
            "Picks a value based on patterns, like a compact `switch` statement that returns something. Each arm is `pattern => value`, separated by commas.",
          example: `string label = score switch\n{\n  >= 90 => "Great",\n  _ => "Try again",\n};`,
          docsUrl: `${OPERATORS}/switch-expression`,
        },
      ],
    },
    {
      // `_` on its own (not part of a name like `_cache`)
      pattern: /(?<![\w])_(?![\w])/,
      meanings: [
        {
          title: "Discard `_`",
          explanation:
            "A placeholder for a value you don't care about. In a switch expression, `_` matches anything (the default case). Also used for unused `out` values and lambda parameters.",
          example: `_ => "Unknown",                     // default arm\nint.TryParse(text, out _);           // ignore the result\n_ = SaveAsync();                     // ignore a returned task`,
          docsUrl: `${CSHARP_DOCS}/fundamentals/functional/discards`,
        },
      ],
    },
    {
      pattern: /\basync\b/,
      meanings: [
        {
          title: "`async`",
          explanation:
            "Marks a method as asynchronous so you can use `await` inside it. It usually returns `Task` or `Task<T>`. Avoid `async void`, except for event handlers.",
          example: `public async Task<User> LoadUserAsync(int id)\n{\n  var json = await _http.GetStringAsync($"/users/{id}");\n  return JsonSerializer.Deserialize<User>(json)!;\n}`,
          docsUrl: `${KEYWORDS}/async`,
        },
      ],
    },
    {
      pattern: /\bawait\b/,
      meanings: [
        {
          title: "`await`",
          explanation:
            "Waits for a `Task` to finish without blocking the thread, then gives you its result. If the task failed, `await` throws its exception, so use try/catch.",
          example: `var user = await _repository.FindAsync(id);\nawait Task.Delay(1000);`,
          docsUrl: `${OPERATORS}/await`,
        },
      ],
    },
    {
      // `$"`, `$@"`, `@$"`, `$"""`
      pattern: /\$@?"|@\$"/,
      meanings: [
        {
          title: "Interpolated string `$\"…{x}…\"`",
          explanation:
            "Puts values straight into a string with `{ }`. You can add a format after a colon: `{price:C}`, `{date:yyyy-MM-dd}`, `{ratio:P1}`.",
          example: `string text = $"{name} has {points} points";\nstring price = $"Total: {total:C}";`,
          docsUrl: `${CSHARP_DOCS}/language-reference/tokens/interpolated`,
        },
      ],
    },
    {
      // `@"` but not `$@"` (above)
      pattern: /(?<!\$)@"/,
      meanings: [
        {
          title: "Verbatim string `@\"…\"`",
          explanation:
            "Backslashes are normal characters (handy for Windows paths and regex), and the string can span several lines. Write `\"\"` for a quote.",
          example: `string path = @"C:\\Users\\Anna\\file.txt";\nstring regex = @"\\d+";`,
          docsUrl: `${CSHARP_DOCS}/language-reference/tokens/verbatim`,
        },
      ],
    },
    {
      pattern: /"""/,
      meanings: [
        {
          title: "Raw string literal `\"\"\"`",
          explanation:
            "A string written exactly as it looks, over several lines, with no escaping. Quotes and backslashes are just characters. The indentation of the closing `\"\"\"` decides how much is removed.",
          example: `string json = """\n    {\n      "name": "Anna"\n    }\n    """;`,
          docsUrl: `${CSHARP_DOCS}/language-reference/tokens/raw-string`,
        },
      ],
    },
    {
      // `get;` `set;` `init;` `get {` `get =>`
      pattern: /\b(?:get|set|init)\b(?=\s*(?:;|\{|=>))/,
      meanings: [
        {
          title: "Property `{ get; set; }`",
          explanation:
            "Looks like a field from the outside, but reading runs `get` and assigning runs `set`. `{ get; set; }` alone makes C# create the hidden field for you. `init` can only be set when the object is created.",
          example: `public string Name { get; set; } = "";\npublic int Id { get; init; }\npublic int Age { get; private set; }`,
          docsUrl: `${CSHARP_DOCS}/programming-guide/classes-and-structs/properties`,
        },
      ],
    },
    {
      // `class Admin : User`, `record Point(int X) : IShape`
      pattern: /(?<=\b(?:class|struct|interface|record)\s+\w+(?:<[^>]*>)?(?:\([^)]*\))?\s*):(?!:)/,
      meanings: [
        {
          title: "Inheritance / implements `:`",
          explanation:
            "After a class name, `:` lists the parent class (at most one, first) and the interfaces it implements.",
          example: `public class Admin : User, IComparable<Admin>\n{\n  // has everything User has, plus more\n}`,
          docsUrl: `${CSHARP_DOCS}/fundamentals/object-oriented/inheritance`,
        },
      ],
    },
    {
      // `) : base(` / `) : this(`
      pattern: /(?<=\)\s*):(?=\s*(?:base|this)\s*\()/,
      meanings: [
        {
          title: "Constructor chaining `: base(…)` / `: this(…)`",
          explanation:
            "Runs another constructor first: `base(...)` calls the parent class's constructor, `this(...)` calls another constructor in the same class.",
          example: `public Admin(string name) : base(name)\n{\n  Permissions = new();\n}`,
          docsUrl: `${KEYWORDS}/base`,
        },
      ],
    },
    {
      // `[HttpGet]`, `[Route("api")]`, `[Required, MaxLength(50)]` at the start of a line,
      // or `[FromBody]` before a parameter.
      pattern: /(?<=^\s*|[(,]\s*)\[[A-Z]\w*(?:\([^)]*\))?(?:\s*,\s*[A-Z]\w*(?:\([^)]*\))?)*\]/,
      meanings: [
        {
          title: "Attribute `[Something]`",
          explanation:
            "Attaches extra information to a class, method, property or parameter. Frameworks like ASP.NET Core and test libraries read it and act on it, e.g. `[HttpGet]`, `[Required]`, `[Fact]`.",
          example: `[ApiController]\n[Route("api/users")]\npublic class UsersController : ControllerBase\n{\n  [HttpPost]\n  public IActionResult Create([FromBody] User user) { /* ... */ }\n}`,
          docsUrl: `${CSHARP_DOCS}/advanced-topics/reflection-and-attributes/`,
        },
      ],
    },
    {
      pattern: angleBrackets({ allowedInside: String.raw`\w.<>?,\[\] ` }),
      meanings: [
        {
          title: "Generics `< >`",
          explanation:
            "Fills in which type a class or method works with. `List<string>` is a list of strings, so the compiler stops you from adding anything else. On a method or class name, `<T>` declares a type parameter.",
          example: `var names = new List<string>();\nDictionary<string, int> ages = new();\npublic T First<T>(List<T> items) => items[0];`,
          docsUrl: `${CSHARP_DOCS}/fundamentals/types/generics`,
        },
      ],
    },
    {
      // `where T : ...`, not LINQ `where`
      pattern: /\bwhere\b(?=\s+\w+\s*:)/,
      meanings: [
        {
          title: "Generic constraint `where T : …`",
          explanation:
            "Limits which types `T` can be: `class` (reference type), `struct` (value type), `new()` (has an empty constructor), or a base class / interface it must inherit.",
          example: `public T Create<T>() where T : new() => new T();\npublic void Save<T>(T item) where T : IEntity { /* ... */ }`,
          docsUrl: `${KEYWORDS}/where-generic-type-constraint`,
        },
      ],
    },
    {
      // Parameter / argument modifiers
      pattern: /\b(?:out|ref|params)\b(?=\s+[\w<(@])|(?<=[(,]\s*)in\b(?=\s+[A-Za-z_][\w.<>?,\[\]]*\s+\w)/,
      meanings: [
        {
          title: "Parameter modifiers `out` / `ref` / `in` / `params`",
          explanation:
            "`out`: the method must give the variable a value (used for extra return values). `ref`: the method can read and change the caller's variable. `in`: passed by reference but read-only. `params`: any number of arguments, received as an array.",
          example: `if (int.TryParse(text, out int number)) { /* ... */ }\nvoid Swap(ref int a, ref int b) { (a, b) = (b, a); }\nint Sum(params int[] numbers) => numbers.Sum();`,
          docsUrl: `${KEYWORDS}/method-parameters`,
        },
      ],
    },
    {
      // `foreach (var x in list)` and LINQ `from x in list`
      pattern: /(?<=\bforeach\s*\([^)]*\s)in\b|(?<=\bfrom\s+\w+\s+)in\b/,
      meanings: [
        {
          title: "`in` (foreach / LINQ)",
          explanation:
            "Read as \"each item in this collection\". In `foreach`, the loop runs once per item. In a LINQ query (`from x in list`), it names the collection to query.",
          example: `foreach (var name in names)\n{\n  Console.WriteLine(name);\n}`,
          docsUrl: `${CSHARP_DOCS}/language-reference/statements/iteration-statements#the-foreach-statement`,
        },
      ],
    },
    {
      // `from x in`, and query keywords on a line with `from ... in` or at the start of a line
      pattern: /\bfrom\b(?=\s+\w+\s+in\b)|(?<=\bfrom\s+\w+\s+in\b.*|^\s*)\b(?:where|select|orderby|group|join|let)\b(?!\s+\w+\s*:)/,
      meanings: [
        {
          title: "LINQ query syntax `from … where … select`",
          explanation:
            "Queries a collection in an SQL-like way. The compiler turns it into method calls like `.Where()` and `.Select()`, which you can also write directly.",
          example: `var adults = from u in users\n             where u.Age >= 18\n             orderby u.Name\n             select u.Name;\n// same as: users.Where(u => u.Age >= 18).OrderBy(u => u.Name).Select(u => u.Name)`,
          docsUrl: `${CSHARP_DOCS}/linq/get-started/query-expression-basics`,
        },
      ],
    },
    {
      // `using System;`, `using static Math;`, `using Alias = Type;`, `global using`
      pattern: /(?<=^\s*(?:global\s+)?)using\b(?=\s+(?:static\s+)?[\w.]+\s*(?:;|=))/,
      meanings: [
        {
          title: "`using` directive",
          explanation:
            "At the top of a file: lets you use the types in a namespace without writing its full name. `using static` imports a class's static members. `using X = Y;` gives a type a short alias.",
          example: `using System.Text.Json;\nusing static System.Math;   // Sqrt(2) instead of Math.Sqrt(2)\nusing Scores = System.Collections.Generic.Dictionary<string, int>;`,
          docsUrl: `${KEYWORDS}/using-directive`,
        },
      ],
    },
    {
      // `using (...)`, `using var x = ...`, `using Stream s = ...`
      pattern: /\busing\b(?=\s*\(|\s+\S+\s+\w+\s*=)/,
      meanings: [
        {
          title: "`using` statement / declaration",
          explanation:
            "Makes sure an object that holds a resource (file, connection, stream) is disposed when you're done, even if an exception is thrown. `using var` disposes it at the end of the current block.",
          example: `using var file = File.OpenRead(path);  // disposed at end of method\nusing (var client = new HttpClient())\n{\n  /* ... */\n}`,
          docsUrl: `${CSHARP_DOCS}/language-reference/statements/using`,
        },
      ],
    },
    {
      pattern: /\bvar\b(?=\s+[A-Za-z_@(])/,
      meanings: [
        {
          title: "`var`",
          explanation:
            "Lets the compiler work out a local variable's type from the value. The type is still fixed when compiling, it just saves typing.",
          example: `var names = new List<string>();   // List<string>\nvar (x, y) = GetPosition();       // deconstruct a tuple`,
          docsUrl: `${CSHARP_DOCS}/language-reference/statements/declarations#implicitly-typed-local-variables`,
        },
      ],
    },
    {
      pattern: /\bis\b/,
      meanings: [
        {
          title: "`is` (type and pattern check)",
          explanation:
            "Checks if a value matches a type or pattern. With a name after the type, you also get the value already cast. `is null` / `is not null` is the recommended null check.",
          example: `if (shape is Circle c) { Console.WriteLine(c.Radius); }\nif (user is not null) { /* ... */ }\nif (age is >= 13 and <= 19) { /* teenager */ }`,
          docsUrl: `${OPERATORS}/is`,
        },
      ],
    },
    {
      pattern: /\bas\b/,
      meanings: [
        {
          title: "`as` (safe cast)",
          explanation:
            "Converts to a type if possible, otherwise gives `null` instead of throwing. Only works with reference and nullable types.",
          example: `var circle = shape as Circle;\nif (circle != null) { /* ... */ }`,
          docsUrl: `${OPERATORS}/type-testing-and-cast#as-operator`,
        },
      ],
    },
    {
      pattern: /\bnameof\b/,
      meanings: [
        {
          title: "`nameof`",
          explanation:
            "Gives the name of a variable, type or member as a string, checked by the compiler. If you rename the variable, the string follows along.",
          example: `throw new ArgumentNullException(nameof(user));  // "user"`,
          docsUrl: `${OPERATORS}/nameof`,
        },
      ],
    },
    {
      pattern: /\bdefault\b/,
      meanings: [
        {
          title: "`default`",
          explanation:
            "As a value: the default for a type: `0` for numbers, `false` for bool, `null` for reference types. In a `switch` statement, `default:` runs when no case matches.",
          example: `int count = default;          // 0\nT? FindOrDefault<T>() => default;\nswitch (x) { default: break; }`,
          docsUrl: `${OPERATORS}/default`,
        },
      ],
    },
    {
      pattern: /\brecord\b(?=\s+(?:class\s+|struct\s+)?[A-Z])/,
      meanings: [
        {
          title: "`record`",
          explanation:
            "A type for holding data. C# creates the constructor, properties, value-based `Equals` (two records with the same values are equal) and a readable `ToString`. Use `with` to copy with changes.",
          example: `public record Point(int X, int Y);\n\nvar p = new Point(1, 2);\nvar moved = p with { X = 5 };`,
          docsUrl: `${CSHARP_DOCS}/language-reference/builtin-types/record`,
        },
      ],
    },
    {
      pattern: /\bsealed\b/,
      meanings: [
        {
          title: "`sealed`",
          explanation:
            "A sealed class can't be inherited from. On an override, `sealed` stops subclasses from overriding that method further.",
          example: `public sealed class Settings { /* ... */ }`,
          docsUrl: `${KEYWORDS}/sealed`,
        },
      ],
    },
    {
      pattern: /\b(?:virtual|override|abstract)\b/,
      meanings: [
        {
          title: "`virtual` / `override` / `abstract`",
          explanation:
            "`virtual`: subclasses may replace this method. `override`: replaces a virtual or abstract method from the parent. `abstract`: has no body, subclasses must override it (and the class can't be created with `new`).",
          example: `public abstract class Shape\n{\n  public abstract double Area();\n  public virtual string Describe() => "A shape";\n}\npublic class Circle : Shape\n{\n  public override double Area() => Math.PI * R * R;\n}`,
          docsUrl: `${KEYWORDS}/override`,
        },
      ],
    },
    {
      // `^1` inside `[ ]`
      pattern: /(?<=\[\s*(?:\^?\w*\s*\.\.\s*)?)\^(?=\s*\w)/,
      meanings: [
        {
          title: "Index from end `^`",
          explanation: "Counts from the end of an array or list: `^1` is the last item, `^2` the second to last.",
          example: `int last = scores[^1];\nint secondLast = scores[^2];`,
          docsUrl: `${CSHARP_DOCS}/tutorials/ranges-indexes`,
        },
      ],
    },
    {
      // `..` inside `[ ]`
      pattern: /(?<=\[[^\]]*)\.\.(?=[^\]]*\])/,
      meanings: [
        {
          title: "Range `..`",
          explanation:
            "Takes a slice. `[1..4]` gives items 1, 2 and 3 (the end is not included). Leave out a side to go from the start or to the end: `[..3]`, `[2..]`, `[^2..]`.",
          example: `int[] firstThree = scores[..3];\nstring tail = text[2..];\nvar lastTwo = scores[^2..];`,
          docsUrl: `${CSHARP_DOCS}/tutorials/ranges-indexes`,
        },
      ],
    },
    {
      // `(this string text)` : extension method
      pattern: /(?<=\(\s*)this\b(?=\s+[A-Za-z_])/,
      meanings: [
        {
          title: "Extension method `this`",
          explanation:
            "`this` before the first parameter of a static method adds that method to the type, so you can call it as if it were the type's own method.",
          example: `public static class StringExtensions\n{\n  public static bool IsBlank(this string text) => string.IsNullOrWhiteSpace(text);\n}\n\n"  ".IsBlank();  // true`,
          docsUrl: `${CSHARP_DOCS}/programming-guide/classes-and-structs/extension-methods`,
        },
      ],
    },
  ],
};
