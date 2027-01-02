// Lean-verified dead-code and unreachable-branch audit (`touchstone dead`).
//
// Uses the kernel-certified call graph (`calls(r)`) to find functions, methods, constructors,
// getters, and setters that can never be invoked — including through callbacks, dynamic dispatch,
// and library hooks — plus unreachable typed places inside live functions.
import ts from "typescript";
import { joinOf } from "./bundle.ts";
import { calls, Files, type Called, type Span } from "./calls.ts";
import { position, type GoalResult, type Result } from "./check.ts";
import { claimant } from "./lower.ts";
import { asked, conditions } from "./report.ts";
import { nodeLocation, type SarifResult, type SarifRule } from "./sarif.ts";

export const DEAD = "touchstone dead 1";

export interface DeadFunction {
  node: ts.Node;
  named: ts.Node;
  name: string;
  kind: "function" | "method" | "constructor" | "getter" | "setter" | "arrow";
}
export interface DeadPlace {
  goal: GoalResult;
  fnName: string;
}
export interface DeadAudit {
  totalFunctions: number;
  liveFunctions: number;
  deadFunctions: DeadFunction[];
  deadPlaces: DeadPlace[];
  unknownCalls: number;
}

export const DEAD_RULES: SarifRule[] = [
  {
    id: "touchstone/dead-function",
    name: "UnreachableFunction",
    shortDescription: { text: "Function or method is proved unreachable by touchstone" },
    defaultConfiguration: { level: "warning" },
    helpUri: "https://github.com/kazhiramatsu/touchstone",
  },
  {
    id: "touchstone/dead-branch",
    name: "UnreachableCode",
    shortDescription: { text: "Typed place inside a live function is proved unreachable" },
    defaultConfiguration: { level: "note" },
    helpUri: "https://github.com/kazhiramatsu/touchstone",
  },
];

function fnKind(node: ts.Node): DeadFunction["kind"] {
  if (ts.isConstructorDeclaration(node)) return "constructor";
  if (ts.isGetAccessorDeclaration(node)) return "getter";
  if (ts.isSetAccessorDeclaration(node)) return "setter";
  if (ts.isMethodDeclaration(node)) return "method";
  if (ts.isArrowFunction(node)) return "arrow";
  return "function";
}

const named = (r: Result, text: string): string => {
  const names = joinOf(r.file)?.names;
  return names?.size ? text.replace(/[\w$]+/g, (w) => names.get(w) ?? w) : text;
};

/** Computes Lean-certified unreachable functions and unreachable places inside live functions. */
export function deadAudit(r: Result): DeadAudit {
  const graph = calls(r);
  const aloneSet = r.lowered.alone;
  const deadCalls: Called[] = graph.functions.filter((c) =>
    (!c.calls.length && !c.outside) || (aloneSet?.has(claimant(c.node)) === true),
  );
  const deadNodes = new Set<ts.Node>(deadCalls.map((c) => c.node));
  const fnNodeById = new Map<number, ts.Node>([...r.lowered.fnOf].map(([n, f]) => [f, n]));
  const deadFnIds = new Set<number>();
  for (const [f, node] of fnNodeById) {
    if (deadNodes.has(node)) deadFnIds.add(f);
  }
  const deadFunctions: DeadFunction[] = deadCalls.map((c) => ({
    node: c.node,
    named: c.named,
    name: c.name,
    kind: fnKind(c.node),
  }));
  // Unreachable places inside live functions (skip goals belonging to functions already reported dead,
  // and deduplicate overlapping spans on the same line so one dead branch isn't reported 10 times).
  const seenSpan = new Set<string>();
  const deadPlaces: DeadPlace[] = [];
  for (const g of r.goals) {
    if (g.verdict !== "unreached") continue;
    if (deadFnIds.has(g.place.home)) continue;
    if (!r.proof.runs(g.place.home)) continue;
    // Skip `this` / `parameter` / `result` of a live function if somehow unreached; keep expressions & local vars
    const key = `${position(g.place.node)} ${g.place.kind}`;
    if (seenSpan.has(key)) continue;
    seenSpan.add(key);
    deadPlaces.push({ goal: g, fnName: r.lowered.program.fns[g.place.home]?.name ?? "<top>" });
  }
  return {
    totalFunctions: graph.functions.length,
    liveFunctions: graph.functions.length - deadFunctions.length,
    deadFunctions,
    deadPlaces,
    unknownCalls: graph.unknown.length,
  };
}

