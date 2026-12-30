// as a library
// Whether the one type is below the other is asked of what they name, and so of themselves again: it is so where nothing speaks against it.
interface Tree { left: Tree | null; right: Tree | null; size: number }
interface Twig { left: Twig | null; right: Twig | null; size: number }
interface Odd { left: Odd | null; right: Even | null; size: number }
interface Even { left: Odd | null; right: Odd | null; size: number | string }
export function given(t: Twig): Tree { return t; }
export function back(t: Tree): Twig { return t; }
export function told(x: Twig | Odd, isTree: (x: unknown) => x is Tree): Odd | number { return isTree(x) ? x.size : x; }
export function rest(x: Twig | Even, isTree: (x: unknown) => x is Tree): Even | number { return isTree(x) ? x.size : x; }
// (what a box holds is a lid's only if the box is a chest, and that it is not, whatever its lid is)
interface Box { lid: Lid; size: number | boolean }
interface Lid { of: Box }
interface Chest { lid: Cover; size: number }
interface Cover { of: Chest }
export function chest(x: Box | Chest, isChest: (x: unknown) => x is Chest): number { return isChest(x) ? x.size : 0; }
export function cover(x: Lid | Cover, isCover: (x: unknown) => x is Cover): number { return isCover(x) ? x.of.size : 0; }
export function lid(x: Lid | Cover, isCover: (x: unknown) => x is Cover): Lid | null { return isCover(x) ? null : x; }

const twig: Twig = { left: null, right: null, size: 1 };
console.log(given(twig).size, back(twig).size);
