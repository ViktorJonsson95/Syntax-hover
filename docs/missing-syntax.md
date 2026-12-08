# Missing syntax

Syntax that has **no** hover yet, per language. The playground files only contain
syntax that works, so this is the list of what's left to add.

When you add one of these, move it out of this list and add it to the playground
and the tests.

## C (`src/entries/c.ts`, also used in C++)

### Same as JavaScript, but not shown in C files

The JavaScript category is only used in JS/TS files, so these have no hover in C.
They could get C versions (with C docs links) in `c.ts`:

- Logical operators `&&`, `||`, `!`
- Comparison `==`, `!=`
- Compound assignment `+=`, `-=`, `*=`, `/=`, `%=`, `&=`, `|=`, `^=`, `<<=`, `>>=`

### C-only syntax

- Modulo `%` (outside strings)
- Bitwise operators `&`, `|`, `^`, `~` (`&` with spaces around is left alone on purpose, so it isn't mistaken for address-of)
- Member access `.` on a struct (`point.x`)
- Indexing `arr[i]` (only array *declarations* are explained)
- Casts `(int)x`, `(float)total / count`
- Function pointers `int (*compare)(const void *, const void *)`
- Designated initializers `{ .x = 1, .y = 2 }`
- Compound literals `(struct Point){ 1, 2 }`
- Bit fields `unsigned int flag : 1;`
- Labels and `goto`
- `switch` / `case` / `default` / `break` fall-through
- Keywords: `volatile`, `register`, `inline`, `restrict`, `_Bool`, `_Static_assert`, `_Generic`, `void` (as "no parameters" / `void *`)
- Macro operators `#` (stringify) and `##` (token pasting), `#undef`, `#error`
- Line continuation `\` at the end of a macro line
- `__attribute__((...))`, `__FILE__`, `__LINE__`
- Char literals `'a'` vs strings `"a"`

## C++ (`src/entries/cpp.ts`)

- `class` / `struct` keyword itself (and the difference: default access)
- `this` and `*this`
- Constructor initializer list `: x(0), y(0)`
- Brace initialization `int x{5};`, `std::vector<int> v{1, 2, 3};`
- Structured bindings `auto [key, value] = pair;`
- Exceptions: `try`, `catch`, `throw`
- `mutable`, `decltype`, `typeid`, `inline` (variables), `consteval`, `constinit`
- `requires` and concepts (`template <std::integral T>`)
- Variadic templates `typename... Args`, `args...` and fold expressions `(args + ...)` (only the C `...` meaning is shown now)
- Attributes `[[nodiscard]]`, `[[maybe_unused]]`
- Spaceship operator `<=>`
- Smart pointers and `std::move` / `std::forward` (these are names, so VS Code's C++ extension usually explains them)
- `co_await`, `co_yield`, `co_return`
- Member pointers `.*` and `->*`
- `operator<<` itself: `<<` right after `operator` gets no hover (only `operator` does)

## Java (`src/entries/java.ts`)

- Logical and comparison operators `&&`, `||`, `!`, `==`, `!=` (and that `==` compares references for objects, use `.equals()`)
- `new`, `this`, `super`
- `abstract`, `interface` / `default` methods, `enum`
- Exceptions: `try`, `catch`, `finally`, `throw` (only `throws` and try-with-resources are explained)
- Access modifiers `public` / `private` / `protected` / package-private
- `synchronized`, `volatile`, `transient`, `native`, `strictfp`
- `import static`, `package`
- Anonymous classes `new Runnable() { ... }`
- Inner / nested / `static` nested classes
- Array syntax `int[]`, `new int[5]`, `{1, 2, 3}`
- Casts `(int) x`, `(String) obj`
- Labeled `break` / `continue`
- `@interface` (declaring your own annotation) and `@FunctionalInterface`
- Record patterns in switch / instanceof (`case Point(int x, int y) ->`)
- `when` guards in switch patterns
- Unicode escapes `A` and other escape sequences in strings
- Char literals `'a'` vs strings `"a"`

## C# (`src/entries/csharp.ts`)

- Logical and comparison operators `&&`, `||`, `!` (logical not), `==`, `!=`
- `new()` (target-typed new) and object/collection initializers `new User { Name = "Anna" }`
- Collection expressions `[1, 2, 3]` and the spread `..` inside them
- `with` expressions for records (`p with { X = 5 }`)
- Tuples `(int x, int y)`, deconstruction `var (a, b) = ...`
- Pattern keywords `and`, `or`, `not` on their own, property patterns `{ Age: > 18 }`, list patterns `[1, .., 3]`
- `yield return`, `yield break`
- `static`, `const`, `readonly`, `required`, `partial`, `internal`
- `delegate`, `event`, `Func<>` / `Action<>`
- `operator`, `implicit`, `explicit`
- `checked`, `unchecked`, `unsafe`, `fixed`, `stackalloc`, `*` pointers
- `lock`, `goto`, `#region` / `#if` and other preprocessor directives
- `try` / `catch` / `finally` / `throw` and exception filters `catch (X e) when (...)`
- Primary constructors `class Point(int x, int y)` (the parameter list itself)
- `typeof`, `sizeof`
- Escape sequences in normal strings (`\n`, `\t`)

## Known wrong hovers

Places where a hover shows, but with the wrong meaning. All come from matching one
line of text at a time.

- `f(a*b)` (multiplication without spaces, inside parentheses) shows "Pointer declaration".
- `if (a&&b)` (no spaces) in C++ shows "Rvalue reference".
- `a * b;` alone on a line is fine, but `Type * name;` with spaces on both sides is *not* recognised as a pointer declaration.
- `static` in a C++ file always shows both meanings (C and class member), since one line can't tell if it's inside a class.
- `<<` / `>>` is a stream only if the line mentions `cout`, `cin`, `cerr`, `clog`, `endl`, `os`, `is` or `…stream`, starts with `<<`, or is followed by a string. Otherwise it is shown as a bit shift.
- Format specifiers (`%d`) are found by counting `"` on the line, so escaped quotes `\"` can confuse it.

### Java

- A switch arm with a `>` in its guard (`case Circle c when c.r() > 10 ->`) shows "Lambda" instead of "Switch arm".

### C#

- `=>` on a member whose name starts with a lowercase letter (not C# convention) shows "Switch expression arm" or "Lambda" instead of "Expression-bodied member".
- A switch arm with a tuple pattern `(1, 2) =>`, or a lambda with a discard parameter `_ => ...`, may show the other meaning.
- A ternary without a space before the `?` (`a? b : c`, `a?b:c`) gets no hover, since a `?` touching a name is treated as a possible nullable type.
- `!` at the end of a word inside a string (`"Hello! there"`) shows "Null-forgiving".
- LINQ keywords (`where`, `select` …) at the start of a line are always treated as a query, even outside one.
