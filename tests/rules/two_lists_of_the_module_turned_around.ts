// open: 5:31, 6:49, 11:13, 11:20, 11:30, 11:30, 11:41, 11:51, 14:12
// as a library
// What a store into a list may do is asked once, though it is told apart here whether the list is a caller's.
export function turned(names: string[]): string[] {
  const stack: string[] = [], links: (number | string)[] = [];
  for (const name of names) { stack.push(name); links.push(name.length, name); }
  let next: string | number | undefined = "a";
  while (next) {
    for (let a = 0, b = stack.length - 1; a < b; a++, b--) {
      const name = stack[a]; stack[a] = stack[b]; stack[b] = name;
      const link = links[a]; links[a] = links[b]; links[b] = link;
    }
    stack.pop();
    next = links.pop();
  }
  return stack;
}
