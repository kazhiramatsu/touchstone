// as a library
// What a caller hands over by a type that tells of data alone gives a clone of that type, and so does an object of the program's own.
export interface Claims { exp?: number; [name: string]: unknown }
export class Token {
  #claims: Claims;
  constructor(claims: Claims = {}) { this.#claims = structuredClone(claims); }
  until(at: number): this { this.#claims.exp = at; return this; }
  text(): string { return JSON.stringify(this.#claims); }
}

if (new Token().until(5).text() !== '{"exp":5}') throw new Error("not so");
