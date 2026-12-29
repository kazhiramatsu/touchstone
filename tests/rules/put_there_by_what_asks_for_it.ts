// open: 12:13, 13:13, 13:117, 14:15, 14:123, 15:14, 15:151, 16:14, 16:122, 17:13, 17:117, 20:54, 21:46, 22:68
// What a function asks for may be what it has put there itself: then a thing that came out of JSON without the tag has it too.
export {};
const t = ['{"k":"y",', '"q":"s"}'].join(""), other: any = JSON.parse(t), others: any = JSON.parse(`[${t}]`);
const set = (v: any): void => { v.k = "x"; };
const alone = (v: any): boolean => { v.k = "x"; return v.k === "x"; };
const byAnother = (v: any): boolean => { set(v); return v.k === "x"; };
const byWhatItIsHanded = (v: any, f: () => void): boolean => { f(); return v.k === "x"; };
const byDefault = (v: any, _w: unknown = (v.k = "x")): boolean => v.k === "x";
const inOne = (v: any): boolean => (v.k = "x") && v.k === "x";
const asked = (v: any): boolean => v.k === "x" && typeof v.q === "number";
const one = (v: any): number | undefined => (v.k !== "x" && alone(v) ? v.q : 1);
const two = (s: string): number | undefined => { const v: any = JSON.parse(s); if (v.k !== "x" && alone(v)) { const q: number | undefined = v.q; return q; } return 1; };
const three = (s: string): number | undefined => { const v: any = JSON.parse(s); if (v.k !== "x" && byAnother(v)) { const q: number | undefined = v.q; return q; } return 1; };
const four = (s: string): number | undefined => { const v: any = JSON.parse(s); if (v.k !== "x" && byWhatItIsHanded(v, () => { v.k = "x"; })) { const q: number | undefined = v.q; return q; } return 1; };
const five = (s: string): number | undefined => { const v: any = JSON.parse(s); if (v.k !== "x" && byDefault(v)) { const q: number | undefined = v.q; return q; } return 1; };
const six = (s: string): number | undefined => { const v: any = JSON.parse(s); if (v.k !== "x" && inOne(v)) { const q: number | undefined = v.q; return q; } return 1; };
// (nobody has put it there before that is asked, and what comes later is no matter)
const before = (s: string): number => { const v: any = JSON.parse(s); if (asked(v)) { const q: number = v.q; set(v); return q; } return 1; };
if (others[0].k !== "x" && alone(others[0])) { const q: number | undefined = others[0].q; console.log(q); }
if (other.k !== "x" && alone(other)) { const q: number | undefined = other.q; console.log(q); }
for (const f of [two, three, four, five, six, before]) console.log(f(t));
console.log(one(JSON.parse(t)));
