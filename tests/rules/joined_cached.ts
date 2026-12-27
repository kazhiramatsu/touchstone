// open:
class T { constructor(readonly id: number) {} }
const byId = new Map<number, T>();
function make(id: number, b: boolean): T { return b ? new T(id) : new T(id + 1); }
export function cached(id: number, other: boolean): T {
  let t = byId.get(id);
  if (t === undefined) {
    if (other) t = make(id, true);
    else { t = make(id, false); byId.set(id + 1, t); }
    byId.set(id, t);
  }
  return t;
}
cached(1, true); cached(1, false); cached(2, false);
