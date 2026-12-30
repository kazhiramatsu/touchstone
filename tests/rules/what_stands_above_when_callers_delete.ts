// open: 4:49, 4:57, 5:14, 5:22, 5:51, 5:55, 5:69, 6:15, 9:14, 9:23, 9:55, 9:65
// as a library
// Callers may delete what may be missing by its type, and then what stands above the object is found there.
const above: { v: string | number } = { v: 1 }, under = { __proto__: above, v: "a" } as unknown as { v?: string };
export const thing = (): { v?: string } => under, v = (): string => under.v ?? "";
class Named { name?: string = "a"; }
(Named.prototype as any).name = 1;
const named = new Named();
export const named1 = (): { name?: string } => named, itsName = (): string => named.name ?? "";
// (this they only read)
class Fixed { readonly name?: string = "a"; }
(Fixed.prototype as any).name = 1;
const fixed = new Fixed();
export const fixed1 = (): { readonly name?: string } => fixed, ofFixed = (): string => fixed.name ?? "";
