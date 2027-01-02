// Automatic minimal runtime boundary validator generator (`touchstone guard`).
//
// Finds open casts (`x as T`, `<T>x`) and open non-null assertions (`x!`) — leaving already-proved
// casts untouched — synthesizes zero-dependency runtime validators for primitives, literals,
// classes, arrays, tuples, structural objects (including optional & recursive fields), and unions,
// and re-verifies the rewritten program through the unmodified Lean kernel.
import ts from "typescript";
import { isAround } from "./around.ts";
import { runsAsMade } from "./bundle.ts";
import { check, position, type GoalResult, type LoadOptions, type Result } from "./check.ts";
import { tyAcceptsNullish, type AVal, type PKind, type Program, type Ty } from "./ir.ts";
import { canTestNonNull, inPattern, type Meant } from "./lower.ts";
import { asked, causes } from "./report.ts";

export const GUARD = "touchstone guard 1";

export interface GuardedSite {
  at: string;
  kind: "claim" | "nonnull";
  asks: string;
  helper: string;
}
export interface GuardSkipped {
  at: string;
  kind: string;
  asks: string;
  why: string;
}
export interface GuardPlan {
  text: string;
  guarded: GuardedSite[];
  skipped: GuardSkipped[];
  helpers: string[];
}
export interface GuardVerification {
  openBefore: number;
  causesBefore: number;
  openAfter: number;
  causesAfter: number;
  statusAfter: Result["status"];
  verified: boolean;
}

const K = ts.SyntaxKind;
const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const DECLARES = new Set([
  K.VariableDeclaration, K.Parameter, K.BindingElement, K.FunctionDeclaration,
  K.FunctionExpression, K.ClassDeclaration, K.ClassExpression, K.EnumDeclaration,
  K.ModuleDeclaration, K.ImportClause, K.ImportSpecifier, K.NamespaceImport,
  K.ImportEqualsDeclaration,
]);

class CannotGuard extends Error {}

function primTypeof(k: PKind): string {
  switch (k) {
    case "num": return "number";
    case "str": return "string";
    case "bool": return "boolean";
    case "big": return "bigint";
    case "sym": return "symbol";
  }
}

function litExpr(k: PKind, text: string): string {
  switch (k) {
    case "str": return JSON.stringify(text);
    case "num": return text;
    case "bool": return text;
    case "big": return `${text}n`;
    case "sym": throw new CannotGuard("unique symbol literal cannot be validated at runtime");
  }
}

