import { Item as First, make as makeFirst } from "./first.ts";
type Kind = number;
export class Item { second: string; kind: Kind = 1; constructor(second: string) { this.second = second; } }
const hidden = "second";
export const alone = new Item("alone");
export const list: Item[] = [new Item(hidden)];
export function make(text: string): Item { return new Item(text + hidden); }
export const both = { list, make, kind: hidden };
export class Holder { held: Item; other: First = makeFirst("h"); item: Item = make("i"); constructor(held: Item) { this.held = held; } }
