export default function half(n: number): number { return n / 2; }
export const twice = (n: number): number => n * 2;
export class Under {
  size: number;
  constructor(size: number) { this.size = size; }
  get big(): boolean { return this.size > 9; }
  set big(yes: boolean) { this.size = yes ? 10 : 0; }
  toString(): string { return `${this.size}`; }
  *[Symbol.iterator](): Generator<number> { yield this.size; }
  alone(): number { return this.size; }
}
export function given(text: TemplateStringsArray, n: number): string { return text.join(`${n}`); }
export const handed = (x: unknown): void => { console.log(typeof x); };
