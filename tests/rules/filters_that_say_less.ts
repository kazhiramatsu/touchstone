// open: 8:7, 9:5, 9:6, 9:6, 9:19, 10:5, 10:6, 10:6, 10:19, 11:5, 11:6, 11:6, 11:6, 11:19, 11:28, 12:5, 12:6, 12:6, 12:6, 12:19, 13:5, 13:6, 13:6, 13:6, 13:19, 14:5, 14:6, 14:6, 14:6, 14:19, 15:5, 15:6, 15:6, 15:6, 15:25, 16:5, 16:6, 16:6, 16:6, 16:29, 17:5, 17:6, 17:6, 17:6, 17:19, 18:5, 18:6, 18:6, 18:6, 18:19, 19:5, 19:6, 19:6, 19:6, 20:5, 20:6, 21:5, 21:6, 21:6, 21:17, 22:5, 22:6, 22:6, 22:6, 22:21, 23:5, 23:6, 23:6, 23:6
// Functions that a method chooses by, and that say nothing of the elements, or something else than it looks.
const say = (x: unknown): void => { console.log(x); };
const not = (x: unknown): boolean => x !== undefined;
let changed = (x: unknown): boolean => x !== undefined;
changed = () => true;
type X = (string | undefined)[];
const some: X = ["a", undefined];
say((some.filter((x) => { if (x === "z") return true; return x === undefined; }) as string[]).length);
say((some.filter((x) => !not(x)) as string[]).length);
say((some.filter((_, i) => some[i] !== undefined) as string[]).length);
say((some.filter((x) => { x = "s"; return x !== undefined; }) as string[]).length);
say((some.filter((x) => (x = "s") !== undefined) as string[]).length);
say((some.filter((_, x) => x !== undefined) as string[]).length);
say((some.filter(async (x) => x !== undefined) as string[]).length);
say((some.filter(function* (x) { return x !== undefined; }) as string[]).length);
say((some.filter((x = "s") => x !== undefined) as string[]).length);
say((some.filter((...x) => x !== undefined) as string[]).length);
say((some.filter(changed) as string[]).length);
say((Array.prototype.filter.call(some, not) as string[]).length);
say((some.find((x) => x === undefined || x === "b") as string)?.length);
say((some.findLast((x) => typeof x !== "string") as string)?.length);
say((some.filter(...[not] as [typeof not]) as string[]).length);
