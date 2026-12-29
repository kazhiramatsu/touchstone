// open: 4:39, 5:13, 5:42, 6:18, 6:47, 7:25, 7:59, 8:25, 8:61, 9:44, 10:36
// Whatever is no text is asked for one: by what makes an address or a search, by a store into one of its parts, and by what is put into a search.
const u: any = new URL("https://a/"), s: any = new URLSearchParams("a=b"), log = (x: unknown): void => { console.log(typeof x); };
u.hash = { toString(): string { const n: string = 1 as any; log(n); return "a"; } };
log(new URL({ toString(): string { const n: string = 1 as any; log(n); return "a:b"; } } as any));
log(new URL("b", { toString(): string { const n: string = 1 as any; log(n); return "https://a/"; } } as any));
log(new URLSearchParams({ a: { toString(): string { const n: string = 1 as any; log(n); return "b"; } } } as any));
log(new URLSearchParams([["a", { toString(): string { const n: string = 1 as any; log(n); return "b"; } }]] as any));
s.append("a", { toString(): string { const n: string = 1 as any; log(n); return "b"; } });
s.has({ toString(): string { const n: string = 1 as any; log(n); return "b"; } });
export {};
