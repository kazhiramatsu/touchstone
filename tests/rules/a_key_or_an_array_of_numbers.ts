// as a library
// `{ ops?: string[] } | Uint8Array`: an array of numbers that callers get has no `ops`, so nothing of the module's is found there.
type Input = [bytes: Uint8Array, header?: { alg?: string }];
export const signed = (bytes: Uint8Array, sign: (input: Input, key: { ops?: string[] } | Uint8Array) => string, key: { ops?: string[] } | Uint8Array): string => {
  const input: Input = [bytes];
  return sign(input, key) + String(input[0].length);
};

const lists: string[][] = [["a"]];
export const first = (look: (all: { [name: string]: unknown[] } | Uint8Array, lists: readonly (readonly string[])[]) => void): string => {
  look(new Uint8Array(1), lists);
  return lists[0]?.[0] ?? "";
};
