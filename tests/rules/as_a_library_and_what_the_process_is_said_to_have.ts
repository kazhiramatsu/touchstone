/// <reference types="node" />
// as a library
// What the process has of which nothing is known here is what is declared of it: a function that may not be there is asked for first.
export const user = (o: { uid?: number }): number | undefined => o.uid ?? process.getuid?.();
export const group = (): number | undefined => (process.getgid ? process.getgid() : undefined);
export const groups = (): number => { const all = process.getgroups; return all ? all().length : 0; };
export const kind = (): string => `${process.release.name}, ${process.versions.node.split(".").length}`;
console.log(typeof user({ uid: 5 }), typeof group(), typeof groups(), kind());
