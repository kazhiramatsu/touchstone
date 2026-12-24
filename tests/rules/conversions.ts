// open: 43:21, 44:23, 45:33, 46:18, 47:21, 48:21, 49:24, 50:32, 51:33, 52:23, 53:19, 54:22, 55:25, 56:23, 57:26, 58:24, 59:27, 60:27, 61:31, 62:28, 63:24, 67:24, 69:28
// Every operation that turns an object into a primitive. Each has an object of its own: one that is forgotten has functions
// that "never run", and Node runs them. (The last prints a text with a `%s` that is no format: nothing runs.)
// The checker is not asked for anything else here: there is one class, so that there is a goal.
class A { a = "a"; }
let out = "";
try { void `${({ toString() { out += "1 "; return "1"; }, valueOf() { out += "1 "; return 1; } } as any)}`; } catch { }
try { void ("" + ({ toString() { out += "2 "; return "1"; }, valueOf() { out += "2 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "3 "; return "1"; }, valueOf() { out += "3 "; return 1; } } as any) + 1); } catch { }
try { void (({ toString() { out += "4 "; return "1"; }, valueOf() { out += "4 "; return 1; } } as any) - 1); } catch { }
try { void (1 * ({ toString() { out += "5 "; return "1"; }, valueOf() { out += "5 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "6 "; return "1"; }, valueOf() { out += "6 "; return 1; } } as any) / 1); } catch { }
try { void (({ toString() { out += "7 "; return "1"; }, valueOf() { out += "7 "; return 1; } } as any) % 2); } catch { }
try { void (({ toString() { out += "8 "; return "1"; }, valueOf() { out += "8 "; return 1; } } as any) ** 2); } catch { }
try { void (({ toString() { out += "9 "; return "1"; }, valueOf() { out += "9 "; return 1; } } as any) & 1); } catch { }
try { void (({ toString() { out += "10 "; return "1"; }, valueOf() { out += "10 "; return 1; } } as any) | 1); } catch { }
try { void (({ toString() { out += "11 "; return "1"; }, valueOf() { out += "11 "; return 1; } } as any) ^ 1); } catch { }
try { void (({ toString() { out += "12 "; return "1"; }, valueOf() { out += "12 "; return 1; } } as any) << 1); } catch { }
try { void (({ toString() { out += "13 "; return "1"; }, valueOf() { out += "13 "; return 1; } } as any) >> 1); } catch { }
try { void (1 >>> ({ toString() { out += "14 "; return "1"; }, valueOf() { out += "14 "; return 1; } } as any)); } catch { }
try { void -({ toString() { out += "15 "; return "1"; }, valueOf() { out += "15 "; return 1; } } as any); } catch { }
try { void +({ toString() { out += "16 "; return "1"; }, valueOf() { out += "16 "; return 1; } } as any); } catch { }
try { void ~({ toString() { out += "17 "; return "1"; }, valueOf() { out += "17 "; return 1; } } as any); } catch { }
try { let q: any = ({ toString() { out += "18 "; return "1"; }, valueOf() { out += "18 "; return 1; } } as any); q++; } catch { }
try { let q: any = ({ toString() { out += "19 "; return "1"; }, valueOf() { out += "19 "; return 1; } } as any); --q; } catch { }
try { let q: any = ({ toString() { out += "20 "; return "1"; }, valueOf() { out += "20 "; return 1; } } as any); q += 1; } catch { }
try { let q: any = ({ toString() { out += "21 "; return "1"; }, valueOf() { out += "21 "; return 1; } } as any); q -= 1; } catch { }
try { let q: any = 1; q *= ({ toString() { out += "22 "; return "1"; }, valueOf() { out += "22 "; return 1; } } as any); } catch { }
try { const q: any = { x: ({ toString() { out += "23 "; return "1"; }, valueOf() { out += "23 "; return 1; } } as any) }; q.x++; } catch { }
try { const q: any = { x: ({ toString() { out += "24 "; return "1"; }, valueOf() { out += "24 "; return 1; } } as any) }; q.x |= 1; } catch { }
try { void (({ toString() { out += "25 "; return "1"; }, valueOf() { out += "25 "; return 1; } } as any) < 1); } catch { }
try { void (1 > ({ toString() { out += "26 "; return "1"; }, valueOf() { out += "26 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "27 "; return "1"; }, valueOf() { out += "27 "; return 1; } } as any) <= "a"); } catch { }
try { void ("a" >= ({ toString() { out += "28 "; return "1"; }, valueOf() { out += "28 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "29 "; return "1"; }, valueOf() { out += "29 "; return 1; } } as any) == 1); } catch { }
try { void ("a" != ({ toString() { out += "30 "; return "1"; }, valueOf() { out += "30 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "31 "; return "1"; }, valueOf() { out += "31 "; return 1; } } as any) in { a: 1 }); } catch { }
try { void String(({ toString() { out += "32 "; return "1"; }, valueOf() { out += "32 "; return 1; } } as any)); } catch { }
try { void String([[({ toString() { out += "33 "; return "1"; }, valueOf() { out += "33 "; return 1; } } as any)]]); } catch { }
try { void `${[1, ({ toString() { out += "34 "; return "1"; }, valueOf() { out += "34 "; return 1; } } as any)]}`; } catch { }
try { void ([({ toString() { out += "35 "; return "1"; }, valueOf() { out += "35 "; return 1; } } as any)] == ("a" as any)); } catch { }
try { void Number(({ toString() { out += "36 "; return "1"; }, valueOf() { out += "36 "; return 1; } } as any)); } catch { }
try { void parseInt(({ toString() { out += "37 "; return "1"; }, valueOf() { out += "37 "; return 1; } } as any)); } catch { }
try { void parseFloat(({ toString() { out += "38 "; return "1"; }, valueOf() { out += "38 "; return 1; } } as any)); } catch { }
try { void Number.parseInt("1", ({ toString() { out += "39 "; return "1"; }, valueOf() { out += "39 "; return 1; } } as any)); } catch { }
try { void isNaN(({ toString() { out += "40 "; return "1"; }, valueOf() { out += "40 "; return 1; } } as any)); } catch { }
try { void isFinite(({ toString() { out += "41 "; return "1"; }, valueOf() { out += "41 "; return 1; } } as any)); } catch { }
try { void Math.abs(({ toString() { out += "42 "; return "1"; }, valueOf() { out += "42 "; return 1; } } as any)); } catch { }
try { void Math.max(1, ({ toString() { out += "43 "; return "1"; }, valueOf() { out += "43 "; return 1; } } as any)); } catch { }
try { void String.fromCharCode(({ toString() { out += "44 "; return "1"; }, valueOf() { out += "44 "; return 1; } } as any)); } catch { }
try { void String.fromCodePoint(({ toString() { out += "45 "; return "1"; }, valueOf() { out += "45 "; return 1; } } as any)); } catch { }
try { void JSON.parse(({ toString() { out += "46 "; return "1"; }, valueOf() { out += "46 "; return 1; } } as any)); } catch { }
try { void [1].at(({ toString() { out += "47 "; return "1"; }, valueOf() { out += "47 "; return 1; } } as any)); } catch { }
try { void [1].slice(({ toString() { out += "48 "; return "1"; }, valueOf() { out += "48 "; return 1; } } as any)); } catch { }
try { void [1].slice(0, ({ toString() { out += "49 "; return "1"; }, valueOf() { out += "49 "; return 1; } } as any)); } catch { }
try { void [1].splice(({ toString() { out += "50 "; return "1"; }, valueOf() { out += "50 "; return 1; } } as any)); } catch { }
try { void [1].splice(0, ({ toString() { out += "51 "; return "1"; }, valueOf() { out += "51 "; return 1; } } as any)); } catch { }
try { void [1].fill(0, ({ toString() { out += "52 "; return "1"; }, valueOf() { out += "52 "; return 1; } } as any)); } catch { }
try { void [1].fill(0, 0, ({ toString() { out += "53 "; return "1"; }, valueOf() { out += "53 "; return 1; } } as any)); } catch { }
try { void [1].indexOf(1, ({ toString() { out += "54 "; return "1"; }, valueOf() { out += "54 "; return 1; } } as any)); } catch { }
try { void [1].lastIndexOf(1, ({ toString() { out += "55 "; return "1"; }, valueOf() { out += "55 "; return 1; } } as any)); } catch { }
try { void [1].includes(1, ({ toString() { out += "56 "; return "1"; }, valueOf() { out += "56 "; return 1; } } as any)); } catch { }
try { void [1, 2].join(({ toString() { out += "57 "; return "1"; }, valueOf() { out += "57 "; return 1; } } as any)); } catch { }
try { void [({ toString() { out += "58 "; return "1"; }, valueOf() { out += "58 "; return 1; } } as any)].join(); } catch { }
try { void [({ toString() { out += "59 "; return "1"; }, valueOf() { out += "59 "; return 1; } } as any), 1].sort(); } catch { }
try { void [({ toString() { out += "60 "; return "1"; }, valueOf() { out += "60 "; return 1; } } as any), 1].sort(undefined); } catch { }
try { void [1, 2].sort(() => ({ toString() { out += "61 "; return "1"; }, valueOf() { out += "61 "; return 1; } } as any)); } catch { }
try { void [({ toString() { out += "62 "; return "1"; }, valueOf() { out += "62 "; return 1; } } as any), 1].toSorted(); } catch { }
try { void [1, 2].toSorted(() => ({ toString() { out += "63 "; return "1"; }, valueOf() { out += "63 "; return 1; } } as any)); } catch { }
try { const q: any = [1]; q.length = ({ toString() { out += "64 "; return "1"; }, valueOf() { out += "64 "; return 1; } } as any); } catch { }
try { const q: any = [1]; q["length"] = ({ toString() { out += "65 "; return "1"; }, valueOf() { out += "65 "; return 1; } } as any); } catch { }
try { const q: any = [1]; q.length -= ({ toString() { out += "66 "; return "1"; }, valueOf() { out += "66 "; return 1; } } as any); } catch { }
try { console.log("%s", ({ toString() { out += "67 "; return "1"; }, valueOf() { out += "67 "; return 1; } } as any)); } catch { }
try { console.log("%d", ({ toString() { out += "68 "; return "1"; }, valueOf() { out += "68 "; return 1; } } as any)); } catch { }
try { console.log("%i%%", ({ toString() { out += "69 "; return "1"; }, valueOf() { out += "69 "; return 1; } } as any)); } catch { }
try { console.log("a", "%s", ({ toString() { out += "70 "; return "1"; }, valueOf() { out += "70 "; return 1; } } as any)); } catch { }
try { void (null + ({ toString() { out += "71 "; return "1"; }, valueOf() { out += "71 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "72 "; return "1"; }, valueOf() { out += "72 "; return 1; } } as any) - (undefined as any)); } catch { }
try { void (({ toString() { out += "73 "; return "1"; }, valueOf() { out += "73 "; return 1; } } as any) * null); } catch { }
try { void (undefined > ({ toString() { out += "74 "; return "1"; }, valueOf() { out += "74 "; return 1; } } as any)); } catch { }
try { void (({ toString() { out += "75 "; return "1"; }, valueOf() { out += "75 "; return 1; } } as any) <= null); } catch { }
console.log(new A().a, out);
