// Places of the program shown in its own text, with what is said of each below it, as compilers do.
import { relative } from "node:path";
import ts from "typescript";
import { joinOf, type Module } from "./bundle.ts";

/** How it is shown: with colours or not, and how many columns there are. */
export interface Look { colors: boolean; columns: number }
/** Something said of a place. (`main`: what the message is about. The others say how it comes to that.) */
export interface Mark { node: ts.Node; says: string; main?: boolean; result?: boolean }
type Tint = "red" | "blue" | "bold";
const TINTS: Record<Tint, string> = { red: "1;31", blue: "1;34", bold: "1" };
const tint = (look: Look, as: Tint, text: string): string => (look.colors && text ? `\u001b[${TINTS[as]}m${text}\u001b[0m` : text);

/** What is underlined of it: of something that is declared its name, and of a result the type that it has to be of. */
function seen(n: ts.Node, result: boolean | undefined, f: ts.SourceFile): [from: number, to: number] {
  const whole = (x: ts.Node): [number, number] => [x.getStart(f), x.getEnd()];
  if (ts.isFunctionLike(n)) {
    if (result && n.type) return whole(n.type);
    if (n.name) return whole(n.name);
    if (ts.isArrowFunction(n)) return whole(n.equalsGreaterThanToken);
    const word = n.getChildren(f).find((c) => c.kind === ts.SyntaxKind.FunctionKeyword || c.kind === ts.SyntaxKind.ConstructorKeyword);
    return whole(word ?? n);
  }
  if (ts.isForOfStatement(n)) return whole(n.expression);
  if (ts.isClassLike(n)) return whole(n.name ?? n.getChildren(f).find((c) => c.kind === ts.SyntaxKind.ClassKeyword) ?? n);
  if (ts.isVariableDeclaration(n) || ts.isParameter(n) || ts.isPropertyDeclaration(n) || ts.isPropertySignature(n) || ts.isBindingElement(n)) return whole(n.name);
  return whole(n);
}

