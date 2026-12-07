// TypeScript-only syntax. Never shown in .js/.jsx files.

import { Category, TS_DOCS, TS_LANGUAGES } from "./types";

export const typescriptCategory: Category = {
  id: "typescript",
  languages: TS_LANGUAGES,
  entries: [
    {
      pattern: /\?:/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Optional parameter / property `?:`",
          explanation:
            "The parameter or property may be left out. Its type becomes `Type | undefined`.",
          example: `function greet(name?: string) {}\ninterface User { nickname?: string }`,
          docsUrl: `${TS_DOCS}/2/functions.html#optional-parameters`,
        },
      ],
    },
    {
      // Matches only the `<` and `>` brackets right after a name, e.g. `request<T>`
      // or `Promise<string | null>`. The parts inside the brackets are left to other
      // entries (like `|`) and to VS Code's own hover.
      pattern: /(?<=[\w$])<(?=[\w$\s,.[\]|=<>]*>)|(?<=[\w$]<[\w$\s,.[\]|=<>]*)>/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Generics `<T>`",
          explanation:
            "A type parameter: a placeholder for a type that is decided when the function/class is used. `Promise<T>` means \"a Promise that resolves to a T\".",
          example: `function first<T>(items: T[]): T { return items[0]; }\nconst user = await request<User>("/users/1");`,
          docsUrl: `${TS_DOCS}/2/generics.html`,
        },
      ],
    },
    {
      // `extends` inside `< >`
      pattern: /(?<=<[^<>]*)\bextends\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Generic constraint `<T extends X>`",
          explanation: "Limits which types T can be: T must have at least what X has.",
          example: `function getId<T extends { id: string }>(item: T) {\n  return item.id;\n}`,
          docsUrl: `${TS_DOCS}/2/generics.html#generic-constraints`,
        },
      ],
    },
    {
      // `!` directly after a name, `)` or `]`, and not followed by `=`.
      pattern: /(?<=[\w$)\]])!(?!=)/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Non-null assertion `!`",
          explanation:
            "Tells TypeScript \"trust me, this is not null/undefined\". It does nothing at runtime, so if you are wrong the code can still crash.",
          example: `const el = document.getElementById("app")!;`,
          docsUrl: `${TS_DOCS}/2/everyday-types.html#non-null-assertion-operator-postfix-`,
        },
      ],
    },
    {
      // `as` everywhere except on import/export lines
      pattern: /(?<!^\s*(?:import|export)\b.*)\bas\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Type assertion `as`",
          explanation:
            "Tells TypeScript to treat a value as a specific type. Not a conversion: nothing changes at runtime.",
          example: `const data = (await response.json()) as User;`,
          docsUrl: `${TS_DOCS}/2/everyday-types.html#type-assertions`,
        },
      ],
    },
    {
      pattern: /\bsatisfies\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`satisfies`",
          explanation:
            "Checks that a value matches a type, but keeps the more specific type TypeScript inferred. Safer than `as`, since it actually checks.",
          example: `const config = { port: 3000 } satisfies AppConfig;`,
          docsUrl: `${TS_DOCS}/release-notes/typescript-4-9.html`,
        },
      ],
    },
    {
      // Single `|` (not `||` or `|=`)
      pattern: /(?<!\|)\|(?![|=])/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Union type `|`",
          explanation: "The value can be any ONE of the listed types.",
          example: `let id: string | number;\ntype Status = "active" | "inactive";`,
          docsUrl: `${TS_DOCS}/2/everyday-types.html#union-types`,
        },
      ],
    },
    {
      // Single `&` (not `&&` or `&=`)
      pattern: /(?<!&)&(?![&=])/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Intersection type `&`",
          explanation: "Combines types: the value must have ALL properties of every listed type.",
          example: `type AdminUser = User & { permissions: string[] };`,
          docsUrl: `${TS_DOCS}/2/objects.html#intersection-types`,
        },
      ],
    },
    {
      // `[]` right after a type name, e.g. `string[]`
      pattern: /(?<=[\w$>)\]])\[\]/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Array type `T[]`",
          explanation: "An array where every item is of type T. Same as `Array<T>`.",
          example: `const names: string[] = ["Anna", "Erik"];`,
          docsUrl: `${TS_DOCS}/2/everyday-types.html#arrays`,
        },
      ],
    },
    {
      // `[key: string]`
      pattern: /\[\s*[\w$]+\s*:\s*[\w$]+\s*\]/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Index signature `[key: string]: T`",
          explanation:
            "Describes an object where you don't know the property names in advance, only their types.",
          example: `interface Scores {\n  [playerName: string]: number;\n}`,
          docsUrl: `${TS_DOCS}/2/objects.html#index-signatures`,
        },
      ],
    },
    {
      // `is` in a return type, e.g. `): value is User`
      pattern: /(?<=\)\s*:\s*[\w$.]+\s+)is\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Type predicate `x is Type`",
          explanation:
            "A function returning `x is Type` tells TypeScript: if this returns true, treat x as Type afterwards.",
          example: `function isUser(value: unknown): value is User {\n  return typeof value === "object" && value !== null && "id" in value;\n}`,
          docsUrl: `${TS_DOCS}/2/narrowing.html#using-type-predicates`,
        },
      ],
    },
    {
      pattern: /\b(?:import|export)\s+type\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`import type` / `export type`",
          explanation:
            "Imports/exports only the type. It is removed completely when compiled to JavaScript.",
          example: `import type { User } from "./user.entity";`,
          docsUrl: `${TS_DOCS}/release-notes/typescript-3-8.html`,
        },
      ],
    },
    {
      // `type Name =` or `type Name<`
      pattern: /\btype\b(?=\s+[\w$]+\s*[=<])/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Type alias `type`",
          explanation: "Gives a name to a type, so you can reuse it.",
          example: `type UserId = string;\ntype Status = "active" | "inactive";`,
          docsUrl: `${TS_DOCS}/2/everyday-types.html#type-aliases`,
        },
      ],
    },
    {
      pattern: /\binterface\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`interface`",
          explanation:
            "Describes the shape of an object: which properties it has and their types. Very similar to `type`; interfaces can be extended and merged.",
          example: `interface User {\n  id: string;\n  name: string;\n}`,
          docsUrl: `${TS_DOCS}/2/objects.html`,
        },
      ],
    },
    {
      pattern: /\benum\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`enum`",
          explanation: "A named set of constant values.",
          example: `enum Role {\n  Admin = "admin",\n  User = "user",\n}\nif (user.role === Role.Admin) {}`,
          docsUrl: `${TS_DOCS}/enums.html`,
        },
      ],
    },
    {
      pattern: /\breadonly\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`readonly`",
          explanation:
            "The property can't be reassigned after it is set. In a NestJS constructor (`private readonly usersService: UsersService`) it means the injected service can't be swapped out by mistake.",
          example: `class User {\n  readonly id: string;\n}`,
          docsUrl: `${TS_DOCS}/2/classes.html#readonly`,
        },
      ],
    },
    {
      pattern: /\bkeyof\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`keyof`",
          explanation: "Creates a union type of all property names of a type.",
          example: `type UserKey = keyof User; // "id" | "name" | "email"`,
          docsUrl: `${TS_DOCS}/2/keyof-types.html`,
        },
      ],
    },
    {
      pattern: /\btypeof\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`typeof` in a type position (TypeScript)",
          explanation: "Gets the TypeScript type of an existing variable.",
          example: `const config = { port: 3000 };\ntype Config = typeof config;`,
          docsUrl: `${TS_DOCS}/2/typeof-types.html`,
        },
      ],
    },
  ],
};
