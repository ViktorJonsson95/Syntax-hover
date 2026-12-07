// Plain JavaScript syntax. Used in both .js and .ts files,
// since TypeScript is JavaScript plus types.

import { Category, JS_LANGUAGES, MDN } from "./types";

export const javascriptCategory: Category = {
  id: "javascript",
  languages: JS_LANGUAGES,
  entries: [
    {
      pattern: /\.\.\./,
      meanings: [
        {
          title: "Spread syntax `...`",
          explanation:
            "Spreads the contents of an object or array out into a new one. Properties written after the spread overwrite those from the spread.",
          example: `const merged = { ...defaults, color: "red" };\nconst all = [...listA, ...listB];`,
          docsUrl: `${MDN}/Operators/Spread_syntax`,
        },
        {
          title: "Rest parameter / rest element `...`",
          explanation:
            "Collects the remaining arguments (or remaining properties/elements when destructuring) into an array or object.",
          example: `function sum(...numbers: number[]) {}\nconst { id, ...rest } = user;`,
          docsUrl: `${MDN}/Functions/rest_parameters`,
        },
      ],
    },
    {
      // `{` or `[` right after const/let/var
      pattern: /(?<=\b(?:const|let|var)\s+)[{[]/,
      meanings: [
        {
          title: "Destructuring `{ }` / `[ ]`",
          explanation:
            "Unpacks properties from an object (or items from an array) into separate variables in one line.",
          example: `const { id, name } = user;     // same as: const id = user.id; ...\nconst [first, second] = list;`,
          docsUrl: `${MDN}/Operators/Destructuring`,
        },
      ],
    },
    {
      pattern: /\?\./,
      meanings: [
        {
          title: "Optional chaining `?.`",
          explanation:
            "Reads the property only if the value on the left is not `null`/`undefined`. Otherwise the whole expression becomes `undefined` instead of crashing.",
          example: `const city = user?.address?.city; // undefined if user is missing`,
          docsUrl: `${MDN}/Operators/Optional_chaining`,
        },
      ],
    },
    {
      pattern: /\?\?=/,
      meanings: [
        {
          title: "Nullish coalescing assignment `??=`",
          explanation: "Assigns the right side only if the variable is currently `null` or `undefined`.",
          example: `options.timeout ??= 5000; // set a default if missing`,
          docsUrl: `${MDN}/Operators/Nullish_coalescing_assignment`,
        },
      ],
    },
    {
      pattern: /\?\?/,
      meanings: [
        {
          title: "Nullish coalescing `??`",
          explanation:
            "Uses the right side only if the left side is `null` or `undefined`. Unlike `||`, values like `0` and `\"\"` are kept.",
          example: `const port = config.port ?? 3000;`,
          docsUrl: `${MDN}/Operators/Nullish_coalescing`,
        },
      ],
    },
    {
      pattern: /\|\|=/,
      meanings: [
        {
          title: "Logical OR assignment `||=`",
          explanation: "Assigns the right side only if the variable is currently falsy (`false`, `0`, `\"\"`, `null`, `undefined`).",
          example: `user.displayName ||= "Anonymous";`,
          docsUrl: `${MDN}/Operators/Logical_OR_assignment`,
        },
      ],
    },
    {
      pattern: /&&=/,
      meanings: [
        {
          title: "Logical AND assignment `&&=`",
          explanation: "Assigns the right side only if the variable is currently truthy.",
          example: `user.name &&= user.name.trim();`,
          docsUrl: `${MDN}/Operators/Logical_AND_assignment`,
        },
      ],
    },
    {
      pattern: /\|\|/,
      meanings: [
        {
          title: "Logical OR `||`",
          explanation:
            "True if either side is truthy. Often used for defaults: returns the left side if it is truthy, otherwise the right side. Note: `0` and `\"\"` count as falsy, use `??` if you want to keep them.",
          example: `const name = input || "Anonymous";`,
          docsUrl: `${MDN}/Operators/Logical_OR`,
        },
      ],
    },
    {
      pattern: /&&/,
      meanings: [
        {
          title: "Logical AND `&&`",
          explanation:
            "True if both sides are truthy. Stops early: if the left side is falsy, the right side is never evaluated.",
          example: `if (isLoggedIn && isAdmin) { /* ... */ }\nuser && console.log(user.name);`,
          docsUrl: `${MDN}/Operators/Logical_AND`,
        },
      ],
    },
    {
      pattern: /\?/,
      meanings: [
        {
          title: "Conditional (ternary) operator `? :`",
          explanation: "A short if/else: `condition ? valueIfTrue : valueIfFalse`.",
          example: `const label = isAdmin ? "Admin" : "User";`,
          docsUrl: `${MDN}/Operators/Conditional_operator`,
        },
      ],
    },
    {
      pattern: /=>/,
      meanings: [
        {
          title: "Arrow function `=>`",
          explanation:
            "A shorter way to write a function. Parameters on the left, body on the right. Without `{ }` the expression is returned automatically.",
          example: `const double = (n: number) => n * 2;`,
          docsUrl: `${MDN}/Functions/Arrow_functions`,
        },
      ],
    },
    {
      pattern: /!(?!=)/,
      meanings: [
        {
          title: "Logical NOT `!`",
          explanation:
            "Flips a value to the opposite boolean. `!!value` converts any value to `true`/`false`.",
          example: `if (!isLoggedIn) { redirect(); }`,
          docsUrl: `${MDN}/Operators/Logical_NOT`,
        },
      ],
    },
    {
      pattern: /===|!==/,
      meanings: [
        {
          title: "Strict equality `===` / `!==`",
          explanation:
            "Compares value AND type, without converting anything. This is the one you normally want.",
          example: `1 === 1    // true\n1 === "1"  // false`,
          docsUrl: `${MDN}/Operators/Strict_equality`,
        },
      ],
    },
    {
      pattern: /==|!=/,
      meanings: [
        {
          title: "Loose equality `==` / `!=`",
          explanation:
            "Compares after converting types, which can give surprising results. Prefer `===` unless you have a reason. Common exception: `value == null` checks for both `null` and `undefined`.",
          example: `1 == "1"         // true (!)\nnull == undefined // true`,
          docsUrl: `${MDN}/Operators/Equality`,
        },
      ],
    },
    {
      pattern: /\*\*(?!=)/,
      meanings: [
        {
          title: "Exponentiation `**`",
          explanation: "Raises the left side to the power of the right side.",
          example: `2 ** 3 // 8`,
          docsUrl: `${MDN}/Operators/Exponentiation`,
        },
      ],
    },
    {
      pattern: /(?<=\b(?:import|export)\s+)\*/,
      meanings: [
        {
          title: "Namespace import `import * as`",
          explanation:
            "Imports everything a module exports, collected into one object.",
          example: `import * as fs from "fs";\nfs.readFileSync("file.txt");`,
          docsUrl: `${MDN}/Statements/import`,
        },
      ],
    },
    {
      // `as` on an import/export line, or on a line like `  Injectable as Service,`
      // inside a multi-line import.
      pattern: /(?<=^\s*(?:import|export)\b.*|^\s*[\w$]+\s+)\bas\b/,
      meanings: [
        {
          title: "Rename in import/export `as`",
          explanation: "Gives an imported or exported value a different local name.",
          example: `import { Injectable as Service } from "@nestjs/common";\nimport * as fs from "fs";`,
          docsUrl: `${MDN}/Statements/import`,
        },
      ],
    },
    {
      pattern: /\$\{/,
      meanings: [
        {
          title: "Template literal `${ }`",
          explanation:
            "Inside backtick strings, `${ }` inserts the value of an expression into the string.",
          example: "const url = `${API_URL}/users/${id}`;",
          docsUrl: `${MDN}/Template_literals`,
        },
      ],
    },
    {
      pattern: /\basync\b/,
      meanings: [
        {
          title: "`async` function",
          explanation:
            "Marks a function as asynchronous. It always returns a Promise, and you can use `await` inside it.",
          example: `async function loadUser(id: string) {\n  const res = await fetch(\`/users/\${id}\`);\n  return res.json();\n}`,
          docsUrl: `${MDN}/Statements/async_function`,
        },
      ],
    },
    {
      pattern: /\bawait\b/,
      meanings: [
        {
          title: "`await`",
          explanation:
            "Pauses the async function until the Promise is done, then gives you its value. If the Promise fails, `await` throws, so use try/catch.",
          example: `const user = await usersService.findOne(id);`,
          docsUrl: `${MDN}/Operators/await`,
        },
      ],
    },
    {
      pattern: /\btypeof\b/,
      meanings: [
        {
          title: "`typeof` at runtime (JavaScript)",
          explanation:
            "Returns a string describing the value's type, like `\"string\"` or `\"object\"`.",
          example: `if (typeof value === "string") { /* ... */ }`,
          docsUrl: `${MDN}/Operators/typeof`,
        },
      ],
    },
  ],
};
