// as a library
// Callers store into a tuple that they have got at the places that its type lets be missing.
export type Input = [text: string, options?: { size: number }, name?: string];

export const make = (text: string): Input => [text];
export const sized = (input: Input): number => input[0].length + (input[1]?.size ?? 0) + (input[2]?.length ?? 0);
export const named = (text: string, name: string): Input => {
  const input: Input = [text];
  input[2] = name;
  return [...input];
};
