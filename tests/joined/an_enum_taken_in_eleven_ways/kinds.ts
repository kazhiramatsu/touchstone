export const enum Kind { A, B, C, D }
export interface Box<T> { v: T }
export type Two = Kind.A | Kind.B;
export default interface Plain { p: Kind.B }
export class Cls { static s: Kind.A = 0; n: Kind.B = 1; }