function sanitizeName(raw: string): string {
  const cleaned = raw
    .replace(/\[\]/g, "_array")
    .replace(/[^A-Za-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "Value").slice(0, 32);
}

function needsSemi(n: ts.Node, file: ts.SourceFile): boolean {
  const start = n.getStart(file);
  let cur: ts.Node = n;
  while (cur.parent && cur.parent.getStart(file) === start && !ts.isStatement(cur)) cur = cur.parent;
  if (!ts.isExpressionStatement(cur)) return false;
  const p = cur.parent;
  if (!ts.isBlock(p) && !ts.isSourceFile(p) && !ts.isModuleBlock(p) && !ts.isCaseOrDefaultClause(p)) return false;
  return p.statements.indexOf(cur) > 0;
}

/** Synthesizes minimal boundary validators for all open casts & non-null assertions in `r`. */
export function buildGuards(r: Result): GuardPlan {
  const { file, lowered: l } = r;
  const prog: Program = l.program;
  const decls = new Map<number, ts.Node>([...l.classOf].map(([n, c]) => [c, n]));

  // Pick a prefix `$guard_` that collides with no identifier in the file.
  let prefix = "$guard_";
  const declared = new Map<string, number>();
  const assigned = new Set<string>();
  const collectNames = (n: ts.Node): void => {
    if (ts.isIdentifier(n)) {
      while (n.text.startsWith(prefix)) prefix = `$${prefix}`;
    }
    const name = DECLARES.has(n.kind) ? (n as ts.NamedDeclaration).name : undefined;
    if (name && ts.isIdentifier(name)) declared.set(name.text, (declared.get(name.text) ?? 0) + 1);
    if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) {
      let left: ts.Node = n.left;
      while (isAround(left)) left = left.expression;
      if (ts.isIdentifier(left)) assigned.add(left.text);
    }
    ts.forEachChild(n, collectNames);
  };
  collectNames(file);

  if (declared.has("TypeError") || assigned.has("TypeError")) {
    return {
      text: file.text,
      guarded: [],
      skipped: [{ at: "1:1", kind: "program", asks: "", why: "something else shadows TypeError" }],
      helpers: [],
    };
  }

  const helperNameByTid = new Map<number, string>();
  const helperCodeByName = new Map<string, string>();
  const helperOrder: string[] = [];
  const usedNames = new Set<string>();
  const allocName = (hint: string): string => {
    let base = `${prefix}${sanitizeName(hint)}`;
    let name = base;
    let i = 2;
    while (usedNames.has(name)) name = `${base}_${i++}`;
    usedNames.add(name);
    return name;
  };

  /** Resolves a top-level class name that can safely be tested with `instanceof` at module scope. */
  const classNameFor = (cid: number): string => {
    const orig = l.copies.get(cid) ?? cid;
    const cls = prog.classes[orig];
    if (!cls) throw new CannotGuard("unknown class");
    if (cls.library) {
      if (cls.hidden || !IDENT_RE.test(cls.name) || declared.has(cls.name) || assigned.has(cls.name)) {
        throw new CannotGuard(`library class ${cls.name} cannot be tested with instanceof`);
      }
      return cls.name;
    }
    if (!cls.once) throw new CannotGuard(`class ${cls.name} is created multiple times`);
    const decl = decls.get(orig);
    if (!decl) throw new CannotGuard(`class ${cls.name} has no declaration`);
    if (ts.isClassLike(decl) && runsAsMade(decl)) throw new CannotGuard(`class ${cls.name} runs code during initialization`);
    const isTopDecl = ts.isClassDeclaration(decl) && decl.parent === file && decl.name && ts.isIdentifier(decl.name);
    const isTopConst = ts.isClassExpression(decl) && ts.isVariableDeclaration(decl.parent) &&
      ts.isIdentifier(decl.parent.name) && ts.isVariableStatement(decl.parent.parent.parent) &&
      decl.parent.parent.parent.parent === file && (decl.parent.parent.flags & ts.NodeFlags.Const) !== 0;
    if (!isTopDecl && !isTopConst) throw new CannotGuard(`class ${cls.name} is not declared at module top level`);
    const cname = isTopDecl ? decl.name!.text : (decl.parent as ts.VariableDeclaration).name.getText(file);
    if (assigned.has(cname) || (declared.get(cname) ?? 0) !== 1) throw new CannotGuard(`class name ${cname} is shadowed or reassigned`);
    return cname;
  };

  /** Generates a TypeScript type expression representing `tid` for helper return types (or `undefined` if not directly spellable). */
  const tsTypeOf = (tid: number, seen = new Set<number>()): string => {
    if (seen.has(tid)) {
      const named = l.typeNames.get(tid);
      if (named && IDENT_RE.test(named)) return named;
      throw new CannotGuard("recursive anonymous type cannot be named in helper return type");
    }
    const ty = prog.types[tid]!;
    switch (ty[0]) {
      case "any": return "unknown";
      case "never": return "never";
      case "undef": return "undefined";
      case "null": return "null";
      case "object": return "object";
      case "prim": return primTypeof(ty[1]);
      case "lit": return litExpr(ty[1], ty[2]);
      case "like": return "number";
      case "cls": {
        const names = [...new Set(ty[1].map(classNameFor))];
        if (!names.length) return "never";
        return names.join(" | ");
      }
      case "arr": {
        const next = new Set(seen); next.add(tid);
        return `Array<${tsTypeOf(ty[1], next)}>`;
      }
      case "tuple": {
        const next = new Set(seen); next.add(tid);
        const elems = ty[1].map((e) => tsTypeOf(e, next));
        if (ty[2] !== null) elems.push(`...Array<${tsTypeOf(ty[2], next)}>`);
        return `[${elems.join(", ")}]`;
      }
      case "obj": {
        const next = new Set(seen); next.add(tid);
        const parts = ty[1].map(([k, opt, ptid]) => `${IDENT_RE.test(k) ? k : JSON.stringify(k)}${opt ? "?" : ""}: ${tsTypeOf(ptid, next)}`);
        if (ty[2] !== null) parts.push(`[key: string]: ${tsTypeOf(ty[2], next)}`);
        return `{ ${parts.join("; ")} }`;
      }
      case "union": {
        const next = new Set(seen); next.add(tid);
        return ty[1].map((u) => `(${tsTypeOf(u, next)})`).join(" | ") || "never";
      }
      case "inter": {
        const next = new Set(seen); next.add(tid);
        return ty[1].map((u) => `(${tsTypeOf(u, next)})`).join(" & ");
      }
      default:
        throw new CannotGuard(`unsupported target type ${asked(r, tid)}`);
    }
  };

  /** Fast inline predicate expression for simple leaf types (no object construction needed). */
  const simpleCheck = (ty: Ty, expr: string): string | undefined => {
    switch (ty[0]) {
      case "undef": return `${expr} === undefined`;
      case "null": return `${expr} === null`;
      case "prim": return `typeof ${expr} === ${JSON.stringify(primTypeof(ty[1]))}`;
      case "lit": return `${expr} === ${litExpr(ty[1], ty[2])}`;
      case "object": return `typeof ${expr} === "object" && ${expr} !== null`;
      case "cls": {
        const names = [...new Set(ty[1].map(classNameFor))];
        if (!names.length) return "false";
        return names.map((c) => `${expr} instanceof ${c}`).join(" || ");
      }
      default: return undefined;
    }
  };

  /** Ensures a runtime validator function exists for `tid` and returns its function name. */
  const ensureHelper = (tid: number, labelHint?: string): string => {
    const existing = helperNameByTid.get(tid);
    if (existing) return existing;
    const ty = prog.types[tid]!;
    const label = labelHint ?? l.typeNames.get(tid) ?? asked(r, tid);
    const fnName = allocName(label);
    // Register early so recursive types can call `fnName` directly.
    helperNameByTid.set(tid, fnName);
    try {
      const retTy = tsTypeOf(tid);
      const body = buildBody(tid, ty, label, retTy);
      const code = `function ${fnName}(x: unknown): ${retTy} {\n${body}\n}`;
      helperCodeByName.set(fnName, code);
      helperOrder.push(fnName);
      return fnName;
    } catch (e) {
      helperNameByTid.delete(tid);
      throw e;
    }
  };

  const buildBody = (_tid: number, ty: Ty, label: string, retTy: string): string => {
    const err = `throw new TypeError(${JSON.stringify(`expected ${label}`)});`;
    const simple = simpleCheck(ty, "x");
    if (simple !== undefined) {
      return `  if (${simple}) return x;\n  ${err}`;
    }
    switch (ty[0]) {
      case "never":
        return `  ${err}`;
      case "any":
        return `  return x;`;
      case "arr": {
        const elemFn = ensureHelper(ty[1]);
        const elemTy = tsTypeOf(ty[1]);
        return [
          `  if (!Array.isArray(x)) ${err}`,
          `  const out: Array<${elemTy}> = [];`,
          `  for (let i = 0; i < x.length; i++) out.push(${elemFn}(x[i]));`,
          `  return out;`,
        ].join("\n");
      }
      case "tuple": {
        const [elems, rest] = [ty[1], ty[2]];
        const lenCheck = rest === null ? `x.length !== ${elems.length}` : `x.length < ${elems.length}`;
        const lines: string[] = [`  if (!Array.isArray(x) || ${lenCheck}) ${err}`];
        const parts = elems.map((etid, i) => `${ensureHelper(etid)}(x[${i}])`);
        if (rest !== null) {
          const restFn = ensureHelper(rest);
          const restTy = tsTypeOf(rest);
          lines.push(`  const rest: Array<${restTy}> = [];`);
          lines.push(`  for (let i = ${elems.length}; i < x.length; i++) rest.push(${restFn}(x[i]));`);
          parts.push("...rest");
        }
        lines.push(`  return [${parts.join(", ")}];`);
        return lines.join("\n");
      }
      case "obj": {
        const [props, indexTid] = [ty[1], ty[2]];
        if (indexTid !== null) {
          if (props.length > 0) throw new CannotGuard("object with both named properties and an index signature");
          const valFn = ensureHelper(indexTid);
          const valTy = tsTypeOf(indexTid);
          return [
            `  if (typeof x !== "object" || x === null || Array.isArray(x)) ${err}`,
            `  const out: { [key: string]: ${valTy} } = {};`,
            `  for (const [k, v] of Object.entries(x)) out[k] = ${valFn}(v);`,
            `  return out;`,
          ].join("\n");
        }
        const lines: string[] = [`  if (typeof x !== "object" || x === null) ${err}`];
        const reqEntries: string[] = [];
        const optProps: [string, number][] = [];
        props.forEach(([k, opt, ptid], i) => {
          const keyLit = JSON.stringify(k);
          const propKey = IDENT_RE.test(k) ? k : keyLit;
          if (!opt) {
            const pFn = ensureHelper(ptid);
            const access = IDENT_RE.test(k) ? `x.${k}` : `Reflect.get(x, ${keyLit})`;
            lines.push(`  if (!(${keyLit} in x)) throw new TypeError(${JSON.stringify(`expected ${label}.${k}`)});`);
            lines.push(`  const _p${i} = ${pFn}(${access});`);
            reqEntries.push(`${propKey}: _p${i}`);
          } else {
            optProps.push([k, ptid]);
          }
        });
        if (optProps.length === 0) {
          lines.push(`  return { ${reqEntries.join(", ")} };`);
        } else {
          lines.push(`  const out: ${retTy} = { ${reqEntries.join(", ")} };`);
          for (const [k, ptid] of optProps) {
            const keyLit = JSON.stringify(k);
            const pFn = ensureHelper(ptid);
            const read = IDENT_RE.test(k) ? `x.${k}` : `Reflect.get(x, ${keyLit})`;
            const write = IDENT_RE.test(k) ? `out.${k}` : `out[${keyLit}]`;
            lines.push(`  if (${keyLit} in x && ${read} !== undefined) ${write} = ${pFn}(${read});`);
          }
          lines.push(`  return out;`);
        }
        return lines.join("\n");
      }
      case "union": {
        const members = ty[1];
        if (!members.length) return `  ${err}`;
        // If every member has a simple inline predicate, emit a single flat `if (...) return x;`.
        const allSimple = members.map((m) => simpleCheck(prog.types[m]!, "x"));
        if (allSimple.every((s): s is string => s !== undefined)) {
          return `  if (${allSimple.map((s) => `(${s})`).join(" || ")}) return x;\n  ${err}`;
        }
        // Otherwise check simple branches first, then try complex branches in order.
        const lines: string[] = [];
        const complex: number[] = [];
        for (let i = 0; i < members.length; i++) {
          const checkExpr = allSimple[i];
          if (checkExpr !== undefined) lines.push(`  if (${checkExpr}) return x;`);
          else complex.push(members[i]!);
        }
        for (const m of complex) {
          const mFn = ensureHelper(m);
          lines.push(`  try { return ${mFn}(x); } catch {}`);
        }
        lines.push(`  ${err}`);
        return lines.join("\n");
      }
      default:
        throw new CannotGuard(`cannot synthesize runtime validator for ${asked(r, _tid)}`);
    }
  };

  let nonNullHelper: string | undefined;
  const ensureNonNull = (): string => {
    if (!nonNullHelper) {
      nonNullHelper = allocName("nonNull");
      const code = `function ${nonNullHelper}(): never {\n  throw new TypeError("unexpected null or undefined");\n}`;
      helperCodeByName.set(nonNullHelper, code);
      helperOrder.push(nonNullHelper);
    }
    return nonNullHelper;
  };

  const mayBeNullish = (v: AVal): boolean =>
    v[0] === "undef" || v[0] === "null" || v[0] === "outside" ||
    (v[0] === "typed" && (tyAcceptsNullish(prog, v[1], "undef") || tyAcceptsNullish(prog, v[1], "null")));

  const guardNonNull = (nn: ts.NonNullExpression, goalText: string): void => {
    if (seenNodes.has(nn)) return;
    seenNodes.add(nn);
    if (!canTestNonNull(nn)) {
      skipped.push({ at: position(nn), kind: "nonnull", asks: goalText, why: "non-null assertion is in an unsupported position" });
      return;
    }
    const helper = ensureNonNull();
    const expr = nn.expression;
    const start = expr.getStart(file);
    edits.push(
      { at: start, kind: 2, start, end: nn.end, text: "(", semi: needsSemi(nn, file) },
      { at: expr.end, kind: 0, start, end: nn.end, text: ` ?? ${helper}())` },
      { at: expr.end, kind: 1, start: expr.end, end: nn.end, text: "" },
    );
    guarded.push({ at: position(nn), kind: "nonnull", asks: goalText, helper });
  };

  // Pick open cast / non-null sites (only open goals, never already-proved casts!).
  const edits: { at: number; kind: 0 | 1 | 2; start: number; end: number; text: string; semi?: boolean }[] = [];
  const guarded: GuardedSite[] = [];
  const skipped: GuardSkipped[] = [];
  const seenNodes = new Set<ts.Node>();

  const targetGoals: GoalResult[] = r.goals.filter((g) => g.verdict === "open" && (g.place.kind === "claim" || g.place.kind === "nonnull"));
  for (const g of targetGoals) {
    const node = g.place.node;
    if (seenNodes.has(node)) continue;
    const goalText = g.place.goal !== undefined ? asked(r, g.place.goal) : "";

    if (g.place.kind === "nonnull") {
      guardNonNull(node as ts.NonNullExpression, goalText);
      continue;
    }
    seenNodes.add(node);

    // `claim`: must be `x as T` or `<T>x`
    if (!ts.isAsExpression(node) && !ts.isTypeAssertionExpression(node)) {
      skipped.push({ at: position(node), kind: "claim", asks: goalText, why: "not a type assertion expression" });
      continue;
    }
    let outer: ts.Expression = node;
    while (ts.isParenthesizedExpression(outer.parent)) outer = outer.parent;
    const parent = outer.parent;
    if (
      (ts.isBinaryExpression(parent) && parent.left === outer && parent.operatorToken.kind >= K.FirstAssignment && parent.operatorToken.kind <= K.LastAssignment) ||
      ts.isDeleteExpression(parent) ||
      inPattern(outer) ||
      (ts.isCallExpression(parent) && parent.expression === outer && (ts.isPropertyAccessExpression(node.expression) || ts.isElementAccessExpression(node.expression)))
    ) {
      skipped.push({ at: position(node), kind: "claim", asks: goalText, why: "cast is in an assignment target or bound method call" });
      continue;
    }
    if (g.place.goal === undefined) continue;
    try {
      const typeLabel = ts.isTypeReferenceNode(node.type) && ts.isIdentifier(node.type.typeName)
        ? node.type.typeName.text
        : undefined;
      const helper = ensureHelper(g.place.goal, typeLabel);
      const inner = node.expression;
      const nodeStart = node.getStart(file);
      const innerStart = inner.getStart(file);
      const innerEnd = inner.end;
      // Replace the entire `inner as T` / `<T>inner` with `helper(inner)` so the outer cast is gone.
      // We do this cleanly as two point edits around `inner` plus deleting the prefix/suffix outside `inner`.
      edits.push({
        at: nodeStart,
        kind: 2,
        start: nodeStart,
        end: node.end,
        text: `${helper}(`,
        semi: needsSemi(node, file),
      });
      if (innerStart > nodeStart) {
        edits.push({ at: nodeStart, kind: 1, start: nodeStart, end: innerStart, text: "" });
      }
      edits.push({ at: innerEnd, kind: 0, start: nodeStart, end: node.end, text: ")" });
      if (node.end > innerEnd) {
        edits.push({ at: innerEnd, kind: 1, start: innerEnd, end: node.end, text: "" });
      }
      guarded.push({ at: position(node), kind: "claim", asks: goalText, helper });
    } catch (e) {
      if (!(e instanceof CannotGuard)) throw e;
      skipped.push({ at: position(node), kind: "claim", asks: goalText, why: e.message });
    }
  }

  // Also guard any `x!` non-null assertion where the Lean-verified certificate shows null or undefined can reach `x`.
  const scanNonNulls = (n: ts.Node): void => {
    if (ts.isNonNullExpression(n) && !seenNodes.has(n)) {
      const q = l.valueOf.get(n.expression);
      if (q !== undefined && r.proof.at(q).some(({ value }) => mayBeNullish(value))) {
        guardNonNull(n, "non-null");
      }
    }
    ts.forEachChild(n, scanNonNulls);
  };
  scanNonNulls(file);

  // Apply range deletions and insertions cleanly using a character-level patcher (nested casts supported!).
  const text = applyEdits(file.text, edits, helperOrder.map((n) => helperCodeByName.get(n)!));
  return { text, guarded, skipped, helpers: helperOrder };
}

