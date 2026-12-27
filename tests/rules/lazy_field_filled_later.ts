// open:
class T { constructor(readonly id: number) {} }
class Links { signature: T | undefined = undefined; }
const any = new T(0);
function make(b: boolean): T | undefined { return b ? new T(1) : undefined; }
export function signature(l: Links, b: boolean): T {
  if (l.signature === undefined) { l.signature = any; const s = make(b); if (s !== undefined) l.signature = s; }
  return l.signature;
}
signature(new Links(), true); signature(new Links(), false);
