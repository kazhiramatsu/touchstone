// A library that is known by one name, as React is.
export type Node = string | number | Element | null;
export class Element { constructor(readonly text: string) {} }
let made = 0;
export const count = (): number => made;
export function createElement(tag: string | ((props: null) => Element), props: { [name: string]: string | number } | null, ...children: Node[]): Element {
  made += 1;
  if (typeof tag === "function") return tag(null);
  return new Element(`${tag}(${props === null ? "" : Object.keys(props).join()})[${children.map((c) => (c instanceof Element ? c.text : String(c))).join()}]`);
}
export const Fragment = "";
type Made = Element;
export namespace JSX { export type Element = Made; export interface IntrinsicElements { [name: string]: { [name: string]: string | number } } }
