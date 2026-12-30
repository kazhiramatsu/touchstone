// open: 8:120, 9:118, 10:139, 11:115, 15:93, 16:94
// as a library
// What a caller hands over has something under each name that was listed of it as long as no code of theirs has run since the list was made,
// be that in front of the loop, in a round of it, or in one of a loop around it.
type D = { [k: string]: number };
export const loop = (o: D, g: () => void): void => { const ks = Object.keys(o); for (const k of ks) { const v: number = o[k]!; void v; } g(); };
export const each = (o: D, g: () => void): void => { const ks = Object.keys(o); ks.forEach((k) => { const v: number = o[k]!; void v; }); g(); };
export const loopBehind = (o: D, g: () => void): void => { const ks = Object.keys(o); g(); for (const k of ks) { const v: number = o[k]!; void v; } };
export const eachBehind = (o: D, g: () => void): void => { const ks = Object.keys(o); g(); ks.forEach((k) => { const v: number = o[k]!; void v; }); };
export const rounds = (o: D, g: () => void): void => { const ks = Object.keys(o); for (let n = 0; n < 2; n++) { ks.forEach((k) => { const v: number = o[k]!; void v; }); g(); } };
export const late = (o: D): (() => void) => { const ks = Object.keys(o); return () => { ks.forEach((k) => { const v: number = o[k]!; void v; }); }; };
export class Of {
  private o: D; constructor(o: D) { this.o = o; }
  each(): void { const ks = Object.keys(this.o); ks.forEach((k) => { const v: number = this.o[k]!; void v; }); }
  other(o: D): void { const ks = Object.keys(this.o); this.o = o; ks.forEach((k) => { const v: number = this.o[k]!; void v; }); }
  loop(o: D): void { const ks = Object.keys(this.o); this.o = o; for (const k of ks) { const v: number = this.o[k]!; void v; } }
}
