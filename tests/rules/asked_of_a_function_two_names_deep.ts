// open: 5:49, 6:57, 7:58
// A function that is asked for the test stands elsewhere in the text: what it says is said of what stands there at the call.
const one = (o: any): boolean => o.s === 1, text = (o: any): boolean => typeof o.s === "number", there = (o: any): boolean => o.s !== undefined;
const h: { m: any } = { m: { } }, put = (o: any): void => { h.m = o; };
h.m = { }; put({ s: 1 }); if (one(h.m)) { const n: string = h.m.s; console.log(n); }
h.m = { s: "a" }; put({ s: 1 }); if (text(h.m)) { const n: string = h.m.s; console.log(n); }
h.m = { s: 1 }; put({ s: "a" }); if (there(h.m)) { const n: number = h.m.s; console.log(n); }
h.m = { s: undefined }; put({ s: 1 }); if (text(h.m)) { const n: number = h.m.s; console.log(n); }
export {};
