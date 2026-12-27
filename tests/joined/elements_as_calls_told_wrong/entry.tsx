// open: parts.ts:1:14, entry.tsx:11:1, entry.tsx:11:65, entry.tsx:11:98, entry.tsx:12:3, entry.tsx:12:12, entry.tsx:12:15, entry.tsx:13:36, entry.tsx:13:40, entry.tsx:13:48, entry.tsx:16:1, entry.tsx:16:16, entry.tsx:16:72, entry.tsx:18:13, entry.tsx:18:32, entry.tsx:18:47, entry.tsx:19:13, entry.tsx:19:32, entry.tsx:19:60, entry.tsx:19:73
/** @jsx h */
// TypeScript asks the elements what `JSX` declares, and never what the function takes or gives.
import { all } from "./parts.ts";
declare global {
  namespace JSX {
    type Element = string;
    interface IntrinsicElements { [name: string]: { size?: number | string; act?: (event: string) => void } }
  }
}
function h(tag: string | ((props: { size: number }) => string), props: { size?: number } | null, ...children: string[]): string | number {
  all.push(...children);
  return typeof tag !== "string" ? tag({ size: props?.size ?? 0 }) : props === null ? 0 : tag;
}
function Sized(props: { size: number }): string { return props.size.toFixed(1); }
function Named(props: { size: number; name: string }): string { return props.name; }

console.log(<a size={1}>x</a>, <a size="1"/>, <a/>);
console.log(<Sized size={2}/>, <Named size={3} name="n"/>, <b size={4}>{5}</b>);
