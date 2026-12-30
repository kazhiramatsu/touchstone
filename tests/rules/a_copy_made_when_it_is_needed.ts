// open: 12:12, 12:48
// `if (out === undefined) out = this.xs.slice();`: the copy is as long as what stood there then, and not as what is put there later on.
class Box {
  xs: string[] = ["a", "b"];
  same(): string[] { let out: string[] | undefined; for (let i = 0; i < this.xs.length; i++) { if (out === undefined) out = this.xs.slice(); if (i > 0) out[i] = "x"; } return out ?? []; }
}
class Other {
  ys: string[] = ["a", "b"];
  another(): string[] { let out: string[] | undefined; for (let i = 0; i < this.ys.length; i++) { if (out === undefined) out = this.ys.slice(); this.ys = ["a", "b", "c", "d"]; if (i > 2) out[i] = "x"; } return out ?? []; }
}
for (const s of new Box().same()) { const t: string = s; console.log(t); }
for (const s of new Other().another()) { const t: string = s; console.log(t); }
export {};
