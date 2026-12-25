// open: 4:3, 5:28, 9:3, 10:3, 11:28
// A setter that runs in the middle of another statement of the constructor sees what is not there yet.
class One {
  declare b: number;
  set a(_: number) { const v: number = this.b; console.log(v); }
  constructor() { const x = (this.a = 1); this.b = x; }
}
class Two {
  declare b: number;
  declare c: number;
  set a(_: number) { const v: number = this.b; console.log(v); }
  constructor() { this.c = this.a = 1; this.b = 2; }
}
new One(); new Two();
