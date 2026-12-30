// as a library
// `string & {}` is a text, and so is `string & { _?: never }`: that is what one writes beside `"red"` to be offered that, and there is no more to it.
type Color = "red" | "blue" | (string & {});
type Size = "s" | (string & { _?: never }) | (number & Record<never, never>);
interface Style { color: Color; size?: Size; [other: string]: unknown }
export const shown = (s: Style): string => (s.color === "red" ? "r" : s.color.slice(1)) + (typeof s.size === "string" ? s.size.trim() : s.size?.toFixed());
export const styled = (color: Color): Style => ({ color, size: 1 });
export const sized = (s: string & { readonly length: number; more?: number }): number => s.length + (s.more ?? 0);
console.log(shown(styled("red")), shown({ color: "green", size: "xl" }), sized("abc"));
