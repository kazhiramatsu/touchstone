// as a library
// What callers hand back where a type says nothing may be what they have got, but for the library's own things: of those they have
// any without being given them, and what is known of one from outside is so of them.
export const all: { how: unknown } = { how: Reflect };
export function call(f: unknown): void { if (typeof f === "function") f(); }
