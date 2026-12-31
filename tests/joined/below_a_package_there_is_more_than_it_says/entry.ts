// open: 9:3, 10:3, 12:14, 12:23, 14:14, 14:22, 14:36, 15:14, 15:20, 15:34
// as a library
// An instance has more from the package than that declares, and nobody knows what that is.
import { Shelf } from "shelf";
class Books extends Shelf {
  pages = 0;
  secret(): unknown { return (this as any).hidden; }
  others(): string { return (this as any).more ? "a" as any : "b"; }
  names(): string { for (const k of Object.keys(this)) if (k === "more") return 1 as any; return ""; }
  all(): string { for (const v of Object.values(this)) if (Array.isArray(v)) return 2 as any; return ""; }
}
export const hidden = (): string => new Books(1).secret() as any;
export const others = (): string => new Books(1).others();
export const names = (): string => new Books(1).names();
export const all = (): string => new Books(1).all();
hidden();
others();
names();
all();
