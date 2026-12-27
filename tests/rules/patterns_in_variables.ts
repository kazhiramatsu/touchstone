// open: 6:148, 11:101
// in part: 8:7, 8:60, 8:80, 8:102, 11:12, 11:20, 11:65, 11:101, 18:7, 18:81
// A pattern that stands in a variable, a field or an array is one of the library's things, of which every method says what it gives. Nothing of the
// program's gets out by it.
class A { a = 1; }
class Word { static readonly shape = /^[a-z]+$/; readonly text: string; constructor(text: string) { this.text = text; } get ok(): boolean { return Word.shape.test(this.text); } }
const re = /(\d+)-(?<k>[a-z]+)?/g, a = new A();
const m = re.exec("12-ab"); if (m) { const whole: string = m[0], all: string = m.input, at: number = m.index; console.log(whole, all, at); }
const last: number = re.lastIndex, said: string = re.source + re.flags, more: boolean = re.global || re.sticky; console.log(last, said, more);
const texts: string[] | null = "12-ab".match(re); console.log(texts);
for (const each of "12-ab 3-".matchAll(re)) { const n: number = each.index, k: string | undefined = each.groups?.k; console.log(n, k); }
const seen: string = "a1b2".replace(/\d/g, (d) => String(Number(d) + 1)), put: string = "a1b2".replaceAll(re, "$<k>"), where: number = "xab".search(/a/); console.log(seen, put, where);
const parts: string[] = "a, b".split(/, /); console.log(parts);
const copy = structuredClone(re), begin: number = copy.lastIndex, again = RegExp(re), other = new RegExp(re, "i"); console.log(copy instanceof RegExp, begin, again === re, other.ignoreCase);
const own: string[] = Object.keys(re), text: string = `${re}`, json: string = JSON.stringify({ re }); console.log(own, text, json);
const list: RegExp[] = [/a/, /b/i]; console.log(list.some((r) => r.test("B")), list.map((r) => r.source));
const by = new Map<RegExp, A>([[re, a]]), got: A | undefined = by.get(re); console.log(got?.a, new Word("abc").ok);
const from = RegExp.prototype.exec.call(re, "7-z"), found: string | undefined = from?.[0]; console.log(found, typeof RegExp.lastMatch, typeof RegExp.$1);
const bound = re.test.bind(re), yes: boolean = bound("1-"); console.log(yes, a.a);
