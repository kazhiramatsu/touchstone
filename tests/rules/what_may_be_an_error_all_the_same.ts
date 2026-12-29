// open: 3:14, 3:22, 5:14, 5:23, 7:14, 7:21, 8:14, 8:22, 9:14, 9:24
// as a library
export const named = (v: { name: string }): string => (v instanceof Error ? v as any : "");
// (what says `{ status: number }` says nothing of an error: this one says more)
export const failed = (v: { status: number; message: string }, w: { status: number }): string => (v instanceof Error ? v as any : "");
// (nothing here makes a `TypeError`)
export const kind = (v: TypeError | Map<string, string>): string => (v instanceof Error ? v as any : "");
export const store = (v: { get(k: string): string; own: number }): string => (v instanceof Map ? v as any : "");
export const branded = (v: Map<string, string> & { readonly brand: "a" }): string => (v instanceof Map ? v as any : "");
