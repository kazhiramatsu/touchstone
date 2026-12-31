/// <reference types="node" />
// as a library
// `globalThis.fetch` is `fetch`, and so is all that is declared of the environment.
export const get = (of: string): Promise<Response> => globalThis.fetch(of);
export const id = (): string => globalThis.crypto.randomUUID();
export const some = (): number => globalThis.crypto.getRandomValues(new Uint8Array(4)).length;
export const there = (): string => (globalThis.fetch ? "yes" : "no");
console.log(typeof get, id().length, some(), there());
