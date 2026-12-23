// open: 10:7, 10:40, 10:74, 10:110, 11:7, 11:39, 11:102, 11:123, 11:170, 19:7, 19:107
// Of a text's own methods it is known what they give, and a text and anything are a text.
class A { a: string = "a"; }
const one = new A(), said: string = JSON.parse('"two words"') + "", parts: any[] = [one, "x", said];
/** What is no text. */
const rest = (x: any): any => (typeof x === "string" ? one : x);
const f1: A = rest(said.slice(1)), f2: A = rest(said + 1), f3: A = rest(1 + said), f4: A = rest(`${said}${1}`), f5: A = rest(said.trim().toUpperCase().concat("x", "y"));
const f6: A = rest(said.replace("w", "v")), f7: A = rest(parts.map(String).join("-"));
// but others give numbers, or nothing, and two of which none is a text are a number
const g1: A = rest(said.indexOf("w")), g2: A = rest(said.charCodeAt(0)), g3: A = rest(said.startsWith("t")), g4: A = rest(said.length), n: any = JSON.parse("1");
const g5: A = rest(Number(said) + 1), g6: A = rest(said.at(50) === undefined ? Number(said) : said), g7: A = rest(-said), g8: A = rest(undefined! + (undefined as any)), g9: A = rest(n + n);
console.log(f1.a, f2.a, f3.a, f4.a, f5.a, f6.a, f7.a, g1, g2, g3, g4, g5, g6, g7, g8, g9);
// (what nobody is given by it is not there: of a text the method gives a text, and nothing else)
let text = ""; for (const p of said.split(" ")) text += p.slice(0, 1) + p.length;
const f8: A = rest(text); console.log(text, f8.a);
// `typeof` says of what nobody knows what it may be
const data: any = JSON.parse('{"a": [1, "s", true, null, {}]}'.trim()), kinds: string[] = [];
for (const d of data.a) { const x: A | undefined = typeof d === "undefined" ? d : undefined; kinds.push(typeof d); if (typeof d !== "object" && typeof d !== "function") { const y: string | number | boolean = d; kinds.push(String(y)); } void x; }
const h1: A | undefined = typeof data === "number" || typeof data === "string" ? data as any : undefined, h2: A = typeof data === "object" ? data : one;
console.log(kinds.join(), h1, h2);
