// open: 4:7, 5:7, 6:7, 7:7, 8:7, 9:7, 9:58, 11:7, 13:7, 15:7, 17:7, 17:31, 17:73, 17:101, 17:132, 18:7, 19:7, 19:23, 19:30, 20:7, 20:24, 20:24
// Where a text gives no part, and which of them nobody has promised
const text = (s: string): string => (Math.random() < 2 ? s : "");
const none: string = text("").split("")[0];
const nothing: string = text("").split(/x?/)[0];
const border: string = text("").split(/^/)[0];
const few: string = text("a").split("=", 0)[0];
const second: string = text("a").split("=")[1];
const lastButOne: string = text("a").split("=").at(-2)!, lastOfNone: string = text("").split("").pop()!;
let by = "="; by = text("");
const unknown: string = text("").split(by)[0];
const gone = text("a").split("="); gone.pop();
const after: string = gone[0];
const cut = text("a").split("="); cut.length = 0;
const later: string = cut[cut.length - 1];
const kept = text("a").split("="), chars = text("").split("");
const next: string = kept[1], char: string = chars[chars.length - 1], { [Number("0")]: sep } = "=", taken: string = text("").split(sep)[0];
const groups = text("ab").split(/(x)?b/);
const group: string = groups[groups.length - 1];
const spread: string = text("a").split(...(["=", 0] as [string, number])).pop()!;
console.log(none, nothing, border, few, second, lastButOne, lastOfNone, unknown, after, later, next, char, taken, group, spread);
export { };
