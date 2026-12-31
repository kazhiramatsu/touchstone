export class Box {
  constructor(readonly size: number, public note = "") {}
  get twice() { return this.size * 2; }
  keep<T>(x: T) { return { x, of: this.size }; }
}
export const pair = <T, U>(x: T, y: U) => [x, y] as const;
export function same<T>(x: T) { return x; }
export default ["a", "b"] as readonly string[];
