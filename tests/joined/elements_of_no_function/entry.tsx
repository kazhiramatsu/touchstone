// no rule: entry.tsx:12:13, entry.tsx:12:30, entry.tsx:12:67, entry.tsx:12:109, hidden.tsx:5:23, imported.tsx:6:25, named.tsx:4:22, parts.tsx:2:20
/** @jsx h */
// No name here says the function: a fragment has none, an accessor would stay one, and a function that has its parameter's type from
// what `JSX` declares would have it from somewhere else.
import { all } from "./parts.tsx";
import { imported } from "./imported.tsx";
import { named } from "./named.tsx";
import { hidden } from "./hidden.tsx";
declare global { namespace JSX { type Element = string; interface ElementChildrenAttribute { children: unknown } interface IntrinsicElements { list: { children: (of: string) => string }; [name: string]: { [name: string]: unknown } } } }
function h(tag: string | (<T>(props: { of: T; by(of: T): string }) => string), props: { [name: string]: unknown } | null, ...children: unknown[]): string { return `${typeof tag} ${props === null} ${children.length}`; }
function Any<T>(props: { of: T; by(of: T): string }): string { return props.by(props.of); }
console.log(<><a x="1"/></>, <a {...{ get x() { return 1; } }}/>, <Any of={1} by={(of) => of.toFixed(1)}/>, <list>{(of) => of.trim()}</list>, all, imported, named, hidden);
