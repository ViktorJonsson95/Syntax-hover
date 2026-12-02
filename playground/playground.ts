// @ts-nocheck
// Hover playground for TypeScript (.ts).
// Hover the symbol named in each comment. Comment lines never trigger a hover,
// so the hints below are safe to hover too (nothing should happen).
// @ts-nocheck above turns off red error lines, since this code is just for hovering.

// ============================================================
// JAVASCRIPT
// ============================================================

// Hover `...` → spread + rest (2 meanings)
const merged = { ...defaults, color: "red" };
function sum(...numbers: number[]) {}

// Hover `{` after const → destructuring
const { id, name } = user;
const [first, second] = list;

// Hover `?.` → optional chaining
const city = user?.address?.city;

// Hover `??` → nullish coalescing. Hover `??=` → nullish assignment
const port = config.port ?? 3000;
options.timeout ??= 5000;

// Hover `||`, `&&`, `||=`, `&&=`
const displayName = input || "Anonymous";
if (isLoggedIn && isAdmin) {}
user.nickname ||= "Anon";
user.name &&= user.name.trim();

// Hover `?` → ternary
const label = isAdmin ? "Admin" : "User";

// Hover `=>` → arrow function
const double = (n: number) => n * 2;

// Hover `!` → only logical NOT (it's before a name)
if (!isLoggedIn) {}

// Hover `===`, `!==`, `==`, `!=`
if (a === b) {}
if (a !== b) {}
if (a == null) {}
if (a != b) {}

// Hover `**` → exponentiation
const eight = 2 ** 3;

// Hover `*` → namespace import. Hover `as` → rename only
import * as fs from "fs";
import { Injectable as Service } from "@nestjs/common";

// Hover `${` → template literal
const url = `${API_URL}/users/${id}`;

// Hover `async`, `await`
async function loadUser(id: string) {
  const res = await fetch(url);
}

// ============================================================
// TYPESCRIPT
// ============================================================

// Hover `<` or `>` → generics. Hover `T` → VS Code's own hover. Hover `?:` → optional
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
}

// Hover `|` → union (NOT generics, even though it's inside < >)
let maybeUser: Promise<User | null>;
type Status = "active" | "inactive";

// Hover `&` → intersection
type AdminUser = User & { permissions: string[] };

// Hover `!` → non-null AND logical NOT (2 meanings)
const el = document.getElementById("app")!;

// Hover `as` → type assertion only
const data = (await response.json()) as User;

// Hover `satisfies`
const appConfig = { port: 3000 } satisfies AppConfig;

// Hover `[]` → array type
const names: string[] = ["Anna", "Erik"];

// Hover `[playerName: string]` → index signature
interface Scores {
  [playerName: string]: number;
}

// Hover `is` → type predicate
function isUser(value: unknown): value is User {
  return typeof value === "object";
}

// Hover `import type`
import type { UserEntity } from "./user.entity";

// Hover `type`, `interface`, `enum`
type UserId = string;
interface User {
  readonly id: string;
  nickname?: string;
}
enum Role {
  Admin = "admin",
  User = "user",
}

// Hover `keyof`. Hover `typeof` → TS meaning + JS meaning
type UserKey = keyof User;
type Config = typeof appConfig;

// Hover `extends` inside < > → generic constraint
function getId<T extends { id: string }>(item: T) {}

// ============================================================
// CLASSES / NESTJS
// ============================================================

// Hover `@Injectable`, `implements`, `constructor`, `private`, `readonly`
@Injectable()
export class UsersService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {}
}

// Hover `@Controller`, `@Get`, `@Param`
@Controller("users")
export class UsersController {
  @Get(":id")
  findOne(@Param("id") id: string) {}
}

// Hover `abstract`, `extends`, `super`, `static`, `get`, `#count`
abstract class Shape {
  abstract area(): number;
}

class Square extends Shape {
  static count = 0;
  #count = 0;

  constructor(private side: number) {
    super();
  }

  get size() {
    return this.#count;
  }

  area() {
    return this.side ** 2;
  }
}

// ============================================================
// SHOULD NOT TRIGGER (nothing, or only VS Code's normal hover)
// ============================================================

// Hover `<` and `>` → comparison, not generics
if (a < b && c > d) {}

// Hover `@` in the email → not a decorator
const email = "viktor@talkative.se";

// Hover `??` on the next line → it's a comment line, nothing happens
// const x = a ?? b;
