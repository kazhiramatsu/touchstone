// open: 5:1, 5:1, 6:1, 8:1, 11:1
// in part: 5:1, 8:1, 8:24, 11:1, 11:22, 11:49, 11:68, 11:81
// as a library
// The module makes no date, pattern or address itself, and puts something in place of a method on those of whoever calls. They read it there.
export function dated(d: Date): Date { (d as any).getTime = () => "x"; return d; }
export function matched(p: RegExp): void { (p as any).test = () => "x"; }
export function addressed(o: { at: URL }): void { (o.at as any).toString = () => 5; }
export function failed(e: Error): Error { (e as any).message = 5; return e; }
export function begun(of: Iterator<number>): void { (of as any).next = () => 5; }
export function kept(d: Date): Date { d.getTime = () => 5; (d as any).note = "x"; return d; }
export function told(e: TypeError): TypeError { e.message = `it: ${e.message}`; e.name = "Told"; return e; }