// (what a terminal would obey, and what turns the order of the text round, is not handed on to it)
const OBEYED = /[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu;
const WIDE = /[\u1100-\u115f\u2e80-\u303e\u3041-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6\u{1f300}-\u{1faff}\u{20000}-\u{3fffd}]/u, NONE = /[\p{Mn}\p{Me}\u200b-\u200d]/u;
const plain = (text: string): string => text.replace(/\t/g, "    ").replace(OBEYED, "\ufffd");
/** So many columns a terminal takes for it. */
const columnsOf = (text: string): number => { let n = 0; for (const c of text) n += NONE.test(c) ? 0 : WIDE.test(c) ? 2 : 1; return n; };

interface Line { file: Module; line: number; text: string; marks: { from: number; to: number; says: string; main: boolean }[] }

/** The part of the line that is shown where it does not fit, as its first and its last column. */
function part(widths: readonly number[], from: number, to: number, room: number): [number, number] {
  const sum = (a: number, b: number): number => { let n = 0; for (let i = a; i < b; i++) n += widths[i]!; return n; };
  if (sum(0, widths.length) <= room) return [0, widths.length];
  // (a third of what is left stands before it, for what comes after says more often what it is about)
  let a = from, b = Math.max(to, from + 1), left = room - 2 - sum(a, b), before = Math.floor(left / 3);
  while (a > 0 && widths[a - 1]! <= before) { before -= widths[--a]!; left -= widths[a]!; }
  while (b < widths.length && widths[b]! <= left) left -= widths[b++]!;
  while (a > 0 && widths[a - 1]! <= left) left -= widths[--a]!;
  while (b > from + 1 && sum(a, b) > room - 2) b--;
  return [a, b];
}

/** The lines where the marks stand, each with what is said of it, and below them what is said of it all. */
export function frame(marks: readonly Mark[], notes: readonly string[], look: Look): string[] {
  const lines: Line[] = [];
  for (const { node, says, main, result } of marks) {
    const f = node.getSourceFile(), join = joinOf(f), [from, to] = seen(node, result, f);
    const begin = join?.origin(from) ?? { file: f as Module, pos: from }, end = join?.origin(Math.max(from, to - 1), true) ?? { file: f as Module, pos: to - 1 };
    const { file, pos } = begin, { line, character } = file.getLineAndCharacterOfPosition(pos), starts = file.getLineStarts();
    const text = file.text.slice(starts[line]!, starts[line + 1] ?? file.text.length).replace(/[\r\n\u2028\u2029]+$/, "");
    // (of what goes over several lines the first)
    const last = end.file === file && end.pos >= pos ? Math.min(text.length, character + end.pos - pos + 1) : character + 1;
    let at = lines.find((l) => l.file === file && l.line === line);
    if (!at) lines.push((at = { file, line, text, marks: [] }));
    const same = at.marks.find((m) => m.from === character && m.to === last);
    if (same) { same.says = [same.says, says].filter(Boolean).join("; "); same.main ||= main === true; } else at.marks.push({ from: character, to: last, says, main: main === true });
  }
  const first = lines.find((l) => l.marks.some((m) => m.main)) ?? lines[0]!, files = [first.file, ...new Set(lines.map((l) => l.file).filter((f) => f !== first.file))];
  const gutter = String(Math.max(...lines.map((l) => l.line + 1))).length, bar = tint(look, "blue", "|"), empty = `${" ".repeat(gutter + 1)}${bar}`, out: string[] = [];
  const row = (n: string, text: string): string => `${tint(look, "blue", n.padStart(gutter))} ${bar}${text && ` ${text}`}`;
  for (const [i, file] of files.entries()) {
    const its = lines.filter((l) => l.file === file).sort((a, b) => a.line - b.line), to = (i === 0 ? first : its[0]!), on = to.marks.find((m) => m.main) ?? to.marks[0]!;
    out.push(`${" ".repeat(gutter)}${tint(look, "blue", i === 0 ? "-->" : ":::")} ${relative(process.cwd(), file.fileName)}:${to.line + 1}:${on.from + 1}`, empty);
    for (const [j, l] of its.entries()) {
      const before = its[j - 1];
      if (before && l.line === before.line + 2) { const s = file.getLineStarts(); out.push(...told({ file, line: l.line - 1, text: file.text.slice(s[l.line - 1]!, s[l.line]!).replace(/[\r\n\u2028\u2029]+$/, ""), marks: [] }, look, gutter, row)); }
      else if (before && l.line > before.line + 1) out.push(tint(look, "blue", "..."));
      out.push(...told(l, look, gutter, row));
    }
  }
  return [...out, empty, ...(notes.length ? [...notes.map((n) => `${" ".repeat(gutter + 1)}${tint(look, "blue", "=")} ${plain(n)}`)] : [])];
}

/** One line of the program, and below it a line for each thing that is said of it. */
function told(l: Line, look: Look, gutter: number, row: (n: string, text: string) => string): string[] {
  const out: string[] = [], room = Math.max(40, look.columns - gutter - 3), chars: { text: string; at: number }[] = [];
  let at = 0;
  for (const c of l.text) { chars.push({ text: plain(c), at }); at += c.length; }
  const widths = chars.map((c) => columnsOf(c.text)), index = (of: number): number => { const i = chars.findIndex((c) => c.at >= of); return i < 0 ? chars.length : i; };
  let shown: [number, number] | undefined;
  const put = ([a, b]: [number, number]): void => { shown = [a, b]; out.push(row(String(l.line + 1), `${a > 0 ? "…" : ""}${chars.slice(a, b).map((c) => c.text).join("")}${b < chars.length ? "…" : ""}`.trimEnd())); };
  if (!l.marks.length) put(part(widths, 0, 0, room));
  for (const m of [...l.marks].sort((a, b) => a.from - b.from || a.to - b.to)) {
    const from = index(m.from), to = Math.max(from, index(m.to));
    // (where the line is too long for all of them it is shown once more)
    if (!shown || from < shown[0] || from >= shown[1] && shown[1] < chars.length) put(part(widths, from, to, room));
    const [a, b] = shown!, sum = (x: number, y: number): number => widths.slice(x, y).reduce((n, w) => n + w, 0);
    const as = m.main ? "red" : "blue", line = (m.main ? "^" : "-").repeat(Math.max(1, sum(from, Math.min(to, b))));
    out.push(row("", `${" ".repeat((a > 0 ? 1 : 0) + sum(a, from))}${tint(look, as, `${line}${m.says && ` ${plain(m.says)}`}`)}`));
  }
  return out;
}
/** What begins a message. */
export const heading = (kind: "error" | "note", text: string, look: Look): string => `${tint(look, kind === "error" ? "red" : "blue", kind)}${tint(look, "bold", `: ${plain(text)}`)}`;
