// open: 5:1, 5:1, 5:134, 5:135, 6:1, 6:1, 6:171, 6:172
// as a library
// A function of a caller's whose type says what it is called on gets hold of that too, where it has type parameters or several signatures.
interface Has { x: string | number }
export function generic(run: <T>(this: Has, v: T) => T): number { const box = { x: "a" as string | number, run }; box.run(1); return (box.x as string).length; }
export function several(run: { (this: Has, v: number): void; (this: Has, v: string): void }): number { const box = { x: "a" as string | number, run }; box.run(1); return (box.x as string).length; }
export function saysNothing(run: <T>(v: T) => T): number { const box = { x: "a" as string | number, run }; box.run(1); return (box.x as string).length; }
