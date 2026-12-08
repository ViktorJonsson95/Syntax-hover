// Java syntax. Only used in .java files.

import { angleBrackets, FOR_EACH_COLON, formatSpecifier } from "./patterns";
import { Category, JAVA_LANGUAGE, JAVA_LANGUAGES, JAVA_TUTORIAL } from "./types";

// Modifiers that can come right before a generic method's `<T>`: `public static <T> ...`
const MODIFIER = String.raw`(?:public|private|protected|static|final|abstract|default|synchronized)\s+`;

// What follows a `?` used as a wildcard inside generics: `<?>`, `<? extends Number>`, `<? super T>`.
const WILDCARD_FOLLOWS = String.raw`\s+(?:extends|super)\b|\s*[>,]`;

// `->` after `case ...` or `default` is a switch arm, not a lambda.
// No `;` or `>` in between, so a lambda inside an arm (`case X -> run(y -> y)`) stays a lambda.
const SWITCH_ARM_BEFORE = String.raw`(?:\bcase\b[^;>]*|\bdefault\s*)`;

export const javaCategory: Category = {
  id: "java",
  languages: JAVA_LANGUAGES,
  entries: [
    {
      pattern: /(?<![\w$.])@Override\b/,
      meanings: [
        {
          title: "`@Override`",
          explanation:
            "Says that this method replaces a method from the parent class or an interface. The compiler gives an error if there is nothing to override, which catches typos in the method name.",
          example: `@Override\npublic String toString() {\n  return "Player " + name;\n}`,
          docsUrl: `${JAVA_TUTORIAL}/java/annotations/predefined.html`,
        },
      ],
    },
    {
      // `@Name` that is not part of an email or a longer name, and not @Override (above).
      pattern: /(?<![\w$.])@(?!Override\b)[A-Za-z_]\w*/,
      meanings: [
        {
          title: "Annotation `@Something`",
          explanation:
            "Attaches extra information to a class, method, field or parameter. The compiler, tools or frameworks (like Spring or JUnit) read it and act on it. It does not change the code by itself.",
          example: `@Test\nvoid addsPoints() { /* ... */ }\n\n@Deprecated\npublic void oldMethod() {}`,
          docsUrl: `${JAVA_TUTORIAL}/java/annotations/index.html`,
        },
      ],
    },
    {
      // `extends` after `class Name` or `interface Name`
      pattern: /(?<=\b(?:class|interface)\s+\w+(?:<[^{]*>)?\s+)extends\b/,
      meanings: [
        {
          title: "`extends` (inheritance)",
          explanation:
            "The class gets all fields and methods of the parent class and can add or override them. A class can extend only one class. An interface can extend several interfaces.",
          example: `public class Admin extends User {\n  // has everything User has, plus more\n}`,
          docsUrl: `${JAVA_TUTORIAL}/java/IandI/subclasses.html`,
        },
      ],
    },
    {
      // `<T extends Comparable<T>>`
      pattern: /(?<=<\s*(?:[^<>]*,\s*)?[A-Za-z_]\w*\s+)extends\b/,
      meanings: [
        {
          title: "Bounded type parameter `<T extends X>`",
          explanation:
            "Limits which types `T` can be. `T extends Number` means T must be Number or a subclass of it, so you can call Number's methods on it. Here `extends` also covers interfaces.",
          example: `public static <T extends Comparable<T>> T max(T a, T b) {\n  return a.compareTo(b) > 0 ? a : b;\n}`,
          docsUrl: `${JAVA_TUTORIAL}/java/generics/bounded.html`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<=<[^<>]*)\?(?=${WILDCARD_FOLLOWS})`),
      meanings: [
        {
          title: "Wildcard `?` / `? extends T` / `? super T`",
          explanation:
            "An unknown type in generics. `List<?>`: a list of anything. `List<? extends Number>`: any list of Number or a subclass (you can read from it). `List<? super Integer>`: Integer or a parent type (you can add to it).",
          example: `double sum(List<? extends Number> numbers) { /* ... */ }\nvoid printAll(List<?> items) { /* ... */ }`,
          docsUrl: `${JAVA_TUTORIAL}/java/generics/wildcards.html`,
        },
      ],
    },
    {
      // `? extends` / `? super` keywords themselves
      pattern: /(?<=\?\s+)(?:extends|super)\b/,
      meanings: [
        {
          title: "Wildcard `?` / `? extends T` / `? super T`",
          explanation:
            "An unknown type in generics. `List<?>`: a list of anything. `List<? extends Number>`: any list of Number or a subclass (you can read from it). `List<? super Integer>`: Integer or a parent type (you can add to it).",
          example: `double sum(List<? extends Number> numbers) { /* ... */ }\nvoid printAll(List<?> items) { /* ... */ }`,
          docsUrl: `${JAVA_TUTORIAL}/java/generics/wildcards.html`,
        },
      ],
    },
    {
      pattern: /\bimplements\b/,
      meanings: [
        {
          title: "`implements`",
          explanation:
            "Promises that the class has every method the interface describes. The compiler gives an error if one is missing. A class can implement several interfaces.",
          example: `public class Player implements Comparable<Player> {\n  @Override\n  public int compareTo(Player other) { /* ... */ }\n}`,
          docsUrl: `${JAVA_TUTORIAL}/java/IandI/usinginterface.html`,
        },
      ],
    },
    {
      // `new ArrayList<>()`
      pattern: /(?<=\bnew\s+[\w.]+)<>/,
      meanings: [
        {
          title: "Diamond `<>`",
          explanation:
            "Lets the compiler fill in the generic types from the variable you assign to, so you don't have to repeat them.",
          example: `List<String> names = new ArrayList<>();  // same as new ArrayList<String>()\nMap<String, Integer> ages = new HashMap<>();`,
          docsUrl: `${JAVA_TUTORIAL}/java/generics/types.html`,
        },
      ],
    },
    {
      pattern: angleBrackets({
        allowedInside: String.raw`\w.<>?,\[\] `,
        extraBeforeOpen: MODIFIER,
      }),
      meanings: [
        {
          title: "Generics `< >`",
          explanation:
            "Fills in which type a class or method works with. `List<String>` is a list of strings, so the compiler stops you from adding anything else. Before a method's return type, `<T>` declares the method's own type parameter.",
          example: `List<String> names = new ArrayList<>();\nMap<String, Integer> ages = new HashMap<>();\npublic static <T> T first(List<T> items) { return items.get(0); }`,
          docsUrl: `${JAVA_TUTORIAL}/java/generics/index.html`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<!${SWITCH_ARM_BEFORE})->`),
      meanings: [
        {
          title: "Lambda `->`",
          explanation:
            "A short way to write a function, often passed to another method. Parameters on the left, body on the right. Without `{ }` the expression is returned automatically.",
          example: `names.forEach(name -> System.out.println(name));\nComparator<Player> byScore = (a, b) -> a.score - b.score;`,
          docsUrl: `${JAVA_TUTORIAL}/java/javaOO/lambdaexpressions.html`,
        },
      ],
    },
    {
      pattern: new RegExp(String.raw`(?<=${SWITCH_ARM_BEFORE})->`),
      meanings: [
        {
          title: "Switch arm `case X ->`",
          explanation:
            "The newer switch style. Only the matching arm runs (no fall-through, no `break` needed). Used in a switch expression, the arm's value is the result.",
          example: `String label = switch (day) {\n  case SATURDAY, SUNDAY -> "Weekend";\n  default -> "Weekday";\n};`,
          docsUrl: `${JAVA_LANGUAGE}/switch-expressions-and-statements.html`,
        },
      ],
    },
    {
      pattern: /\byield\b/,
      meanings: [
        {
          title: "`yield` (switch expression)",
          explanation:
            "Gives the value of a switch expression from an arm that has a `{ }` block.",
          example: `int points = switch (level) {\n  case EASY -> 1;\n  default -> {\n    int base = 5;\n    yield base * 2;\n  }\n};`,
          docsUrl: `${JAVA_LANGUAGE}/switch-expressions-and-statements.html`,
        },
      ],
    },
    {
      pattern: /::/,
      meanings: [
        {
          title: "Method reference `::`",
          explanation:
            "Points to an existing method instead of writing a lambda that just calls it. `String::length` is short for `s -> s.length()`.",
          example: `names.forEach(System.out::println);\nnames.stream().map(String::length);\nSupplier<List<String>> make = ArrayList::new;`,
          docsUrl: `${JAVA_TUTORIAL}/java/javaOO/methodreferences.html`,
        },
      ],
    },
    {
      pattern: /\bfinal\b/,
      meanings: [
        {
          title: "`final`",
          explanation:
            "Can't be changed. A final variable is assigned once. A final method can't be overridden. A final class can't be extended. A final object variable can still have its contents changed, just not point to another object.",
          example: `final int MAX_PLAYERS = 4;\npublic final class Config {}`,
          docsUrl: `${JAVA_TUTORIAL}/java/IandI/final.html`,
        },
      ],
    },
    {
      pattern: /\bstatic\b/,
      meanings: [
        {
          title: "`static`",
          explanation:
            "Belongs to the class itself, not to an object. Use it as `ClassName.member`, without `new`. A static method can't use `this` or the object's own fields.",
          example: `public class MathUtils {\n  public static int twice(int n) { return n * 2; }\n}\nMathUtils.twice(4);  // no object needed`,
          docsUrl: `${JAVA_TUTORIAL}/java/javaOO/classvars.html`,
        },
      ],
    },
    {
      pattern: /\bthrows\b/,
      meanings: [
        {
          title: "`throws`",
          explanation:
            "Lists the checked exceptions the method can throw. Whoever calls it must either catch them with `try`/`catch` or declare them with `throws` too.",
          example: `public String readFile(Path path) throws IOException {\n  return Files.readString(path);\n}`,
          docsUrl: `${JAVA_TUTORIAL}/essential/exceptions/declaring.html`,
        },
      ],
    },
    {
      // `(` right after `try`
      pattern: /(?<=\btry\s*)\(/,
      meanings: [
        {
          title: "Try-with-resources `try (…)`",
          explanation:
            "Opens resources (files, connections, readers) that are closed automatically when the block ends, even if an exception is thrown. Replaces a `finally` block that calls `close()`.",
          example: `try (var reader = Files.newBufferedReader(path)) {\n  return reader.readLine();\n}  // reader is closed here`,
          docsUrl: `${JAVA_TUTORIAL}/essential/exceptions/tryResourceClose.html`,
        },
      ],
    },
    {
      pattern: /\.\.\./,
      meanings: [
        {
          title: "Varargs `...`",
          explanation:
            "The method takes any number of arguments of that type. Inside the method they arrive as an array. It must be the last parameter.",
          example: `int sum(int... numbers) {\n  int total = 0;\n  for (int n : numbers) total += n;\n  return total;\n}\nsum(1, 2, 3);`,
          docsUrl: `${JAVA_TUTORIAL}/java/javaOO/arguments.html`,
        },
      ],
    },
    {
      pattern: FOR_EACH_COLON,
      meanings: [
        {
          title: "Enhanced for `for (x : list)`",
          explanation:
            "Loops over every item in an array or collection. Read the `:` as \"in\".",
          example: `for (String name : names) {\n  System.out.println(name);\n}`,
          docsUrl: `${JAVA_TUTORIAL}/java/nutsandbolts/for.html`,
        },
      ],
    },
    {
      pattern: /\binstanceof\b/,
      meanings: [
        {
          title: "`instanceof`",
          explanation:
            "Checks if an object is of a certain type (or a subclass). With a name after the type (`instanceof Circle c`), it also gives you the object already cast to that type.",
          example: `if (shape instanceof Circle c) {\n  System.out.println(c.radius());  // no cast needed\n}`,
          docsUrl: `${JAVA_LANGUAGE}/pattern-matching-instanceof.html`,
        },
      ],
    },
    {
      pattern: /\brecord\b(?=\s+[A-Z])/,
      meanings: [
        {
          title: "`record`",
          explanation:
            "A short way to write a class that just holds data. Java creates the constructor, getters (`name()`), `equals`, `hashCode` and `toString`. The fields can't be changed.",
          example: `public record Point(int x, int y) {}\n\nvar p = new Point(1, 2);\np.x();  // 1`,
          docsUrl: `${JAVA_LANGUAGE}/records.html`,
        },
      ],
    },
    {
      pattern: /\b(?:non-sealed|sealed|permits)\b/,
      meanings: [
        {
          title: "`sealed` / `permits`",
          explanation:
            "A sealed class or interface lists exactly which classes may extend it (`permits`). Each of those must be `final`, `sealed` or `non-sealed`. Useful with switch, since the compiler knows every possible type.",
          example: `public sealed interface Shape permits Circle, Square {}\npublic record Circle(double r) implements Shape {}\npublic record Square(double side) implements Shape {}`,
          docsUrl: `${JAVA_LANGUAGE}/sealed-classes-and-interfaces.html`,
        },
      ],
    },
    {
      pattern: /\bvar\b(?=\s+[A-Za-z_$])/,
      meanings: [
        {
          title: "`var`",
          explanation:
            "Lets the compiler work out a local variable's type from the value. The type is still fixed, it just saves typing.",
          example: `var names = new ArrayList<String>();  // ArrayList<String>\nfor (var entry : ages.entrySet()) {}`,
          docsUrl: `${JAVA_LANGUAGE}/local-variable-type-inference.html`,
        },
      ],
    },
    {
      pattern: /"""/,
      meanings: [
        {
          title: "Text block `\"\"\"`",
          explanation:
            "A string over several lines, written as it looks. No `\\n` or `+` needed, and quotes don't need escaping. The indentation of the closing `\"\"\"` decides how much is removed.",
          example: `String json = """\n    {\n      "name": "Anna"\n    }\n    """;`,
          docsUrl: "https://docs.oracle.com/en/java/javase/21/text-blocks/index.html",
        },
      ],
    },
    {
      pattern: formatSpecifier("bBhHsScCdoxXeEfgGaAtTn%"),
      meanings: [
        {
          title: "Format specifier `%d` / `%s` / `%n` …",
          explanation:
            "In `String.format`, `printf` and `formatted`, `%` marks where a value goes. `%d` integer, `%f` decimal, `%s` any value as text, `%n` new line. A number in between sets width or decimals: `%.2f`.",
          example: `String.format("%s has %d points%n", name, points);\nSystem.out.printf("%.2f%n", 3.14159);  // 3.14`,
          docsUrl: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html",
        },
      ],
    },
    {
      // Not a generics wildcard (see above).
      pattern: new RegExp(String.raw`\?(?!${WILDCARD_FOLLOWS})`),
      meanings: [
        {
          title: "Conditional (ternary) operator `? :`",
          explanation: "A short if/else: `condition ? valueIfTrue : valueIfFalse`.",
          example: `String label = isAdmin ? "Admin" : "User";`,
          docsUrl: `${JAVA_TUTORIAL}/java/nutsandbolts/op2.html`,
        },
      ],
    },
  ],
};
