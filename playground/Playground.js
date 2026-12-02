"use strict";
// @ts-nocheck
// Hover playground for TypeScript (.ts).
// Hover the symbol named in each comment. Comment lines never trigger a hover,
// so the hints below are safe to hover too (nothing should happen).
// @ts-nocheck above turns off red error lines, since this code is just for hovering.
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = exports.UsersService = void 0;
// ============================================================
// JAVASCRIPT
// ============================================================
// Hover `...` → spread + rest (2 meanings)
const merged = { ...defaults, color: "red" };
function sum(...numbers) { }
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
if (isLoggedIn && isAdmin) { }
user.nickname ||= "Anon";
user.name &&= user.name.trim();
// Hover `?` → ternary
const label = isAdmin ? "Admin" : "User";
// Hover `=>` → arrow function
const double = (n) => n * 2;
// Hover `!` → only logical NOT (it's before a name)
if (!isLoggedIn) { }
// Hover `===`, `!==`, `==`, `!=`
if (a === b) { }
if (a !== b) { }
if (a == null) { }
if (a != b) { }
// Hover `**` → exponentiation
const eight = 2 ** 3;
// Hover `${` → template literal
const url = `${API_URL}/users/${id}`;
// Hover `async`, `await`
async function loadUser(id) {
    const res = await fetch(url);
}
// ============================================================
// TYPESCRIPT
// ============================================================
// Hover `<` or `>` → generics. Hover `T` → VS Code's own hover. Hover `?:` → optional
async function request(path, init) {
    const response = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", ...init?.headers },
    });
}
// Hover `|` → union (NOT generics, even though it's inside < >)
let maybeUser;
// Hover `!` → non-null AND logical NOT (2 meanings)
const el = document.getElementById("app");
// Hover `as` → type assertion only
const data = (await response.json());
// Hover `satisfies`
const appConfig = { port: 3000 };
// Hover `[]` → array type
const names = ["Anna", "Erik"];
// Hover `is` → type predicate
function isUser(value) {
    return typeof value === "object";
}
var Role;
(function (Role) {
    Role["Admin"] = "admin";
    Role["User"] = "user";
})(Role || (Role = {}));
// Hover `extends` inside < > → generic constraint
function getId(item) { }
// ============================================================
// CLASSES / NESTJS
// ============================================================
// Hover `@Injectable`, `implements`, `constructor`, `private`, `readonly`
let UsersService = (() => {
    let _classDecorators = [Injectable()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var UsersService = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            UsersService = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        prisma;
        constructor(prisma) {
            this.prisma = prisma;
        }
        onModuleInit() { }
    };
    return UsersService = _classThis;
})();
exports.UsersService = UsersService;
// Hover `@Controller`, `@Get`, `@Param`
let UsersController = (() => {
    let _classDecorators = [Controller("users")];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _findOne_decorators;
    var UsersController = class {
        static { _classThis = this; }
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _findOne_decorators = [Get(":id")];
            __esDecorate(this, null, _findOne_decorators, { kind: "method", name: "findOne", static: false, private: false, access: { has: obj => "findOne" in obj, get: obj => obj.findOne }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            UsersController = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        }
        findOne(id) { }
        constructor() {
            __runInitializers(this, _instanceExtraInitializers);
        }
    };
    return UsersController = _classThis;
})();
exports.UsersController = UsersController;
// Hover `abstract`, `extends`, `super`, `static`, `get`, `#count`
class Shape {
}
class Square extends Shape {
    side;
    static count = 0;
    #count = 0;
    constructor(side) {
        super();
        this.side = side;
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
if (a < b && c > d) { }
// Hover `@` in the email → not a decorator
const email = "viktor@talkative.se";
// Hover `??` on the next line → it's a comment line, nothing happens
// const x = a ?? b;
//# sourceMappingURL=playground.js.map