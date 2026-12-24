// open: entry.ts:6:7, entry.ts:8:1, entry.ts:8:29, entry.ts:8:45, entry.ts:10:7, entry.ts:10:39, entry.ts:11:1, entry.ts:11:10, entry.ts:11:36, entry.ts:12:28, entry.ts:12:51, entry.ts:12:60, entry.ts:12:75, entry.ts:12:75, entry.ts:14:1, entry.ts:15:1, entry.ts:15:10, entry.ts:16:46, entry.ts:18:1, entry.ts:19:7, entry.ts:19:37, entry.ts:19:46, entry.ts:20:13
// Two modules have classes, variables and functions of the same names, and the entry has some of them too.
import { Item, make, list, type Kind, same } from "./first.ts";
import { Item as Other, make as makeOther, list as others, Holder, alone as together, both } from "./second.ts";
class Local { item: Item = make("l"); }
const out: string[] = [], made = (x: Item): string => x.first;
const a: Item = make("a"), b: Other = makeOther("b");
out.push(made(a), b.second, list[0]!.first, others[0]!.second, new Local().item.first);
// (a name of the second module stands for nothing of the first)
const wrong: Item = others[0] as any, right: Other = others[0]!;
out.push(wrong.first ?? "nothing", right.second);
{ const list = [b], make = (): Other => list[0]!; out.push(make().second, same(list).second); }
function shadow(first: Item, list: Other[]): string { const Item = list; return first.first + Item.length; }
out.push(shadow(a, others));
out.push(both.list[0]!.second, both.make("x").second, both.kind);
{ const alone = (x: any): Item => x as Item; out.push(together.second, alone(a).first); }
const kinds: Kind[] = ["one", "two"], holder = new Holder(b);
out.push(...kinds, holder.held.second, holder.other.first, String(holder.item instanceof Other), String(holder.item instanceof Item));
const x: Item = holder.item as any; out.push(x.first ?? "nothing");
console.log(out.join(" "));
