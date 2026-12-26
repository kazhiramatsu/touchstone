// open: 12:28, 14:5, 15:11, 20:15
// An unexecuted class inside an uncalled function has an empty `classPlace`; `guaranteedClass` MUST NOT use it for separation.
class T { constructor(readonly v: number) {} }
class Box { init: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };
function neverRun() {
  class LateClass { init: T | undefined = new T(2); }
  return LateClass;
}
type Late = InstanceType<ReturnType<typeof neverRun>>;
function clearLate(a: Box, b: Late): void {
  if (a.init !== undefined) {
    b.init = undefined;
    const x: T = a.init;
    record(x);
  }
}
const b0 = new Box();
clearLate(b0, b0 as unknown as Late);
console.log(sink.length);
