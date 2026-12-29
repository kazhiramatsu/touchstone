// open: 6:14, 6:21
// as a library
const xs: string[] & { own?: number } = ["a"];
xs.own = 1;
export const one = (): { in: { own?: number } } => ({ in: xs });
export const told = (v: { own?: number }): string => (Array.isArray(v) ? v as any : "");
