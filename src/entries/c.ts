// C syntax. Used in both .c and .cpp files, since C++ contains (almost) all of C.

import { C_LANGUAGES, Category, CPPREF_C } from "./types";

// --- Building blocks for "is this a declaration?" patterns ---------------------
// Shared with cpp.ts. Written as strings so they can be combined into lookbehinds.

// A type name: `int`, `Node`, `std::string`, `std::vector<int>`.
// Never a keyword that starts an expression (`return *p` is not a declaration).
export const TYPE_NAME = String.raw`(?!(?:return|case|goto|else|sizeof|delete|new|throw|do)\b)[A-Za-z_][\w:]*(?:<[^<>]*>)?`;

// Words that can come before the type: `static const unsigned long`, `struct Node`.
export const QUALIFIERS = String.raw`(?:(?:const|static|extern|inline|volatile|unsigned|signed|long|short|struct|enum|union|class)\s+)*`;

// A type at the start of a declaration: start of line, or right after `(`, `,`, `;` or `{`.
export const DECLARED_TYPE = String.raw`(?:^|[(,;{])\s*${QUALIFIERS}${TYPE_NAME}`;

// Where an operand can start: start of line or after an operator / `(` / `return`.
// Used to tell `*p` (dereference) from `a*p` (multiplication).
const OPERAND_START = String.raw`(?:^|[=(,;{}!~+\-<>?:\[|]|\breturn)\s*`;

// What can follow a `*` in a declaration: more stars, then a name and `;` `=` `,` `)` `[` `(`,
// or nothing (`(int*)` cast, unnamed parameter).
const AFTER_POINTER = String.raw`(?:\s*\*)*\s*(?:const\s+)?(?:[A-Za-z_]\w*\s*[;=,)\[(]|[,)])`;

// Pointer declaration `*`. The star must touch the type (`int* p`) or the name (`int *p`).
// `a * b`, with spaces on both sides, is multiplication.
const POINTER_DECLARATION = new RegExp(
  String.raw`(?<=${DECLARED_TYPE}(?:\s*\*)*\s*)\*(?=(?!\s)${AFTER_POINTER})` +
    String.raw`|(?<=${DECLARED_TYPE}(?:\s*\*)*)\*(?=${AFTER_POINTER})`,
);

// Words that show a `<<` / `>>` is C++ stream output/input, not a bit shift.
// Used here to exclude them, and in cpp.ts to match them.
export const STREAM_WORDS = String.raw`\b(?:std::)?(?:cout|cerr|clog|cin|endl|os|is|\w+stream)\b`;

