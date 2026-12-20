export type Kind = "one" | "two"
export class Item { first: string; constructor(first: string) { this.first = first } }
const hidden = "first"
export const list: Item[] = [new Item(hidden)]
export function make(text: string): Item { return new Item(text + hidden) }
export const same = <T,>(xs: T[]): T => xs[0]!
