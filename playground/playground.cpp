// Hover playground for C++ (.cpp).
// All C syntax (see playground.c) works here too.
// Hover the symbol named in each comment. Comment lines never trigger a hover.
// The code is just for hovering, it is not meant to compile.

// ============================================================
// NAMESPACES AND STREAMS
// ============================================================

// Hover `using namespace`, `namespace`, `using`
using namespace std;
namespace game {}
using Scores = std::map<std::string, int>;

// Hover `::` → scope resolution
std::string name = "Anna";

// Hover `<<` and `>>` → stream output / input
std::cout << "Score: " << score << "\n";
std::cin >> name;

// ============================================================
// REFERENCES AND MEMORY
// ============================================================

// Hover `&` → reference
void addPoints(Player& p);
void print(const std::string &text);

// Hover `&&` → rvalue reference
void take(std::string&& text);

// Hover `new`, `delete`, `nullptr`
Player* target = nullptr;
Player* p = new Player("Anna");
delete p;
delete[] scores;

// ============================================================
// TEMPLATES AND TYPES
// ============================================================

// Hover `template`, `typename`, and `<` / `>` → template arguments
template <typename T>
T biggest(T a, T b);
std::vector<int> numbers;
std::map<std::string, int> ages;

// Hover `auto`, `constexpr`
auto count = 5;
constexpr int MAX_PLAYERS = 4;

// Hover `enum class`
enum class Color { Red, Green, Blue };

// Hover `static_cast`
int whole = static_cast<int>(3.7);

// ============================================================
// CLASSES
// ============================================================

// Hover `: public` → inheritance. Hover `public:`, `private:` → access specifiers
class Circle : public Shape {
public:
  // Hover `explicit`
  explicit Circle(double radius);

  // Hover `~` → destructor. Hover `virtual`, `= default`
  virtual ~Circle() = default;

  // Hover `= delete`
  Circle(const Circle&) = delete;

  // Hover `const` after `)` → const member function. Hover `override`
  double area() const override;

  // Hover `= 0` → pure virtual
  virtual void draw() const = 0;

  // Hover `static` → C++ class member + C meaning (2 meanings)
  static int count;

  // Hover `friend`, `operator`
  friend std::ostream& operator<<(std::ostream& os, const Circle& c);

  // Hover `noexcept`
  Circle(Circle&& other) noexcept;

private:
  double radius;
};

// ============================================================
// FUNCTIONS AND LOOPS
// ============================================================

// Hover `[` → lambda capture list
auto addBonus = [bonus](int score) { return score + bonus; };
std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });

// Hover `->` after `)` → trailing return type
auto add(int a, int b) -> int;

// Hover `:` → range-based for. Hover `&` → reference
for (const auto& item : items) {}

// ============================================================
// SHOULD NOT TRIGGER (or only the C meaning)
// ============================================================

// Hover `<` → comparison, not a template
if (a < b && c > d) {}

// Hover `&&` → logical AND, not an rvalue reference
if (ready && loaded) {}

// Hover `<<` → bit shift (no stream on this line)
int flags = 1 << 3;

// Hover `->` → member access, not a trailing return type
getPlayer()->hit();