export const cCategory: Category = {
  id: "c",
  languages: C_LANGUAGES,
  entries: [
    {
      pattern: POINTER_DECLARATION,
      meanings: [
        {
          title: "Pointer declaration `*`",
          explanation:
            "Declares a pointer: a variable that holds a memory address instead of a value. `int *p` means \"p points to an int\". Where the space goes (`int* p` or `int *p`) doesn't matter.",
          example: `int count = 5;\nint *p = &count;   // p holds the address of count\nchar **argv;       // pointer to a pointer`,
          docsUrl: `${CPPREF_C}/language/pointer`,
        },
      ],
    },
    {
      // `*` directly in front of a name or `(`, where an operand can start.
      pattern: new RegExp(String.raw`(?<=${OPERAND_START})\*(?=\s*[A-Za-z_(*])`),
      meanings: [
        {
          title: "Dereference `*`",
          explanation:
            "Follows a pointer to the value it points to. `*p` reads that value, `*p = 10` changes it.",
          example: `int count = 5;\nint *p = &count;\n*p = 10;           // count is now 10\nprintf("%d", *p);  // 10`,
          docsUrl: `${CPPREF_C}/language/operator_member_access#Dereference`,
        },
      ],
    },
    {
      // `&` directly in front of a name, where an operand can start (not `a & b`, not `&&`).
      pattern: new RegExp(String.raw`(?<=${OPERAND_START})&(?=\s*[A-Za-z_(*])`),
      meanings: [
        {
          title: "Address-of `&`",
          explanation:
            "Gives the memory address of a variable, so you get a pointer to it. Often used to let a function change your variable, like `scanf` does.",
          example: `int count = 5;\nint *p = &count;\nscanf("%d", &count);  // scanf writes into count`,
          docsUrl: `${CPPREF_C}/language/operator_member_access#Address_of`,
        },
      ],
    },
    {
      // Not after `) ` : that is a C++ trailing return type, see cpp.ts.
      pattern: /(?<!\)\s+)->/,
      meanings: [
        {
          title: "Member access through a pointer `->`",
          explanation:
            "Reads a field of a struct (or class) that you have a pointer to. `p->x` is short for `(*p).x`.",
          example: `struct Point *p = &origin;\np->x = 0;     // same as (*p).x = 0`,
          docsUrl: `${CPPREF_C}/language/operator_member_access#Member_access_through_pointer`,
        },
      ],
    },
    {
      // `name[10]` right after a type at the start of a declaration.
      pattern: new RegExp(String.raw`(?<=${DECLARED_TYPE}\s+(?:\*\s*)*[A-Za-z_]\w*\s*)\[[^\]]*\]`),
      meanings: [
        {
          title: "Array declaration `[ ]`",
          explanation:
            "Declares an array: a fixed number of values of the same type, stored next to each other. The number is the size. Empty `[]` lets the compiler count the initial values (or, as a parameter, means a pointer).",
          example: `int scores[5];               // 5 ints\nchar name[] = "Anna";        // size 5, incl. '\\0'\nint main(int argc, char *argv[])`,
          docsUrl: `${CPPREF_C}/language/array`,
        },
      ],
    },
    {
      pattern: /(?<=^\s*)#\s*include\b/,
      meanings: [
        {
          title: "`#include`",
          explanation:
            "Copies the contents of another file (usually a header) into this one before compiling. `<...>` searches the system/library folders, `\"...\"` searches next to your own file first.",
          example: `#include <stdio.h>     // standard library\n#include "player.h"    // your own header`,
          docsUrl: `${CPPREF_C}/preprocessor/include`,
        },
      ],
    },
    {
      pattern: /(?<=^\s*)#\s*define\b/,
      meanings: [
        {
          title: "Macro `#define`",
          explanation:
            "Defines a name that the preprocessor replaces with text before compiling. With parentheses it works like a function, but it is plain text replacement, so wrap arguments in `( )`.",
          example: `#define MAX_PLAYERS 4\n#define SQUARE(x) ((x) * (x))`,
          docsUrl: `${CPPREF_C}/preprocessor/replace`,
        },
      ],
    },
    {
      pattern: /(?<=^\s*)#\s*(?:ifndef|ifdef|if|elif|else|endif)\b/,
      meanings: [
        {
          title: "Conditional compilation `#if` / `#ifdef` / `#ifndef` / `#endif`",
          explanation:
            "Includes or skips code before compiling, depending on a macro. `#ifndef X` + `#define X` + `#endif` around a header is an \"include guard\" that stops it from being included twice.",
          example: `#ifndef PLAYER_H\n#define PLAYER_H\n/* ... header contents ... */\n#endif`,
          docsUrl: `${CPPREF_C}/preprocessor/conditional`,
        },
      ],
    },
    {
      pattern: /(?<=^\s*)#\s*pragma\b/,
      meanings: [
        {
          title: "`#pragma`",
          explanation:
            "An instruction to the compiler. The most common one, `#pragma once`, is a shorter include guard: the header is only included once.",
          example: `#pragma once`,
          docsUrl: `${CPPREF_C}/preprocessor/impl`,
        },
      ],
    },
    {
      pattern: /\bstruct\b/,
      meanings: [
        {
          title: "`struct`",
          explanation:
            "Groups several values (fields) into one type. In C you write `struct Name` when using it, unless you give it a short name with `typedef`.",
          example: `struct Point {\n  int x;\n  int y;\n};\nstruct Point origin = { 0, 0 };`,
          docsUrl: `${CPPREF_C}/language/struct`,
        },
      ],
    },
    {
      pattern: /\bunion\b/,
      meanings: [
        {
          title: "`union`",
          explanation:
            "Like a struct, but all fields share the same memory, so only one of them holds a value at a time. Its size is the size of the biggest field.",
          example: `union Value {\n  int i;\n  float f;\n};`,
          docsUrl: `${CPPREF_C}/language/union`,
        },
      ],
    },
    {
      pattern: /\btypedef\b/,
      meanings: [
        {
          title: "`typedef`",
          explanation:
            "Gives an existing type a new name. Often used so you can write `Point` instead of `struct Point`.",
          example: `typedef struct {\n  int x, y;\n} Point;\n\nPoint origin = { 0, 0 };`,
          docsUrl: `${CPPREF_C}/language/typedef`,
        },
      ],
    },
    {
      pattern: /\benum\b/,
      meanings: [
        {
          title: "`enum`",
          explanation:
            "A list of named integer constants. Unless you give values, they count up from 0.",
          example: `enum Color { RED, GREEN, BLUE };  // 0, 1, 2\nenum Color c = GREEN;`,
          docsUrl: `${CPPREF_C}/language/enum`,
        },
      ],
    },
    {
      pattern: /\bsizeof\b/,
      meanings: [
        {
          title: "`sizeof`",
          explanation:
            "The size in bytes of a type or variable, worked out when compiling. Common with `malloc` and to count the items in an array.",
          example: `int *list = malloc(10 * sizeof(int));\nint count = sizeof(scores) / sizeof(scores[0]);`,
          docsUrl: `${CPPREF_C}/language/sizeof`,
        },
      ],
    },
    {
      // Not after `)`: that is a C++ const member function, see cpp.ts.
      pattern: /(?<!\)\s*)\bconst\b/,
      meanings: [
        {
          title: "`const`",
          explanation:
            "The value can't be changed after it is set. With pointers, read right to left: `const int *p` = pointer to a constant int, `int *const p` = constant pointer to an int.",
          example: `const int MAX = 10;\nvoid print(const char *text);  // promises not to change text`,
          docsUrl: `${CPPREF_C}/language/const`,
        },
      ],
    },
    {
      pattern: /\bstatic\b/,
      meanings: [
        {
          title: "`static` (C)",
          explanation:
            "Inside a function: the variable keeps its value between calls. Outside functions: the variable or function is only visible in this file.",
          example: `int next_id(void) {\n  static int id = 0;  // remembered between calls\n  return ++id;\n}\nstatic void helper(void) {}  // only in this file`,
          docsUrl: `${CPPREF_C}/language/storage_duration`,
        },
      ],
    },
    {
      pattern: /\bextern\b/,
      meanings: [
        {
          title: "`extern`",
          explanation:
            "Says that a variable exists but is defined in another file. Usually written in a header, with the real definition in one .c file.",
          example: `// config.h\nextern int max_players;\n// config.c\nint max_players = 4;`,
          docsUrl: `${CPPREF_C}/language/storage_duration`,
        },
      ],
    },
    {
      pattern: /\b(?:unsigned|signed)\b/,
      meanings: [
        {
          title: "`unsigned` / `signed`",
          explanation:
            "`unsigned` integers can't be negative, but can go twice as high. `signed` (the default for `int`) allows negative numbers.",
          example: `unsigned int count = 0;  // 0 to about 4 billion\nsigned char offset = -5;`,
          docsUrl: `${CPPREF_C}/language/arithmetic_types`,
        },
      ],
    },
    {
      pattern: /\bNULL\b/,
      meanings: [
        {
          title: "`NULL`",
          explanation:
            "A pointer that points to nothing. Check for it before dereferencing, for example after `malloc` or when a search finds nothing. In C++, prefer `nullptr`.",
          example: `int *list = malloc(100 * sizeof(int));\nif (list == NULL) {\n  return 1;  // out of memory\n}`,
          docsUrl: `${CPPREF_C}/types/NULL`,
        },
      ],
    },
    {
      pattern: /\+\+|--/,
      meanings: [
        {
          title: "Increment / decrement `++` / `--`",
          explanation:
            "Adds or subtracts 1. `i++` gives the old value and then increments, `++i` increments first and gives the new value.",
          example: `int i = 5;\nint a = i++;  // a = 5, i = 6\nint b = ++i;  // b = 7, i = 7`,
          docsUrl: `${CPPREF_C}/language/operator_incdec`,
        },
      ],
    },
    {
      // Spaces around, and not C++ stream output/input (see cpp.ts).
      pattern: new RegExp(
        String.raw`(?<=\s)(?<!${STREAM_WORDS}.*)(?<!^\s*)(?:<<|>>)(?=\s)(?!\s*(?:["']|${STREAM_WORDS}))`,
      ),
      meanings: [
        {
          title: "Bit shift `<<` / `>>`",
          explanation:
            "Moves the bits of a number left or right. `x << n` is the same as multiplying by 2ⁿ, `x >> n` dividing by 2ⁿ (for positive numbers).",
          example: `int flags = 1 << 3;   // 8 (binary 1000)\nint half  = 16 >> 1;  // 8`,
          docsUrl: `${CPPREF_C}/language/operator_arithmetic#Shift_operators`,
        },
      ],
    },
    {
      pattern: /\?/,
      meanings: [
        {
          title: "Conditional (ternary) operator `? :`",
          explanation: "A short if/else: `condition ? valueIfTrue : valueIfFalse`.",
          example: `int max = a > b ? a : b;`,
          docsUrl: `${CPPREF_C}/language/operator_other#Conditional_operator`,
        },
      ],
    },
    {
      // `%d`, `%5.2f`, `%s` ... only inside a string (an odd number of `"` before it).
      pattern: /(?<=^[^"]*"(?:[^"]*"[^"]*")*[^"]*)%[-+ #0]*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|h|ll|l|z|j|t|L)?[diouxXeEfFgGaAcspn%]/,
      meanings: [
        {
          title: "Format specifier `%d` / `%s` / `%f` …",
          explanation:
            "In `printf`/`scanf` strings, `%` marks where a value goes. `%d` int, `%f` float/double, `%s` string, `%c` char, `%p` pointer, `%%` a percent sign. A number in between sets width or decimals: `%5.2f`.",
          example: `printf("%s has %d points\\n", name, points);\nprintf("%.2f\\n", 3.14159);  // 3.14`,
          docsUrl: `${CPPREF_C}/io/fprintf`,
        },
      ],
    },
    {
      // Backslash escapes, normally inside string or char literals.
      pattern: /\\(?:[ntr0\\'"abfv?]|x[0-9A-Fa-f]+)/,
      meanings: [
        {
          title: "Escape sequence `\\n` / `\\t` / `\\0` …",
          explanation:
            "A backslash makes the next character special inside a string or char. `\\n` new line, `\\t` tab, `\\0` the null character that ends every C string, `\\\\` a backslash, `\\\"` a quote.",
          example: `printf("Name:\\t%s\\n", name);\nchar end = '\\0';`,
          docsUrl: `${CPPREF_C}/language/escape`,
        },
      ],
    },
    {
      pattern: /\.\.\./,
      meanings: [
        {
          title: "Variadic arguments `...`",
          explanation:
            "The function takes any number of extra arguments, like `printf`. In C you read them with `va_start`/`va_arg` from `<stdarg.h>`. In C++ templates, `...` is also a parameter pack.",
          example: `int printf(const char *format, ...);\n\ntemplate <typename... Args>   // C++\nvoid log(Args... args);`,
          docsUrl: `${CPPREF_C}/language/variadic`,
        },
      ],
    },
  ],
};
