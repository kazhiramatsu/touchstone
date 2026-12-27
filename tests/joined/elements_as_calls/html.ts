// The function that the elements stand for, and what TypeScript is told of them. (Nobody but an element names it, and the module runs.)
console.log("html runs");
export type Child = string | number | boolean | null | undefined | Html;
export class Html { constructor(readonly text: string) {} toString(): string { return this.text; } }
export interface Props { [name: string]: unknown }
export type Component = (props: { children?: Child[] } & Props) => Html;

const show = (c: Child): string => (c === null || c === undefined || typeof c === "boolean" ? "" : String(c));
export function make(tag: string | ((props: never) => Html), props: Props | null, ...children: Child[]): Html {
  if (typeof tag !== "string") return (<Component>tag)({ ...props, children });      // (no element, in a module like this)
  const given = props === null ? "" : Object.entries(props).map(([k, v]) => (typeof v === "function" ? ` ${k}=${String(v("e"))}` : ` ${k}=${String(v)}`)).join("");
  return new Html(`[${tag}${given}|${children.map(show).join("|")}]`);
}
export const Group = "group";
export namespace make {
  export namespace JSX {
    export type Element = Html;
    export interface IntrinsicElements { [name: string]: { [name: string]: unknown; act?: (event: string) => string } }
    export interface ElementChildrenAttribute { children: unknown }
  }
}
