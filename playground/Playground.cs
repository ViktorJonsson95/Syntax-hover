// Hover playground for C# (.cs).
// Hover the symbol named in each comment. Comment lines never trigger a hover,
// so the hints below are safe to hover too (nothing should happen).
// The code is just for hovering, it is not meant to compile.

// ============================================================
// USING AND ATTRIBUTES
// ============================================================

// Hover `using` → using directive
using System.Text.Json;
using static System.Math;
using Scores = System.Collections.Generic.Dictionary<string, int>;

// Hover `[ApiController]`, `[Route(...)]`, `[FromBody]` → attributes
// Hover `:` after the class name → inheritance
[ApiController]
[Route("api/users")]
public class UsersController : ControllerBase
{
    [HttpPost]
    public IActionResult Create([FromBody] User user) {}
}

// ============================================================
// NULL HANDLING
// ============================================================

// Hover `?` after the type → nullable. Hover `?.` → null-conditional
string? city = user?.Address?.City;
int? age = null;

// Hover `??`, `??=`
string name = input ?? "Anonymous";
options.Timeout ??= 5000;

// Hover `!` → null-forgiving
string nickname = user.Nickname!;

// Hover `?` → ternary (spaces around it)
string label = isAdmin ? "Admin" : "User";

// ============================================================
// CLASSES AND PROPERTIES
// ============================================================

// Hover `record`
public record Point(int X, int Y);

// Hover `sealed`, `abstract`, `virtual`, `override`
public sealed class Settings {}
public abstract class Shape
{
    public abstract double Area();
    public virtual string Describe() => "A shape";
}

// Hover `get`, `set`, `init` → properties
public class Player
{
    public string Name { get; set; } = "";
    public int Id { get; init; }

    // Hover `=>` → expression-bodied member
    public int Score => Points * 2;

    // Hover `:` before `base` → constructor chaining
    public Player(string name) : base(name) {}
}

// ============================================================
// GENERICS
// ============================================================

// Hover `<` / `>` → generics. Hover `where` → generic constraint
var names = new List<string>();
public T Create<T>() where T : new() => new T();

// ============================================================
// METHODS AND PARAMETERS
// ============================================================

// Hover `async`, `await`
public async Task<User> LoadUserAsync(int id)
{
    var json = await _http.GetStringAsync(url);
}

// Hover `out`, `ref`, `params`, `in`
if (int.TryParse(text, out int number)) {}
void Swap(ref int a, ref int b) {}
int Sum(params int[] numbers) => numbers.Sum();
double Length(in Vector v) => v.Length;

// Hover `this` → extension method
public static bool IsBlank(this string text) => string.IsNullOrWhiteSpace(text);

// ============================================================
// EXPRESSIONS
// ============================================================

// Hover `=>` → lambda
var adults = users.Where(u => u.Age >= 18);

// Hover `switch` → switch expression. Hover `=>` → switch arm. Hover `_` → discard
string grade = score switch
{
    >= 90 => "Great",
    Circle c => "Circle",
    _ => "Try again",
};

// Hover `is`, `as`, `nameof`, `default`, `var`
if (shape is Circle c) {}
var circle = shape as Circle;
throw new ArgumentNullException(nameof(user));
int count = default;

// Hover `$"` → interpolated. Hover `@"` → verbatim. Hover `"""` → raw string
string text = $"{name} has {points} points";
string path = @"C:\Users\Anna";
string json = """
    { "name": "Anna" }
    """;

// Hover `^` → index from end. Hover `..` → range
int last = scores[^1];
int[] firstThree = scores[..3];

// Hover `in` → foreach
foreach (var player in players) {}

// Hover `from`, `in`, `where`, `orderby`, `select` → LINQ query
var adultNames = from u in users
                 where u.Age >= 18
                 orderby u.Name
                 select u.Name;

// Hover `using` → using declaration
using var file = File.OpenRead(path);

// ============================================================
// SHOULD NOT TRIGGER (nothing, or only VS Code's normal hover)
// ============================================================

// Hover `<` → comparison, not generics
if (a < b && c > d) {}

// Hover `!` → logical NOT, not null-forgiving
if (!isReady) {}

// Hover `[0]` → indexing, not an attribute
int first = scores[0];

// Hover `switch` → a switch statement, not an expression
switch (day) {}
