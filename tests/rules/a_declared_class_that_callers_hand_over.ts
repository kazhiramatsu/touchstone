// open: 8:25, 24:14, 24:22, 24:44, 25:1, 25:1, 25:25, 25:74, 26:14, 26:26, 26:48, 27:14, 27:22, 28:14, 28:24, 29:14, 29:25, 30:14, 30:22, 32:22, 33:23, 34:22, 34:22, 36:21, 38:23
// as a library
// A class that is only declared: its instances come from callers, and have what the class says. Nothing that the program makes is one.
declare class Point { x: number; y: number; label?: string; add(other: Point): Point; get far(): boolean }
declare class Point3 extends Point { z: number }
declare class Text { text: string }
declare class Box<T> { of: T }
declare class Spoiled { x: number }
interface Text { size: number }
declare namespace shapes { class Round { r: number } }

export const across = (p: Point, q: Point): number => p.add(q).x + p.y;
export const far = (p: Point): boolean => p.far;
export const deeper = (p: Point3): number => p.x + p.z;
export const area = (o: shapes.Round): number => o.r * o.r * 3;
export const length = (t: Text): number => t.text.length + t.size;
export const either = (v: Point | Text): string => ("text" in v ? v.text : String(v.x));
export const some = (v: Point | string | undefined): string => (typeof v === "string" ? v : v?.label ?? "");
export const inBox = (b: Box<string>): string => b.of.trim();
export const upwards = (p: Point3): Point => p;
export function moved(p: Point): number { p.x = 5; return p.x; }

// what may be missing, what is written otherwise, one class for another, and an object that only looks like one
export const label = (p: Point): string => p.label as string;
export function spoiled(p: Spoiled): number { (p as any).x = "a"; return p.x; }
export const downwards = (p: Point): Point3 => p as Point3;
export const other = (t: Text): Point => t as any;
export const likeOne = (): Text => ({ text: "a", size: 1 });
export const otherBox = (b: Box<number>): Box<string> => b as any;
export const taken = (v: Point | Text): string => ("text" in v ? (v as any).x : "");
// (what the program puts in one of theirs may stand in another thing of theirs too)
declare class Kept { a: string; says(): string }
export function twice(v: Kept, w: { a: string }): string { (v as any).a = 1; return w.a; }
declare class Said { says(): string }
export function saidTwice(v: Said, w: { says(): string }): string { (v as any).says = () => 1; return w.says(); }
declare class Low { b: string }
declare class High extends Low { c: string }
export function below(v: High, w: Low): string { (v as any).b = 1; return w.b; }
