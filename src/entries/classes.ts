// Classes and decorators, the building blocks of NestJS.
// Some entries are plain JavaScript, some are TypeScript-only.

import { Category, JS_LANGUAGES, MDN, TS_DOCS, TS_LANGUAGES } from "./types";

export const classesCategory: Category = {
  id: "classes",
  languages: JS_LANGUAGES,
  entries: [
    {
      // `@Name` that is not part of a word (avoids matching emails).
      pattern: /(?<![\w$])@[A-Za-z_$][\w$]*/,
      meanings: [
        {
          title: "Decorator `@Something`",
          explanation:
            "A function that attaches extra behaviour or metadata to a class, method, property or parameter. NestJS uses decorators heavily, e.g. `@Controller()`, `@Get()`, `@Injectable()`. Hover the name itself to see the library's own docs for that specific decorator.",
          example: `@Controller("users")\nexport class UsersController {\n  @Get(":id")\n  findOne(@Param("id") id: string) {}\n}`,
          docsUrl: `${TS_DOCS}/decorators.html`,
        },
      ],
    },
    {
      pattern: /\bconstructor\b/,
      meanings: [
        {
          title: "`constructor`",
          explanation:
            "Runs once when a new instance of the class is created. In NestJS, the constructor parameters tell Nest which services to inject (dependency injection).",
          example: `@Injectable()\nexport class UsersService {\n  constructor(private readonly prisma: PrismaService) {}\n}`,
          docsUrl: `${MDN}/Classes/constructor`,
        },
      ],
    },
    {
      pattern: /\b(?:private|public|protected)\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "Access modifier `private` / `public` / `protected`",
          explanation:
            "Controls who can use a class member. `public` (default): everyone. `private`: only this class. `protected`: this class and classes that extend it.",
          example: `class Account {\n  private balance = 0;\n}`,
          docsUrl: `${TS_DOCS}/2/classes.html#member-visibility`,
        },
        {
          title: "Parameter property (in a constructor)",
          explanation:
            "Writing a modifier before a constructor parameter creates AND assigns a class property in one go. This is how NestJS services are injected.",
          example: `constructor(private readonly usersService: UsersService) {}\n// same as declaring usersService as a property\n// and writing this.usersService = usersService`,
          docsUrl: `${TS_DOCS}/2/classes.html#parameter-properties`,
        },
      ],
    },
    {
      pattern: /\bimplements\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`implements`",
          explanation:
            "Promises that the class has everything the interface describes. TypeScript gives an error if something is missing. It does not add any code.",
          example: `export class UsersService implements OnModuleInit {\n  onModuleInit() {}\n}`,
          docsUrl: `${TS_DOCS}/2/classes.html#implements-clauses`,
        },
      ],
    },
    {
      // `extends` after `class Name` or `interface Name`
      pattern: /(?<=\b(?:class|interface)\s+[\w$]+(?:<[^>]*>)?\s+)extends\b/,
      meanings: [
        {
          title: "`extends` (inheritance)",
          explanation:
            "The class gets everything from the parent class and can add or override things. For an interface (TypeScript), it copies all properties from the other interface.",
          example: `class AdminUser extends User {}\ninterface Admin extends User { permissions: string[] }`,
          docsUrl: `${MDN}/Classes/extends`,
        },
      ],
    },
    {
      pattern: /\babstract\b/,
      languages: TS_LANGUAGES,
      meanings: [
        {
          title: "`abstract`",
          explanation:
            "An abstract class can't be created with `new`, only extended. Abstract methods have no body and must be written by the subclass.",
          example: `abstract class Shape {\n  abstract area(): number;\n}`,
          docsUrl: `${TS_DOCS}/2/classes.html#abstract-classes-and-members`,
        },
      ],
    },
    {
      pattern: /\bstatic\b/,
      meanings: [
        {
          title: "`static`",
          explanation:
            "The member belongs to the class itself, not to instances. Call it as `ClassName.member`.",
          example: `class MathUtils {\n  static double(n: number) { return n * 2; }\n}\nMathUtils.double(4);`,
          docsUrl: `${MDN}/Classes/static`,
        },
      ],
    },
    {
      pattern: /\bsuper\b/,
      meanings: [
        {
          title: "`super`",
          explanation:
            "Refers to the parent class. `super(...)` calls the parent's constructor, `super.method()` calls the parent's version of a method.",
          example: `class AdminUser extends User {\n  constructor(name: string) {\n    super(name);\n  }\n}`,
          docsUrl: `${MDN}/Operators/super`,
        },
      ],
    },
    {
      // `#name` after `this.` or at the start of a line (class field)
      pattern: /(?<=this\.|^\s*(?:static\s+)?)#[\w$]+/,
      meanings: [
        {
          title: "Private field `#name` (JavaScript)",
          explanation:
            "Truly private: can't be accessed from outside the class, not even at runtime. TypeScript's `private` only checks at compile time.",
          example: `class Counter {\n  #count = 0;\n  increment() { this.#count++; }\n}`,
          docsUrl: `${MDN}/Classes/Private_properties`,
        },
      ],
    },
    {
      // `get name(` / `set name(`
      pattern: /(?<=^\s*(?:static\s+)?(?:(?:public|private|protected)\s+)?)\b(?:get|set)\b(?=\s+[\w$]+\s*\()/,
      meanings: [
        {
          title: "Getter / setter `get` / `set`",
          explanation:
            "Looks like a property from the outside, but runs a function when read (`get`) or assigned (`set`).",
          example: `class User {\n  get fullName() { return \`\${this.first} \${this.last}\`; }\n}\nuser.fullName; // no ()`,
          docsUrl: `${MDN}/Functions/get`,
        },
      ],
    },
  ],
};
