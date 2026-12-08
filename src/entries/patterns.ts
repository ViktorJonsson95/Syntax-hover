// Regex building blocks shared by several languages.

/**
 * A printf-style format specifier like `%d`, `%5.2f` or `%s`, only inside a
 * string (an odd number of `"` before it on the line).
 * `conversions` lists the letters that end a specifier in the language.
 */
export function formatSpecifier(conversions: string): RegExp {
  return new RegExp(
    String.raw`(?<=^[^"]*"(?:[^"]*"[^"]*")*[^"]*)%[-+ #0,(]*(?:\d+\$)?(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:hh|h|ll|l|z|j|t|L)?[${conversions}]`,
  );
}

// `:` inside `for ( ... )` with no `;`: a for-each loop (`for (x : list)` in C++ and Java).
// The character before must not be `:`, so `std::` is not matched.
export const FOR_EACH_COLON = /(?<=\bfor\s*\([^;]*[^:\s]\s*):(?!:)(?=[^;]*\))/;

/**
 * A pattern matching the opening `<` or the closing `>` of generic / template arguments,
 * like `List<String>` or `std::vector<int>`.
 *
 * - The `<` must come right after a name (`List<`), so `a < b` is not matched.
 * - Only `allowedInside` characters may appear between the brackets. Leave out
 *   `&`, `|` and `=` so `a<b && c>d` is not mistaken for generics.
 * - `extraBeforeOpen` adds other things that may come before `<`,
 *   e.g. `template\s*` so `template <` works with a space.
 * - `notBefore` is a lookbehind the `<` must NOT follow, e.g. `#\s*include\s*`.
 */
export function angleBrackets(options: {
  allowedInside: string;
  extraBeforeOpen?: string;
  notBefore?: string;
}): RegExp {
  const inside = `[${options.allowedInside}]*`;
  const before = options.extraBeforeOpen
    ? String.raw`(?:${options.extraBeforeOpen}|[A-Za-z_]\w*)`
    : String.raw`[A-Za-z_]\w*`;
  const notOpen = options.notBefore ? `(?<!${options.notBefore})` : "";
  const notClose = options.notBefore ? `(?<!${options.notBefore}${inside})` : "";

  const open = String.raw`${notOpen}(?<=\b${before})<(?=${inside}>)`;
  const close = String.raw`${notClose}(?<=\b${before}<${inside})>`;
  return new RegExp(`${open}|${close}`);
}
