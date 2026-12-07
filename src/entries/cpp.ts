// C++-only syntax. Never shown in .c files. All C entries (c.ts) are used in .cpp too.

import { DECLARED_TYPE, STREAM_WORDS } from "./c";
import { Category, CPP_LANGUAGES, CPPREF_CPP } from "./types";

// What can follow `&` / `&&` in a declaration: a name and `;` `=` `,` `)` `[` `(` `:`,
// or nothing (`(Foo&)` cast, unnamed parameter).
const AFTER_REFERENCE = String.raw`\s*(?:[A-Za-z_]\w*\s*[;=,)\[(:]|[,)])`;

// `&` / `&&` after a type. Like pointers, it must touch the type or the name,
// so `a & b` and `a && b` (spaces on both sides) are not matched.
function referencePattern(symbol: string): RegExp {
  return new RegExp(
    String.raw`(?<=${DECLARED_TYPE}\s*)${symbol}(?=(?!\s)${AFTER_REFERENCE})` +
      String.raw`|(?<=${DECLARED_TYPE})${symbol}(?=${AFTER_REFERENCE})`,
  );
}

// Characters allowed between template angle brackets: `<std::string, int>`, `<void(int)>`.
// `&`, `|` and `=` are left out so `a<b && c>d` is not mistaken for a template.
const TEMPLATE_ARGUMENTS = String.raw`[\w:<>*(), ]*`;
// `vector<` or `template <`, but not `#include <`.
const BEFORE_TEMPLATE_OPEN = String.raw`(?<!#\s*include\s*)(?<=\b(?:template\s*|[A-Za-z_]\w*))`;

// After `)` and optional `const` / `noexcept` at the end of a function head.
const AFTER_FUNCTION_HEAD = String.raw`\)\s*(?:const\s*)?(?:noexcept\s*)?`;

