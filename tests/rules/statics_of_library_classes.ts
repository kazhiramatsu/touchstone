// in part: 5:52, 5:87, 9:18, 9:36, 9:90, 9:111, 11:101, 12:32
export {};
// `Date.now` and what else the library's classes have themselves is there from the beginning, also for who hands it on.
class Clock {
  constructor(private readonly now: () => number = Date.now, private readonly parse = Date.parse) { }
  since(s: string): number { return this.now() - this.parse(s); }
}
class Day extends Date { }
const o = { now: Date.now, isView: ArrayBuffer.isView }, like: { now(): number } = Date, { now, UTC } = Date, D = Date;
console.log(new Clock().since("2020-01-01") > 0, new Clock(() => 1).since("1970-01-01T00:00:00Z"));
console.log(o.now() > 1, o.isView(1), like.now() > 1, now() > 1, UTC(1970, 0), Day.now() > 1, new D(D.now()).getTime() > 1);
const later = Day.now, limit = Error.stackTraceLimit;
console.log(typeof later(), typeof limit);