/** Human-readable report for `touchstone dead`. */
export function deadReport(name: string, r: Result, audit: DeadAudit): string {
  const out: string[] = [
    `${name}: ${audit.totalFunctions} ${audit.totalFunctions === 1 ? "function" : "functions"}, ${audit.deadFunctions.length} unreachable${audit.deadPlaces.length ? `, ${audit.deadPlaces.length} unreachable ${audit.deadPlaces.length === 1 ? "place" : "places"} in live code` : ""}`,
  ];
  if (audit.deadFunctions.length) {
    out.push("", "  unreachable functions (Lean-verified: no direct, method, callback, or external caller):");
    for (const f of audit.deadFunctions) {
      out.push(`    ${position(f.named)}  ${f.kind} \`${f.name}\``);
    }
  }
  if (audit.deadPlaces.length) {
    out.push("", "  unreachable places inside live functions:");
    for (const p of audit.deadPlaces.slice(0, 40)) {
      out.push(`    ${position(p.goal.place.node)}  in \`${p.fnName}\`: ${p.goal.place.kind} \`${p.goal.place.name}\` (${asked(r, p.goal.place.goal!)})`);
    }
    if (audit.deadPlaces.length > 40) out.push(`    and ${audit.deadPlaces.length - 40} more`);
  }
  if (audit.unknownCalls > 0) {
    out.push("", `  note: ${audit.unknownCalls} call ${audit.unknownCalls === 1 ? "site calls" : "sites call"} an unknown function; any function that can escape to external code is kept live.`);
  }
  if (r.lowered.promised) {
    const cond = conditions(r);
    out.push("", `  (--library mode: exported APIs and callbacks reachable from outside are treated as live${cond.elsewhere.length ? `; external imports: ${cond.elsewhere.join(", ")}` : ""})`);
  }
  return named(r, out.join("\n"));
}

/** Machine-readable JSON entry for `touchstone dead --json`. */
export function deadOf(path: string, r: Result, audit: DeadAudit | null): object {
  const files = new Files(r);
  const fnEntry = (f: DeadFunction): { name: string; kind: DeadFunction["kind"]; at: Span; named: Span } => ({
    name: f.name,
    kind: f.kind,
    at: files.span(f.node),
    named: files.span(f.named),
  });
  const placeEntry = (p: DeadPlace): { at: Span; function: string; kind: string; name: string; asks: string } => ({
    at: files.span(p.goal.place.node),
    function: p.fnName,
    kind: p.goal.place.kind,
    name: p.goal.place.name,
    asks: asked(r, p.goal.place.goal!),
  });
  const raw = {
    format: DEAD,
    file: path,
    status: audit ? (audit.deadFunctions.length || audit.deadPlaces.length ? "dead" : "clean") : "cannot tell",
    library: r.lowered.promised,
    files: files.list(),
    summary: audit
      ? {
          totalFunctions: audit.totalFunctions,
          liveFunctions: audit.liveFunctions,
          deadFunctions: audit.deadFunctions.length,
          deadPlaces: audit.deadPlaces.length,
          unknownCalls: audit.unknownCalls,
        }
      : null,
    deadFunctions: audit ? audit.deadFunctions.map(fnEntry) : null,
    deadPlaces: audit ? audit.deadPlaces.map(placeEntry) : null,
    fault: r.fault,
    gaps: r.gaps.map((g) => ({ at: position(g.node), why: g.why })),
  };
  return JSON.parse(named(r, JSON.stringify(raw))) as object;
}

/** SARIF 2.1.0 results for `touchstone dead --sarif`. */
export function deadSarifResults(r: Result, audit: DeadAudit, baseDir = process.cwd()): SarifResult[] {
  const out: SarifResult[] = [];
  for (const f of audit.deadFunctions) {
    out.push({
      ruleId: "touchstone/dead-function",
      level: "warning",
      message: { text: named(r, `Unreachable ${f.kind} \`${f.name}\`: proved never called`) },
      locations: [nodeLocation(f.named, undefined, baseDir)],
    });
  }
  for (const p of audit.deadPlaces) {
    out.push({
      ruleId: "touchstone/dead-branch",
      level: "note",
      message: { text: named(r, `Unreachable ${p.goal.place.kind} \`${p.goal.place.name}\` inside \`${p.fnName}\``) },
      locations: [nodeLocation(p.goal.place.node, undefined, baseDir)],
    });
  }
  return out;
}