export const cppCategory: Category = {
  id: "cpp",
  languages: CPP_LANGUAGES,
  entries: [
    {
      pattern: /::/,
      meanings: [
        {
          title: "Scope resolution `::`",
          explanation:
            "Picks a name from inside a namespace or class. `std::cout` is `cout` from the `std` namespace, `Player::count` is a static member of `Player`. Also used to define member functions outside the class.",
          example: `std::string name = "Anna";\nint Player::count = 0;\nvoid Player::move() { /* ... */ }`,
          docsUrl: `${CPPREF_CPP}/language/qualified_lookup`,
        },
      ],
    },
    {
      pattern: referencePattern("&(?!&)"),
      meanings: [
        {
          title: "Reference `&`",
          explanation:
            "Declares a reference: another name for an existing variable, not a copy. Changing the reference changes the original. `const T&` is the usual way to pass big objects without copying them.",
          example: `void addPoints(Player& p) { p.score += 10; }  // changes the caller's player\nvoid print(const std::string& text);          // no copy, can't change it\nfor (auto& item : items) { /* ... */ }`,
          docsUrl: `${CPPREF_CPP}/language/reference`,
        },
      ],
    },
    {
      pattern: referencePattern("&&"),
      meanings: [
        {
          title: "Rvalue reference `&&`",
          explanation:
            "A reference to a temporary value that is about to disappear, so its contents can be moved instead of copied (move semantics). In a template (`T&&`) or with `auto&&`, it is a \"forwarding reference\" that accepts anything.",
          example: `void take(std::string&& text);  // can steal text's contents\ntake(std::move(name));\n\ntemplate <typename T>\nvoid wrap(T&& value);           // forwarding reference`,
          docsUrl: `${CPPREF_CPP}/language/reference#Rvalue_references`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`${BEFORE_TEMPLATE_OPEN}<(?=${TEMPLATE_ARGUMENTS}>)`),
      meanings: [
        {
          title: "Template arguments `< >`",
          explanation:
            "Fills in the types (or values) a template should use. `std::vector<int>` is a vector of ints. After `template`, the brackets list the template's own parameters instead.",
          example: `std::vector<int> scores;\nstd::map<std::string, int> ages;\ntemplate <typename T> T biggest(T a, T b);`,
          docsUrl: `${CPPREF_CPP}/language/templates`,
        },
      ],
    },
    {
      pattern: new RegExp(
        String.raw`(?<!#\s*include\s*${TEMPLATE_ARGUMENTS})(?<=\b(?:template\s*|[A-Za-z_]\w*)<${TEMPLATE_ARGUMENTS})>`,
      ),
      meanings: [
        {
          title: "Template arguments `< >`",
          explanation:
            "Fills in the types (or values) a template should use. `std::vector<int>` is a vector of ints. After `template`, the brackets list the template's own parameters instead.",
          example: `std::vector<int> scores;\nstd::map<std::string, int> ages;\ntemplate <typename T> T biggest(T a, T b);`,
          docsUrl: `${CPPREF_CPP}/language/templates`,
        },
      ],
    },
    {
      pattern: /\btemplate\b/,
      meanings: [
        {
          title: "`template`",
          explanation:
            "Writes a function or class once for any type. The compiler creates a real version for each type you use it with.",
          example: `template <typename T>\nT biggest(T a, T b) {\n  return a > b ? a : b;\n}\nbiggest(3, 7);      // T = int\nbiggest(2.5, 1.0);  // T = double`,
          docsUrl: `${CPPREF_CPP}/language/templates`,
        },
      ],
    },
    {
      pattern: /\btypename\b/,
      meanings: [
        {
          title: "`typename`",
          explanation:
            "In `template <typename T>`, declares a type parameter (`class` means the same there). Inside templates, it also tells the compiler that a dependent name like `T::value_type` is a type.",
          example: `template <typename T>\nvoid printAll(const std::vector<T>& items);`,
          docsUrl: `${CPPREF_CPP}/language/template_parameters`,
        },
      ],
    },
    {
      pattern: /\bauto\b/,
      meanings: [
        {
          title: "`auto`",
          explanation:
            "Lets the compiler work out the type from the value. The type is still fixed when compiling, it just saves typing. Use `auto&` or `const auto&` to avoid copies.",
          example: `auto count = 5;                  // int\nauto it = names.begin();          // std::vector<std::string>::iterator\nfor (const auto& name : names) {}`,
          docsUrl: `${CPPREF_CPP}/language/auto`,
        },
      ],
    },
    {
      pattern: /\bnullptr\b/,
      meanings: [
        {
          title: "`nullptr`",
          explanation:
            "A pointer that points to nothing. Use it instead of `NULL` or `0` in C++: it is a real pointer type, so it can't be mixed up with the number 0.",
          example: `Player* target = nullptr;\nif (target != nullptr) { target->hit(); }`,
          docsUrl: `${CPPREF_CPP}/language/nullptr`,
        },
      ],
    },
    {
      pattern: /\bnew\b/,
      meanings: [
        {
          title: "`new`",
          explanation:
            "Creates an object on the heap and gives you a pointer to it. Every `new` needs a matching `delete`. Modern C++ prefers `std::make_unique` / `std::make_shared`, which delete automatically.",
          example: `Player* p = new Player("Anna");\ndelete p;\n\nauto p2 = std::make_unique<Player>("Erik");  // no delete needed`,
          docsUrl: `${CPPREF_CPP}/language/new`,
        },
      ],
    },
    {
      // Not `= delete` (see below).
      pattern: /(?<!=\s*)\bdelete\b(?:\s*\[\])?/,
      meanings: [
        {
          title: "`delete` / `delete[]`",
          explanation:
            "Frees an object created with `new`. Use `delete[]` for arrays created with `new[]`. Forgetting it leaks memory, doing it twice crashes.",
          example: `Player* p = new Player();\ndelete p;\n\nint* scores = new int[10];\ndelete[] scores;`,
          docsUrl: `${CPPREF_CPP}/language/delete`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<=${AFTER_FUNCTION_HEAD}=\s*)\b(?:delete|default)\b(?=\s*;)`),
      meanings: [
        {
          title: "`= delete` / `= default`",
          explanation:
            "`= delete` forbids a function, for example to make a class impossible to copy. `= default` asks the compiler to write the normal version for you.",
          example: `class Window {\npublic:\n  Window() = default;\n  Window(const Window&) = delete;  // can't be copied\n};`,
          docsUrl: `${CPPREF_CPP}/language/function#Function_definition`,
        },
      ],
    },
    {
      pattern: /(?<=^\s*)(?:public|private|protected)\s*:(?!:)/,
      meanings: [
        {
          title: "Access specifier `public:` / `private:` / `protected:`",
          explanation:
            "Everything below it, until the next specifier, gets that access. `public`: everyone. `private`: only this class. `protected`: this class and subclasses. A `class` starts as private, a `struct` as public.",
          example: `class Account {\npublic:\n  void deposit(int amount);\nprivate:\n  int balance = 0;\n};`,
          docsUrl: `${CPPREF_CPP}/language/access`,
        },
      ],
    },
    {
      // `class Admin : public User`, `, private Logger`
      pattern: /(?<=(?:[^:]:|,)\s*(?:virtual\s+)?)\b(?:public|private|protected)\b(?=\s+[A-Za-z_])/,
      meanings: [
        {
          title: "Inheritance `: public Base`",
          explanation:
            "The class inherits from `Base`. With `public` (almost always what you want), Base's public members stay public. With `private`/`protected` they become private/protected in the new class.",
          example: `class Admin : public User {\n  // has everything User has, plus more\n};`,
          docsUrl: `${CPPREF_CPP}/language/derived_class`,
        },
      ],
    },
    {
      pattern: /\bvirtual\b/,
      meanings: [
        {
          title: "`virtual`",
          explanation:
            "Lets a subclass replace the method, and the right version is picked at runtime even through a pointer or reference to the base class. A base class with virtual methods should also have a virtual destructor.",
          example: `class Shape {\npublic:\n  virtual double area() const;\n  virtual ~Shape() = default;\n};`,
          docsUrl: `${CPPREF_CPP}/language/virtual`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<=${AFTER_FUNCTION_HEAD})\b(?:override|final)\b`),
      meanings: [
        {
          title: "`override` / `final`",
          explanation:
            "`override` says this method replaces a virtual method in the base class; the compiler gives an error if it doesn't. `final` stops subclasses from overriding it further.",
          example: `class Circle : public Shape {\npublic:\n  double area() const override;\n};`,
          docsUrl: `${CPPREF_CPP}/language/override`,
        },
      ],
    },
    {
      // `= 0;` after a function head
      pattern: new RegExp(String.raw`(?<=${AFTER_FUNCTION_HEAD})=\s*0(?=\s*;)`),
      meanings: [
        {
          title: "Pure virtual function `= 0`",
          explanation:
            "The method has no body here and must be written by subclasses. A class with one is abstract: you can't create objects of it directly.",
          example: `class Shape {\npublic:\n  virtual double area() const = 0;\n};`,
          docsUrl: `${CPPREF_CPP}/language/abstract_class`,
        },
      ],
    },
    {
      // `~Name(` : a destructor
      pattern: /(?<=^\s*(?:virtual\s+)?|::)~(?=[A-Za-z_]\w*\s*\()/,
      meanings: [
        {
          title: "Destructor `~ClassName()`",
          explanation:
            "Runs automatically when the object is destroyed (goes out of scope or is deleted). Used to free resources the object owns, like memory or open files.",
          example: `class File {\npublic:\n  ~File() { fclose(handle); }\n};`,
          docsUrl: `${CPPREF_CPP}/language/destructor`,
        },
      ],
    },
    {
      // `const` after a member function's parameter list
      pattern: /(?<=\)\s*)\bconst\b/,
      meanings: [
        {
          title: "Const member function `) const`",
          explanation:
            "Promises that the method doesn't change the object. Only const methods can be called on a `const` object or through a `const&`.",
          example: `class Player {\npublic:\n  int getScore() const { return score; }\n};`,
          docsUrl: `${CPPREF_CPP}/language/member_functions#member_functions_with_cv-qualifiers`,
        },
      ],
    },
    {
      pattern: /\bstatic\b/,
      meanings: [
        {
          title: "Static class member (C++)",
          explanation:
            "Inside a class: the member belongs to the class itself, shared by all objects. Use it as `ClassName::member`.",
          example: `class Player {\npublic:\n  static int count;\n};\nint Player::count = 0;\nPlayer::count++;`,
          docsUrl: `${CPPREF_CPP}/language/static`,
        },
      ],
    },
    {
      pattern: /\b(?:static|dynamic|const|reinterpret)_cast\b/,
      meanings: [
        {
          title: "C++ casts `static_cast` / `dynamic_cast` …",
          explanation:
            "Converts a value to another type. `static_cast`: normal conversions. `dynamic_cast`: safe downcast in a class hierarchy, checked at runtime. `const_cast` / `reinterpret_cast`: rarely needed and risky.",
          example: `double d = 3.7;\nint i = static_cast<int>(d);  // 3\nauto* c = dynamic_cast<Circle*>(shape);  // nullptr if not a Circle`,
          docsUrl: `${CPPREF_CPP}/language/static_cast`,
        },
      ],
    },
    {
      pattern: /\benum\s+class\b/,
      meanings: [
        {
          title: "`enum class`",
          explanation:
            "A safer enum: values are written with the enum's name (`Color::Red`) and don't turn into ints by themselves.",
          example: `enum class Color { Red, Green, Blue };\nColor c = Color::Green;`,
          docsUrl: `${CPPREF_CPP}/language/enum#Scoped_enumerations`,
        },
      ],
    },
    {
      // `[]`, `[&]`, `[=]`, `[this, &total]` followed by `(`, `{` or `mutable`
      pattern: /(?!\[\d+\])\[[=&\w, ]*\](?=\s*(?:\(|\{|mutable\b))/,
      meanings: [
        {
          title: "Lambda `[ ](…) { }`",
          explanation:
            "A small function written right where it is used. The `[ ]` part (capture list) says which outside variables it can use: `[&]` all by reference, `[=]` all by copy, `[x, &y]` just those.",
          example: `int bonus = 5;\nauto addBonus = [bonus](int score) { return score + bonus; };\nstd::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });`,
          docsUrl: `${CPPREF_CPP}/language/lambda`,
        },
      ],
    },
    {
      // `:` inside `for ( ... )` without `;`
      pattern: /(?<=\bfor\s*\([^;]*[^:\s]\s*):(?!:)(?=[^;]*\))/,
      meanings: [
        {
          title: "Range-based for `for (x : list)`",
          explanation:
            "Loops over every item in a container or array. Use `auto&` to change the items, `const auto&` to avoid copying them.",
          example: `for (const auto& name : names) {\n  std::cout << name << "\\n";\n}`,
          docsUrl: `${CPPREF_CPP}/language/range-for`,
        },
      ],
    },
    {
      // `<<` / `>>` used with streams: cout/cin earlier on the line, at the start
      // of a continued line, or followed by a string / endl.
      pattern: new RegExp(
        String.raw`(?<=${STREAM_WORDS}.*\s|^\s*)(?:<<|>>)(?=\s)` +
          String.raw`|(?<=\s)(?:<<|>>)(?=\s*(?:["']|${STREAM_WORDS}))`,
      ),
      meanings: [
        {
          title: "Stream output / input `<<` / `>>`",
          explanation:
            "`<<` sends values to an output stream like `std::cout` (or a file), `>>` reads values from an input stream like `std::cin`. They can be chained.",
          example: `std::cout << "Score: " << score << "\\n";\nstd::cin >> name;`,
          docsUrl: `${CPPREF_CPP}/io/basic_ostream/operator_ltlt`,
        },
      ],
    },
    {
      // `) -> Type` : trailing return type (functions and lambdas)
      pattern: /(?<=\)\s+(?:const\s+)?(?:noexcept\s+)?)->/,
      meanings: [
        {
          title: "Trailing return type `-> Type`",
          explanation:
            "Writes the return type after the parameters instead of before the name. Common in lambdas and with `auto`.",
          example: `auto add(int a, int b) -> int { return a + b; }\nauto half = [](double x) -> double { return x / 2; };`,
          docsUrl: `${CPPREF_CPP}/language/function`,
        },
      ],
    },
    {
      pattern: /\bnamespace\b/,
      meanings: [
        {
          title: "`namespace`",
          explanation:
            "Groups names under a common prefix, so names from different libraries don't collide. Use the names as `game::Player`.",
          example: `namespace game {\n  class Player {};\n}\ngame::Player p;`,
          docsUrl: `${CPPREF_CPP}/language/namespace`,
        },
      ],
    },
    {
      pattern: /\busing\s+namespace\b/,
      meanings: [
        {
          title: "`using namespace`",
          explanation:
            "Makes every name in the namespace usable without its prefix (`cout` instead of `std::cout`). Fine in small programs, but avoid it in headers since it leaks into every file that includes them.",
          example: `using namespace std;\ncout << "Hi\\n";`,
          docsUrl: `${CPPREF_CPP}/language/namespace#Using-directives`,
        },
      ],
    },
    {
      pattern: /\busing\b(?!\s+namespace\b)/,
      meanings: [
        {
          title: "`using` (alias or declaration)",
          explanation:
            "`using Name = Type;` gives a type a shorter name (like `typedef`). `using std::cout;` makes just that one name usable without its prefix.",
          example: `using Scores = std::map<std::string, int>;\nusing std::cout;`,
          docsUrl: `${CPPREF_CPP}/language/type_alias`,
        },
      ],
    },
    {
      pattern: /\bconstexpr\b/,
      meanings: [
        {
          title: "`constexpr`",
          explanation:
            "The value (or function result) can be computed while compiling. Use it for constants instead of `#define`.",
          example: `constexpr int MAX_PLAYERS = 4;\nconstexpr int square(int x) { return x * x; }`,
          docsUrl: `${CPPREF_CPP}/language/constexpr`,
        },
      ],
    },
    {
      pattern: /\bexplicit\b/,
      meanings: [
        {
          title: "`explicit`",
          explanation:
            "Stops a constructor from being used for automatic conversions, so `Meters m = 5;` is an error and you must write `Meters m(5);`.",
          example: `class Meters {\npublic:\n  explicit Meters(double value);\n};`,
          docsUrl: `${CPPREF_CPP}/language/explicit`,
        },
      ],
    },
    {
      pattern: /\bfriend\b/,
      meanings: [
        {
          title: "`friend`",
          explanation:
            "Gives another function or class access to this class's private members. Often used for `operator<<`.",
          example: `class Player {\n  friend std::ostream& operator<<(std::ostream& os, const Player& p);\n};`,
          docsUrl: `${CPPREF_CPP}/language/friend`,
        },
      ],
    },
    {
      pattern: /\boperator\b/,
      meanings: [
        {
          title: "Operator overloading `operator`",
          explanation:
            "Defines what an operator like `+`, `==` or `<<` does for your own type.",
          example: `Vec2 operator+(const Vec2& a, const Vec2& b) {\n  return { a.x + b.x, a.y + b.y };\n}`,
          docsUrl: `${CPPREF_CPP}/language/operators`,
        },
      ],
    },
    {
      pattern: /\bnoexcept\b/,
      meanings: [
        {
          title: "`noexcept`",
          explanation:
            "Promises that the function never throws an exception. If it does anyway, the program stops. Lets the compiler (and containers like `std::vector`) optimise, especially for move constructors.",
          example: `Buffer(Buffer&& other) noexcept;`,
          docsUrl: `${CPPREF_CPP}/language/noexcept_spec`,
        },
      ],
    },
  ],
};
