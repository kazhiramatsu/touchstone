// open: 4:1
// as a library
// So it is with a thing of theirs, which they still have.
export function put(m: Map<string, string>): void { (m as any).get = () => 5; }
export function wellPut(m: Set<string>): void { m.has = () => true; }