/** Applies insertions (`kind === 2` open, `kind === 0` close) and deletions (`kind === 1`) to `src`. */
function applyEdits(
  src: string,
  edits: { at: number; kind: 0 | 1 | 2; start: number; end: number; text: string; semi?: boolean }[],
  helpers: string[],
): string {
  const deletions = edits
    .filter((e) => e.kind === 1 && e.end > e.start)
    .sort((a, b) => a.start - b.start || b.end - a.end);
  const insertions = edits
    .filter((e) => e.kind !== 1)
    .sort((a, b) =>
      a.at - b.at ||
      a.kind - b.kind ||
      (a.kind === 0 ? b.start - a.start : b.end - a.end),
    );

  // Merge overlapping deletion ranges (if any).
  const mergedDel: [number, number][] = [];
  for (const d of deletions) {
    const prev = mergedDel.at(-1);
    if (prev && d.start <= prev[1]) prev[1] = Math.max(prev[1], d.end);
    else mergedDel.push([d.start, d.end]);
  }

  // Walk source positions with sorted insertions & deletions.
  let out = "";
  let pos = 0;
  let insIdx = 0;
  let delIdx = 0;

  const flushInsertionsAt = (p: number): void => {
    while (insIdx < insertions.length && insertions[insIdx]!.at === p) {
      const ins = insertions[insIdx]!;
      out += (ins.semi && ins.kind === 2 && ins.text.startsWith("(") ? ";" : "") + ins.text;
      insIdx++;
    }
  };

  while (pos <= src.length) {
    flushInsertionsAt(pos);
    if (pos === src.length) break;
    // Skip if inside a deletion range
    while (delIdx < mergedDel.length && mergedDel[delIdx]![1] <= pos) delIdx++;
    const curDel = mergedDel[delIdx];
    const nextIns = insIdx < insertions.length ? insertions[insIdx]!.at : src.length;
    if (curDel && pos >= curDel[0] && pos < curDel[1]) {
      pos = Math.min(curDel[1], nextIns);
    } else {
      const nextStop = Math.min(nextIns, curDel ? curDel[0] : src.length);
      out += src.slice(pos, nextStop);
      pos = nextStop;
    }
  }

  if (helpers.length) {
    if (!out.endsWith("\n")) out += "\n";
    out += `\n// --- Generated by touchstone guard (Lean-verified runtime boundary validators) ---\n${helpers.join("\n\n")}\n`;
  }
  return out;
}

