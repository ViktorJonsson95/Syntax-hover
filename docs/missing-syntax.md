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

## Known wrong hovers

Places where a hover shows, but with the wrong meaning. All come from matching one
line of text at a time.

- `f(a*b)` (multiplication without spaces, inside parentheses) shows "Pointer declaration".
- `if (a&&b)` (no spaces) in C++ shows "Rvalue reference".
- `a * b;` alone on a line is fine, but `Type * name;` with spaces on both sides is *not* recognised as a pointer declaration.
- `static` in a C++ file always shows both meanings (C and class member), since one line can't tell if it's inside a class.
- `<<` / `>>` is a stream only if the line mentions `cout`, `cin`, `cerr`, `clog`, `endl`, `os`, `is` or `…stream`, starts with `<<`, or is followed by a string. Otherwise it is shown as a bit shift.
- Format specifiers (`%d`) are found by counting `"` on the line, so escaped quotes `\"` can confuse it.
