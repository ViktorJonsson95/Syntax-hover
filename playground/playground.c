// Hover playground for C (.c).
// Hover the symbol named in each comment. Comment lines never trigger a hover,
// so the hints below are safe to hover too (nothing should happen).
// The code is just for hovering, it is not meant to compile.

// ============================================================
// PREPROCESSOR
// ============================================================

// Hover `#include`
#include <stdio.h>
#include "player.h"

// Hover `#define`
#define MAX_PLAYERS 4
#define SQUARE(x) ((x) * (x))

// Hover `#ifndef`, `#ifdef`, `#endif` → conditional compilation
#ifndef PLAYER_H
#define PLAYER_H
#endif

// Hover `#pragma`
#pragma once

// ============================================================
// POINTERS
// ============================================================

// Hover `*` → pointer declaration (the star can be on either side)
int *p = &count;
char* name;
void swap(int *a, int *b);
int main(int argc, char **argv);

// Hover `&` → address-of
int *q = &count;
scanf("%d", &count);

// Hover `*` → dereference
*p = 10;
printf("%d", *p);

// Hover `->` → member access through a pointer
p->x = 0;

// Hover `NULL`
if (list == NULL) {}

// ============================================================
// TYPES
// ============================================================

// Hover `struct`, `typedef`, `union`, `enum`
struct Point {
  int x;
  int y;
};
typedef struct Point Point;
union Value {
  int i;
  float f;
};
enum Color { RED, GREEN, BLUE };

// Hover `[5]` → array declaration
int scores[5];
char text[] = "Anna";

// Hover `const`, `static`, `extern`, `unsigned`
const int MAX = 10;
static int counter = 0;
extern int max_players;
unsigned int total = 0;

// Hover `sizeof`
int *list = malloc(10 * sizeof(int));

// ============================================================
// OPERATORS AND STRINGS
// ============================================================

// Hover `++` and `--`
i++;
--j;

// Hover `<<` and `>>` → bit shift
int flags = 1 << 3;
int half = 16 >> 1;

// Hover `?` → ternary
int max = a > b ? a : b;

// Hover `%s`, `%d`, `%.2f` → format specifiers. Hover `\n` → escape sequence
printf("%s has %d points\n", name, points);
printf("%.2f\n", 3.14159);

// Hover `...` → variadic arguments
int my_printf(const char *format, ...);

// ============================================================
// SHOULD NOT TRIGGER (nothing, or only VS Code's normal hover)
// ============================================================

// Hover `*` → multiplication, not a pointer
int area = width * height;

// Hover `&` (bitwise AND) and `&&` (logical AND) → not address-of
int low = x & 0xFF;
if (a && b) {}

// Hover `[2]` → indexing, not a declaration
x = scores[2];

// Hover `%` → modulo, not a format specifier (it's not in a string)
int r = i % n;

// Hover `<` → comparison
if (a < b) {}