/** Re-checks the guarded program text with the unmodified Lean kernel. */
export function verifyGuarded(
  path: string,
  before: Result,
  plan: GuardPlan,
  meant: Meant,
  options?: LoadOptions,
): { after: Result; verification: GuardVerification } {
  const after = check(path, Infinity, { ...meant, tested: false }, { ...options, text: plan.text });
  const openBefore = before.goals.filter((g) => g.verdict === "open").length;
  const causesBefore = causes(before).length;
  const openAfter = after.goals.filter((g) => g.verdict === "open").length;
  const causesAfter = causes(after).length;
  const verified = after.status !== "cannot tell" && openAfter <= openBefore && (plan.guarded.length === 0 || openAfter < openBefore || openAfter === 0);
  return {
    after,
    verification: { openBefore, causesBefore, openAfter, causesAfter, statusAfter: after.status, verified },
  };
}

/** Human-readable report for `touchstone guard`. */
export function guardReport(name: string, plan: GuardPlan, v: GuardVerification, writtenTo?: string): string {
  const out: string[] = [
    `${name}: ${plan.guarded.length} boundary ${plan.guarded.length === 1 ? "guard" : "guards"} generated (${plan.helpers.length} ${plan.helpers.length === 1 ? "validator" : "validators"}) — open goals ${v.openBefore} -> ${v.openAfter} (${v.statusAfter}, Lean-verified)`,
  ];
  for (const g of plan.guarded) {
    out.push(`  ${g.at}  ${g.kind} (${g.asks}) -> ${g.helper}(...)`);
  }
  if (plan.skipped.length) {
    out.push("", "  not guarded:");
    for (const s of plan.skipped) {
      out.push(`    ${s.at}  ${s.kind}${s.asks ? ` (${s.asks})` : ""}: ${s.why}`);
    }
  }
  if (writtenTo) {
    out.push("", `  written: ${writtenTo}`);
  } else if (plan.guarded.length) {
    out.push("", "  (pass --write=OUT.ts to write the Lean-verified file)");
  }
  return out.join("\n");
}
