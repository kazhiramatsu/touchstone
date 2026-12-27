import type { Kind, Space } from "./kinds.ts";
export type Few =
  | Kind.A
  | Kind.B;
export interface Long extends Space.Named { long: Kind.C }
export class Short implements Space.Named { name = "s"; }
export const least = (k: Kind.A | Kind.B): Kind.A | Kind.B => k;
