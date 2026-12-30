// open: 6:139, 7:127, 8:141
// as a library
// What a caller hands over has something under a name that was listed of it as long as no code of theirs has run since.
type D = { [k: string]: number };
export const first = (o: D, g: () => void): void => { const k: string | undefined = Object.keys(o)[0]; if (k !== undefined) { const v: number = o[k]!; void v; g(); } };
export const behind = (o: D, g: () => void): void => { const k: string | undefined = Object.keys(o)[0]; g(); if (k !== undefined) { const v: number = o[k]!; void v; } };
export const rounds = (o: D, g: () => void): void => { const ks = Object.keys(o); for (let i = 0; i < ks.length; i++) { const v: number = o[ks[i]!]!; void v; g(); } };
export const later = (o: D): (() => void) => { const k: string | undefined = Object.keys(o)[0]; return () => { if (k !== undefined) { const v: number = o[k]!; void v; } }; };
