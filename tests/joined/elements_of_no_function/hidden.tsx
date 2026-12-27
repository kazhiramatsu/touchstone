/** @jsx h */
// (what `JSX` says here is not what TypeScript asks)
const h = (tag: string): string => tag;
namespace JSX { export type Element = number; }
export const hidden = <a/>, other: JSX.Element = 1;
