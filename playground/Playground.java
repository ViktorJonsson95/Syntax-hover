// Hover playground for Java (.java).
// Hover the symbol named in each comment. Comment lines never trigger a hover,
// so the hints below are safe to hover too (nothing should happen).
// The code is just for hovering, it is not meant to compile.

// ============================================================
// CLASSES
// ============================================================

// Hover `extends` → inheritance. Hover `implements`
public class Admin extends User implements Comparable<Admin> {

  // Hover `@Override` → special annotation. Hover `@Test` → annotation
  @Override
  public String toString() { return name; }

  @Test
  void addsPoints() {}

  // Hover `final`, `static`
  private final int maxPlayers = 4;
  public static int count = 0;

  // Hover `throws`
  public String readFile(Path path) throws IOException {}
}

// Hover `record`
public record Point(int x, int y) {}

// Hover `sealed`, `permits`
public sealed interface Shape permits Circle, Square {}

// ============================================================
// GENERICS
// ============================================================

// Hover `<` / `>` → generics. Hover `<>` → diamond
List<String> names = new ArrayList<>();
Map<String, Integer> ages = new HashMap<>();

// Hover `<` after `static` → generic method
public static <T> T first(List<T> items) {}

// Hover the first `extends` → bounded type parameter
class Box<T extends Number> extends Container {}

// Hover `?` → wildcard. Hover `extends` / `super` after `?` → wildcard
double sum(List<? extends Number> numbers) {}
void addAll(List<? super Integer> target) {}
void printAll(List<?> items) {}

// ============================================================
// LAMBDAS AND SWITCH
// ============================================================

// Hover `->` → lambda
names.forEach(name -> System.out.println(name));
Comparator<Player> byScore = (a, b) -> a.score - b.score;

// Hover `::` → method reference
names.forEach(System.out::println);

// Hover `->` after `case` / `default` → switch arm. Hover `yield`
String label = switch (day) {
  case SATURDAY, SUNDAY -> "Weekend";
  case MONDAY -> {
    yield "Start";
  }
  default -> "Weekday";
};

// ============================================================
// OTHER
// ============================================================

// Hover `(` after `try` → try-with-resources
try (var reader = Files.newBufferedReader(path)) {}

// Hover `...` → varargs
int sum(int... numbers) {}

// Hover `:` → enhanced for
for (String name : names) {}

// Hover `instanceof`
if (shape instanceof Circle c) {}

// Hover `var`
var players = new ArrayList<Player>();

// Hover `"""` → text block
String json = """
    { "name": "Anna" }
    """;

// Hover `%s`, `%d`, `%n` → format specifiers
String text = String.format("%s has %d points%n", name, points);

// Hover `?` → ternary
String role = isAdmin ? "Admin" : "User";

// ============================================================
// SHOULD NOT TRIGGER (nothing, or only VS Code's normal hover)
// ============================================================

// Hover `<` → comparison, not generics
if (a < b && c > d) {}

// Hover `@` in the email → not an annotation
String email = "anna@example.com";

// Hover `record` → a variable name here, not the keyword
String record = load();

// Hover `%` → modulo, not a format specifier
int r = i % n;
