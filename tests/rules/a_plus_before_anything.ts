// open: 7:42, 8:36
// `+x` is a number or throws, whatever x is; `-x`, `~x` and `x++` give a bigint of what is one as a number.
const since: number = +new Date(0), list: number = +[], text: number = +"3", nothing: number = +null!;
const thing: any = { valueOf(): any { return "1"; } }, big: any = { valueOf(): any { return 1n; } };
const one: number = +thing;
try { const never: string = +1n as any; console.log(never); } catch (e) { console.log(e instanceof TypeError); }
try { console.log(+big); } catch { const less: number = -big; console.log(typeof less); }
let step: any = big; step++; const turned: number = ~big; console.log(typeof step, typeof turned);
console.log(since, list, text, nothing, one);
export {};
