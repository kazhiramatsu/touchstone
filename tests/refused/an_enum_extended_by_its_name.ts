// no rule: 3:30
// (the same without parentheses, which TypeScript takes for a type at first)
enum E { X } class C extends E { }
new C();
