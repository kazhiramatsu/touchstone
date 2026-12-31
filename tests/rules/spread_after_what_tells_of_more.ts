// as a library
// What is spread behind something puts nothing in place of what stands there under a name that its type does not tell of.
interface F { a?: string; b?: number; c: string; readonly d?: Date }
export const picked = (x: F, y: Pick<F, "b">): F => ({ ...x, ...y });
export const variable = (x: F, y: { b?: number }): F => { const s: F = { ...x, ...y }; return s; };
export const needed = (x: F, y: { b: number }): F => ({ ...x, ...y });
export const alone = (y: { b: number }): F => ({ c: "c", ...y });
export const assigned = (x: F, y: { b: number }): F => Object.assign({}, x, y);
export const three = (x: { a?: string }, y: { b?: number }, z: { c: string }): F => ({ ...x, ...y, ...z });
export const maybe = (x: F, y?: { b: number }): F => ({ ...x, ...y });
