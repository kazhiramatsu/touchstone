// open: 4:14, 4:21, 5:14, 5:23, 6:14, 6:23, 7:14, 7:21, 8:14, 8:23
// as a library
// (but by one name that both have it may be one)
export const long = (v: { length: number }): string => (Array.isArray(v) ? v as any : "");
export const mapped = (v: { map(f: (s: string) => string): string[]; own: number }): string => (Array.isArray(v) ? v as any : "");
export const second = (v: { 0: string; 1: string }): string => (Array.isArray(v) ? v as any : "");
export const text = (v: { toString(): string }): string => (Array.isArray(v) ? v as any : "");
export const tagged = (v: string[] & { tag: string }): string => (Array.isArray(v) ? v as any : "");
