// The type IR as text, for people.
import { formatTy, type Instr, type Test } from "./ir.ts";
import { position } from "./check.ts";
import type { Lowered } from "./lower.ts";

export function show(l: Lowered): string {
  const { fns, classes } = l.program;
  const goal = (q: number): string => { const g = l.places[q]!.goal; return g !== undefined ? ` : ${formatTy(l.program, g, l.typeNames, l.copies)}` : ""; };
  const p = (q: number): string => (l.places[q]!.kind === "value" ? `%${q}` : `${l.places[q]!.name.replace(/\s+/g, "_")}%${q}`);
  const ps = (qs: number[], more?: number): string => [...qs.map(p), ...(more === undefined ? [] : [`...${p(more)}`])].join(", ");
  const test = (t: Test): string => (t[0] === "inst" ? `instanceof ${p(t[1])}` : t[0] === "has" ? `has .${t[1]}` : t[0] === "same" ? `=== ${p(t[1])}` : t[0] === "there" ? `there is ${p(t[1])}` : t[0] === "value" ? (t[1] === "bits" ? `& ${t[2]} === ${t[3]}` : `>= ${t[2]}`) : t[0] === "tag" ? `.${t[1]} === ${p(t[2])}` : t[0] === "number" ? (t[2] === "bits" ? `(.${t[1]} & ${t[3]}) === ${t[4]}` : `.${t[1]} >= ${t[3]}`) : t[0] === "prop" ? `.${t[1]} is ${t[2][0] === "truthy" ? "truthy" : t[2][0] === "typeof" ? `typeof ${t[2][1]}` : t[2][0] === "arr" ? "an array" : `instanceof ${p(t[2][1])}`}` : t[0] === "typeof" ? `a typeof ${t[1]}` : t[0] === "truthy" ? "truthy" : t[0] === "sparse" ? "an array with a hole" : t[0] === "made" ? `made as ${t[1]}` : t[0] === "unsaid" ? `of a type that says nothing of .${t[1]}` : t[0] === "isa" ? `of the type ${formatTy(l.program, t[1], l.typeNames, l.copies)}` : t[0] === "born" ? `with .${t[1]} from the start` : t[0] === "body" ? `the function ${t[1]}` : "an array");
  const text = (i: Instr): string => {
    switch (i[0]) {
      case "prim": return `${p(i[1])} = ${i[2]}`;
      case "const": return `${p(i[1])} = ${i[2] === "str" ? JSON.stringify(i[3]) : i[2] === "big" ? `${i[3]}n` : i[3]}`;
      case "undef": return `${p(i[1])} = undefined`;
      case "null": return `${p(i[1])} = null`;
      case "op": return `${p(i[1])} = ${i[3] ? "plus" : "op"} ${ps(i[2])}`;
      case "bitwise": return `${p(i[1])} = ${p(i[2])} ${i[4]} ${p(i[3])}`;
      case "update": return `${p(i[1])} = ${p(i[2])}.${i[3]} ${i[5]}= ${p(i[4])}`;
      case "fn": return `${p(i[1])} = function ${fns[i[2]]!.name}`;
      case "cls": return `${p(i[1])} = class ${classes[i[2]]!.name}${i[3] === null ? "" : ` extends ${p(i[3])}`}`;
      case "obj": return `${p(i[1])} = {}${i[2] ? ` (${l.program.shapes[i[2]]!.join(", ")})` : ""}`;
      case "arr": return `${p(i[1])} = []${i[2] ? ` (${i[2]})` : ""}`;
      case "outside": return `${p(i[1])} = outside`;
      case "typed": return `${p(i[1])} = typed ${formatTy(l.program, i[2], l.typeNames, l.copies)}`;
      case "nums": return `${p(i[1])} = numbers`;
      case "lib": return `${p(i[1])} = library(${ps(i[2])})`;
      case "copy": return `${p(i[1])} = ${p(i[2])}${goal(i[1]) && `      goal${goal(i[1])}`}`;
      case "assume": return `${p(i[1])} = ${p(i[2])} where ${i[4] ? "" : "not "}${test(i[3])}`;
      case "get": return `${p(i[1])} = ${p(i[2])}.${i[3]}${goal(i[1]) && `      goal${goal(i[1])}`}`;
      case "set": return `${p(i[1])}.${i[2]} = ${p(i[3])}`;
      case "own": return `${p(i[1])} = own ${p(i[2])}.${i[3]}${goal(i[1]) && `      goal${goal(i[1])}`}`;
      case "accessor": return `${p(i[1])} = ${i[4] ? "getter" : "setter"} of ${p(i[2])}.${i[3] ?? "*"}${i[5] ? ", or of what it finds" : ""}`;
      case "protoOf": return `${p(i[1])} = the prototype of ${p(i[2])}`;
      case "relink": return `the prototype of ${p(i[1])} := ${p(i[2])}`;
      case "home": return `${p(i[1])} = the prototype of the class ${classes[i[2]]!.name}`;
      case "target": return `${p(i[1])} = what \`new\` has made ${p(i[2])} of`;
      case "delete": return `delete ${p(i[1])}.${i[2] ?? "*"}`;
      case "shrink": return `shrink ${p(i[1])}`;
      case "define": return `${p(i[1])}.${i[2]} := ${p(i[3])}`;
      case "preset": return `${p(i[1])}.${i[2]} := ${p(i[3])} (the library's)`;
      case "getter": case "setter": return `${p(i[1])}.${i[2]} ${i[0] === "getter" ? "from" : "to"} ${p(i[3])}${i[0] === "setter" && i[4] ? " (beside a getter)" : ""}`;
      case "getSuper": return `${p(i[1])} = ${p(i[3])}.${i[4]} this ${p(i[2])}`;
      case "index": return `${p(i[1])} = ${p(i[2])}[${p(i[3])}]${i[4] ? " (in bounds)" : ""}`;
      case "setIndex": return `${p(i[1])}[${p(i[2])}] = ${p(i[3])}${i[5] ? ` (but ${i[5].join(", ")})` : ""}`;
      case "defineIndex": return `${p(i[1])}[${p(i[2])}] := ${p(i[3])}`;
      case "accessorIndex": return `${p(i[1])}[${p(i[2])}] ${i[4] ? "from" : "to"} ${p(i[3])}`;
      case "elem": return `${p(i[1])} = each ${p(i[2])}`;
      case "putElem": return `${p(i[1])} gets ${p(i[2])}`;
      case "putNamed": return `${p(i[1])} gets ${p(i[2])} under any name but an element's`;
      case "spread": return `${p(i[1])} from ${i[4]} gets ...${p(i[2])} from ${i[3]}`;
      case "assign": return `${p(i[1])} gets all of ${p(i[2])}${i[3].length ? ` but ${i[3].join(", ")}` : ""}`;
      case "values": return `${p(i[1])} = all in ${p(i[2])}`;
      case "coerce": return `to primitive ${p(i[1])}`;
      case "call": return `${p(i[1])} = ${p(i[2])}(${ps(i[4], i[5])}) this ${p(i[3])}`;
      case "callm": return `${p(i[1])} = ${p(i[2])}.${i[3]}(${ps(i[4], i[5])})`;
      case "callSuper": return `${p(i[1])} = ${p(i[3])}.${i[4]}(${ps(i[5], i[6])}) this ${p(i[2])}`;
      case "new": return `${p(i[1])} = new ${p(i[2])}(${ps(i[3], i[4])})`;
      case "super": return `super ${classes[i[2]]!.name}(${ps(i[3], i[4])}) this ${p(i[1])}`;
      case "throw": return `throw ${p(i[1])}`;
      case "catch": return `${p(i[1])} = caught`;
      case "norule": return `no rule: ${i[1]}`;
    }
  };
  const out: string[] = [];
  for (const c of classes) out.push(`class ${c.name}${c.parent === null ? "" : ` extends ${classes[c.parent]!.name}`}${c.once ? "" : " (evaluated more than once)"}: ${c.members.map((m) => (m[1] === "method" ? m[0] : `${m[0]}=`)).join(" ") || "no methods"}`);
  fns.forEach((f, n) => {
    out.push("", `${f.name}(${[`this%${f.self}${goal(f.self)}`, ...f.params.map((q) => p(q) + goal(q)), ...(f.rest === null ? [] : [`...${p(f.rest)}`])].join(", ")}) -> %${f.ret}${goal(f.ret)}`);
    f.code.forEach((i, j) => out.push(`  ${text(i).padEnd(66)} ${position(l.at[n]![j]!)}`));
  });
  return out.join("\n");
}
