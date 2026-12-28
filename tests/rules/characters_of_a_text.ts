// A text never changes: where an index has been found to be less than its length there is a character, whatever is called in between.
export {};
const nothing = (): void => { };
function each(s: string): void { for (let i = 0; i < s.length; i++) { const c: string = s[i]!; console.log(c); } }
function calls(s: string, f: () => void): void { let i = 0; while (i < s.length) { f(); const c: string = s[i]!; console.log(c); i++; } }
function words(s: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    const c: string = s[i]!;
    if (c === " ") { i++; continue; }
    let j = i;
    while (j < s.length && s[j]! !== " ") j++;
    out.push(s.slice(i, j));
    i = j;
  }
  return out;
}
function ends(s: string): string { if (s.length === 0) return ""; const a: string = s[0]!, b: string = s[s.length - 1]!; return a + b; }
function either(s: string | string[]): void { for (let i = 0; i < s.length; i++) { const c: string = s[i]!; console.log(c); } }
const o = { s: "abc" };
function under(): void { for (let i = 0; i < o.s.length; i++) { const c: string = o.s[i]!; console.log(c); } }
each("ab"); calls("ab", nothing); console.log(words("a bc d"), ends("abc")); either("ab"); either(["ab"]); under();
