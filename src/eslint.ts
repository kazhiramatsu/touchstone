// Proof-guided ESLint filter (`touchstone eslint <eslint.json|-> <entry.ts>`).
//
// Suppresses type-unsafety warnings from `@typescript-eslint` when touchstone's Lean-verified
// value-flow proof guarantees that only valid values can stand at that site; enriches genuinely
// unsafe warnings with concrete counterexample traces; and adds soundness bugs ESLint missed.
//
// Fail-closed: if touchstone reports "cannot tell", no ESLint warning is ever suppressed.
import { relative, resolve } from "node:path";
import ts from "typescript";
import { joinOf } from "./bundle.ts";
import { Files } from "./calls.ts";
import { describe, position, type GoalResult, type Result } from "./check.ts";
import { tyAcceptsNullish, type AVal, type Program } from "./ir.ts";
import { asked, causes } from "./report.ts";
import { CHECK_RULES, checkSarifResults, sarifUri, type SarifResult, type SarifRule } from "./sarif.ts";

export const ESLINT = "touchstone eslint 1";

export interface EslintMessage {
  ruleId: string | null;
  severity: 1 | 2;
  message: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  [key: string]: unknown;
}

export interface EslintFileResult {
  filePath: string;
  messages: EslintMessage[];
  errorCount: number;
  fatalErrorCount?: number;
  warningCount: number;
  fixableErrorCount?: number;
  fixableWarningCount?: number;
  [key: string]: unknown;
}

export interface IndexedGoal {
  goal: GoalResult;
  file: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
}

export interface SuppressedWarning {
  file: string;
  line: number;
  column: number;
  ruleId: string;
  message: string;
  provedGoals: { kind: string; name: string; asks: string; verdict: string }[];
}

export interface ConfirmedWarning {
  file: string;
  line: number;
  column: number;
  ruleId: string;
  message: string;
  counterexample: string;
}

export interface AddedBug {
  file: string;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  message: string;
  goal: GoalResult;
}

export interface EslintFilterResult {
  total: number;
  suppressed: SuppressedWarning[];
  confirmed: ConfirmedWarning[];
  kept: number;
  untracked: number;
  added: AddedBug[];
  filteredFiles: EslintFileResult[];
}

const NONNULL_RULES = new Set(["@typescript-eslint/no-non-null-assertion"]);
const CAST_RULES = new Set([
  "@typescript-eslint/consistent-type-assertions",
  "@typescript-eslint/no-unnecessary-type-assertion",
]);
const UNSAFE_RULES = new Set([
  "@typescript-eslint/no-unsafe-assignment",
  "@typescript-eslint/no-unsafe-member-access",
  "@typescript-eslint/no-unsafe-call",
  "@typescript-eslint/no-unsafe-return",
  "@typescript-eslint/no-unsafe-argument",
  "@typescript-eslint/no-explicit-any",
]);

function ruleGoalFilter(ruleId: string | null): ((kind: string) => boolean) | undefined {
  if (!ruleId) return undefined;
  if (NONNULL_RULES.has(ruleId)) return (k) => k === "nonnull";
  if (CAST_RULES.has(ruleId)) return (k) => k === "claim";
  if (UNSAFE_RULES.has(ruleId)) return () => true;
  return undefined;
}

function named(r: Result, text: string): string {
  const names = joinOf(r.file)?.names;
  return names?.size ? text.replace(/[\w$]+/g, (w) => names.get(w) ?? w) : text;
}

function indexGoals(r: Result): { coveredFiles: Set<string>; byFile: Map<string, IndexedGoal[]> } {
  const join = joinOf(r.file);
  const coveredFiles = new Set<string>((join?.files ?? [r.file]).map((f) => resolve(f.fileName)));
  const byFile = new Map<string, IndexedGoal[]>();
  for (const g of r.goals) {
    const f = g.place.node.getSourceFile();
    const rawStart = g.place.node.getStart(f);
    const rawEnd = Math.max(rawStart, g.place.node.getEnd() - 1);
    const a = join?.origin(rawStart, false) ?? { file: f, pos: rawStart };
    const b = join?.origin(rawEnd, true) ?? { file: f, pos: rawEnd };
    const s = a.file.getLineAndCharacterOfPosition(a.pos);
    const ePos = b.file === a.file ? b.pos + 1 : a.pos + 1;
    const e = a.file.getLineAndCharacterOfPosition(Math.min(ePos, a.file.text.length));
    const abs = resolve(a.file.fileName);
    const list = byFile.get(abs) ?? [];
    list.push({
      goal: g,
      file: abs,
      startLine: s.line + 1,
      startColumn: s.character + 1,
      endLine: Math.max(s.line + 1, e.line + 1),
      endColumn: e.line === s.line ? Math.max(s.character + 2, e.character + 1) : Math.max(1, e.character + 1),
    });
    byFile.set(abs, list);
  }
  return { coveredFiles, byFile };
}

function spansOverlap(
  aSL: number, aSC: number, aEL: number, aEC: number,
  bSL: number, bSC: number, bEL: number, bEC: number,
): boolean {
  if (aEL < bSL || bEL < aSL) return false;
  if (aEL === bSL && aEC <= bSC) return false;
  if (bEL === aSL && bEC <= aSC) return false;
  return true;
}

function counterexampleText(r: Result, g: GoalResult): string {
  const expected = asked(r, g.place.goal!);
  const strays = g.strays.map((s) => {
    const steps = s.route.map((x) => `${x.what} ${position(x.node)}`);
    const trace = steps.length > 6 ? [...steps.slice(0, 3), "...", ...steps.slice(-2)].join(", ") : steps.join(", ");
    return `${s.name}${s.against ? ` (${s.against})` : ""}${trace ? ` via ${trace}` : ""}`;
  });
  return named(r, `expected ${expected}; can be ${strays.slice(0, 3).join(" or ") || "an unexpected value"}`);
}

function mayBeNullish(p: Program, v: AVal): boolean {
  if (v[0] === "undef" || v[0] === "null" || v[0] === "outside") return true;
  if (v[0] === "typed") return tyAcceptsNullish(p, v[1], "undef") || tyAcceptsNullish(p, v[1], "null");
  return false;
}

interface IndexedNonNull {
  node: ts.NonNullExpression;
  file: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  nullishReasons: string[];
  hasProofPlace: boolean;
}

function indexNonNulls(r: Result): Map<string, IndexedNonNull[]> {
  const join = joinOf(r.file);
  const byFile = new Map<string, IndexedNonNull[]>();
  const prog = r.lowered.program;
  const visit = (n: ts.Node): void => {
    if (ts.isNonNullExpression(n)) {
      const f = n.getSourceFile();
      const rawStart = n.getStart(f);
      const rawEnd = Math.max(rawStart, n.getEnd() - 1);
      const a = join?.origin(rawStart, false) ?? { file: f, pos: rawStart };
      const b = join?.origin(rawEnd, true) ?? { file: f, pos: rawEnd };
      const s = a.file.getLineAndCharacterOfPosition(a.pos);
      const ePos = b.file === a.file ? b.pos + 1 : a.pos + 1;
      const e = a.file.getLineAndCharacterOfPosition(Math.min(ePos, a.file.text.length));
      const abs = resolve(a.file.fileName);
      const q = r.lowered.valueOf.get(n.expression) ?? r.lowered.valueOf.get(n);
      const nullishReasons: string[] = [];
      if (q !== undefined) {
        const seen = new Set<string>();
        for (const { value, origin } of r.proof.at(q)) {
          if (!mayBeNullish(prog, value)) continue;
          const desc = named(r, `${describe(value, r.lowered, r.proof)} at ${position(r.lowered.at[origin.f]![origin.n]!)}`);
          if (!seen.has(desc)) { seen.add(desc); nullishReasons.push(desc); }
        }
      }
      const list = byFile.get(abs) ?? [];
      list.push({
        node: n,
        file: abs,
        startLine: s.line + 1,
        startColumn: s.character + 1,
        endLine: Math.max(s.line + 1, e.line + 1),
        endColumn: e.line === s.line ? Math.max(s.character + 2, e.character + 1) : Math.max(1, e.character + 1),
        nullishReasons,
        hasProofPlace: q !== undefined,
      });
      byFile.set(abs, list);
    }
    ts.forEachChild(n, visit);
  };
  visit(r.file);
  return byFile;
}

/** Filters ESLint JSON reports using a touchstone `check` Result. */
export function filterEslint(eslintFiles: readonly EslintFileResult[], r: Result): EslintFilterResult {
  const { coveredFiles, byFile } = indexGoals(r);
  const nonNullByFile = indexNonNulls(r);
  const canSuppress = r.status !== "cannot tell";
  const safeVerdict = (v: GoalResult["verdict"]): boolean =>
    v === "proved" || v === "unreached" || v === "throws";

  let total = 0;
  let kept = 0;
  let untracked = 0;
  const suppressed: SuppressedWarning[] = [];
  const confirmed: ConfirmedWarning[] = [];
  const coveredOpenGoalIds = new Set<number>();
  const filteredFiles: EslintFileResult[] = [];

  for (const ef of eslintFiles) {
    const abs = resolve(ef.filePath);
    const inProgram = coveredFiles.has(abs);
    const fileGoals = byFile.get(abs) ?? [];
    const fileNonNulls = nonNullByFile.get(abs) ?? [];
    const nextMessages: EslintMessage[] = [];

    for (const msg of ef.messages) {
      total++;
      if (!inProgram) {
        untracked++;
        nextMessages.push(msg);
        continue;
      }
      const matcher = ruleGoalFilter(msg.ruleId);
      if (!matcher) {
        kept++;
        nextMessages.push(msg);
        continue;
      }
      const mSL = msg.line;
      const mSC = msg.column;
      const mEL = msg.endLine ?? msg.line;
      const mEC = msg.endColumn ?? msg.column + 1;

      const overlapping = fileGoals.filter((ig) =>
        matcher(ig.goal.place.kind) &&
        spansOverlap(mSL, mSC, mEL, mEC, ig.startLine, ig.startColumn, ig.endLine, ig.endColumn),
      );
      // Direct proof-certificate check for `no-non-null-assertion` (works even without `--tested-casts`).
      if (overlapping.length === 0 && msg.ruleId && NONNULL_RULES.has(msg.ruleId)) {
        const nnMatches = fileNonNulls.filter((nn) =>
          nn.hasProofPlace &&
          spansOverlap(mSL, mSC, mEL, mEC, nn.startLine, nn.startColumn, nn.endLine, nn.endColumn),
        );
        if (nnMatches.length > 0) {
          const unsafe = nnMatches.filter((nn) => nn.nullishReasons.length > 0);
          if (unsafe.length > 0) {
            const cx = `expected non-null; can be ${unsafe[0]!.nullishReasons.slice(0, 3).join(" or ")}`;
            confirmed.push({
              file: ef.filePath,
              line: msg.line,
              column: msg.column,
              ruleId: msg.ruleId,
              message: msg.message,
              counterexample: cx,
            });
            nextMessages.push({ ...msg, message: `${msg.message} [touchstone: ${cx}]` });
            continue;
          }
          if (canSuppress) {
            suppressed.push({
              file: ef.filePath,
              line: msg.line,
              column: msg.column,
              ruleId: msg.ruleId,
              message: msg.message,
              provedGoals: nnMatches.map((nn) => ({
                kind: "nonnull",
                name: nn.node.getText(r.file),
                asks: "non-null",
                verdict: "proved",
              })),
            });
            continue;
          }
        }
      }
      if (overlapping.length === 0) {
        kept++;
        nextMessages.push(msg);
        continue;
      }
      const openMatches = overlapping.filter((ig) => ig.goal.verdict === "open");
      if (openMatches.length > 0) {
        for (const om of openMatches) coveredOpenGoalIds.add(om.goal.id);
        const cx = counterexampleText(r, openMatches[0]!.goal);
        confirmed.push({
          file: ef.filePath,
          line: msg.line,
          column: msg.column,
          ruleId: msg.ruleId!,
          message: msg.message,
          counterexample: cx,
        });
        nextMessages.push({
          ...msg,
          message: `${msg.message} [touchstone: ${cx}]`,
        });
        continue;
      }
      if (canSuppress && overlapping.every((ig) => safeVerdict(ig.goal.verdict))) {
        suppressed.push({
          file: ef.filePath,
          line: msg.line,
          column: msg.column,
          ruleId: msg.ruleId!,
          message: msg.message,
          provedGoals: overlapping.map((ig) => ({
            kind: ig.goal.place.kind,
            name: ig.goal.place.name,
            asks: named(r, asked(r, ig.goal.place.goal!)),
            verdict: ig.goal.verdict,
          })),
        });
        continue;
      }
      kept++;
      nextMessages.push(msg);
    }

    filteredFiles.push({
      ...ef,
      messages: nextMessages,
      errorCount: nextMessages.filter((m) => m.severity === 2).length,
      warningCount: nextMessages.filter((m) => m.severity === 1).length,
    });
  }

  // Root-cause open goals not already surfaced by ESLint.
  const added: AddedBug[] = [];
  const goalById = new Map<number, IndexedGoal>();
  for (const list of byFile.values()) {
    for (const ig of list) goalById.set(ig.goal.id, ig);
  }
  const fileResultMap = new Map<string, EslintFileResult>(filteredFiles.map((f) => [resolve(f.filePath), f]));

  for (const { goal: g } of causes(r)) {
    if (coveredOpenGoalIds.has(g.id)) continue;
    const ig = goalById.get(g.id);
    if (!ig) continue;
    const text = `Soundness bug (missed by ESLint): ${g.place.kind} \`${g.place.name}\` ${counterexampleText(r, g)}`;
    added.push({
      file: ig.file,
      line: ig.startLine,
      column: ig.startColumn,
      endLine: ig.endLine,
      endColumn: ig.endColumn,
      message: text,
      goal: g,
    });
    let target = fileResultMap.get(ig.file);
    if (!target) {
      target = {
        filePath: ig.file,
        messages: [],
        errorCount: 0,
        warningCount: 0,
      };
      fileResultMap.set(ig.file, target);
      filteredFiles.push(target);
    }
    target.messages.push({
      ruleId: "touchstone/open-goal",
      severity: 2,
      message: text,
      line: ig.startLine,
      column: ig.startColumn,
      endLine: ig.endLine,
      endColumn: ig.endColumn,
    });
    target.errorCount++;
  }

  return { total, suppressed, confirmed, kept, untracked, added, filteredFiles };
}

/** Human-readable summary of ESLint proof filtering. */
export function eslintReport(name: string, r: Result, res: EslintFilterResult): string {
  const rel = (f: string): string => relative(process.cwd(), f) || f;
  const out: string[] = [
    `${name}: ${res.total} ESLint ${res.total === 1 ? "warning" : "warnings"} — ${res.suppressed.length} proved safe & suppressed, ${res.confirmed.length} confirmed unsafe, ${res.kept} kept${res.untracked ? `, ${res.untracked} outside entry` : ""}${res.added.length ? `; +${res.added.length} soundness ${res.added.length === 1 ? "bug" : "bugs"} ESLint missed` : ""}`,
  ];
  if (r.status === "cannot tell") {
    out.push("  note: touchstone could not certify the whole program (cannot tell); no ESLint warnings were suppressed.");
  }
  if (res.suppressed.length) {
    out.push("", "  proved safe by Lean kernel (suppressed):");
    for (const s of res.suppressed.slice(0, 30)) {
      out.push(`    ${rel(s.file)}:${s.line}:${s.column}  ${s.ruleId}  (${s.provedGoals.map((g) => `${g.kind} ${g.name}: ${g.asks}`).join(", ")})`);
    }
    if (res.suppressed.length > 30) out.push(`    and ${res.suppressed.length - 30} more`);
  }
  if (res.confirmed.length) {
    out.push("", "  confirmed unsafe (with counterexamples):");
    for (const c of res.confirmed) {
      out.push(`    ${rel(c.file)}:${c.line}:${c.column}  ${c.ruleId}: ${c.message}`);
      out.push(`      touchstone: ${c.counterexample}`);
    }
  }
  if (res.added.length) {
    out.push("", "  soundness bugs ESLint missed:");
    for (const a of res.added) {
      out.push(`    ${rel(a.file)}:${a.line}:${a.column}  ${a.message}`);
    }
  }
  return out.join("\n");
}

/** Structured JSON report for `touchstone eslint --json`. */
export function eslintOf(path: string, r: Result, res: EslintFilterResult): object {
  return {
    format: ESLINT,
    file: path,
    status: r.status,
    library: r.lowered.promised,
    files: new Files(r).list(),
    summary: {
      total: res.total,
      suppressed: res.suppressed.length,
      confirmed: res.confirmed.length,
      kept: res.kept,
      untracked: res.untracked,
      added: res.added.length,
    },
    suppressed: res.suppressed,
    confirmed: res.confirmed,
    added: res.added.map(({ file, line, column, endLine, endColumn, message }) => ({
      file, line, column, endLine, endColumn, message,
    })),
    eslint: res.filteredFiles,
  };
}

/** SARIF 2.1.0 output combining surviving ESLint diagnostics and missed touchstone soundness bugs. */
export function eslintSarif(r: Result, res: EslintFilterResult, baseDir = process.cwd()): { rules: SarifRule[]; results: SarifResult[] } {
  const ruleMap = new Map<string, SarifRule>(CHECK_RULES.map((rule) => [rule.id, rule]));
  const results: SarifResult[] = [];
  for (const ef of res.filteredFiles) {
    const uri = sarifUri(ef.filePath, baseDir);
    for (const msg of ef.messages) {
      if (msg.ruleId === "touchstone/open-goal") continue; // added with full codeFlows below
      const id = msg.ruleId ?? "eslint/unknown";
      if (!ruleMap.has(id)) {
        ruleMap.set(id, {
          id,
          name: id,
          shortDescription: { text: `ESLint rule ${id}` },
          defaultConfiguration: { level: msg.severity === 2 ? "error" : "warning" },
        });
      }
      results.push({
        ruleId: id,
        level: msg.severity === 2 ? "error" : "warning",
        message: { text: msg.message },
        locations: [{
          physicalLocation: {
            artifactLocation: { uri },
            region: {
              startLine: msg.line,
              startColumn: msg.column,
              endLine: msg.endLine ?? msg.line,
              endColumn: msg.endColumn ?? msg.column + 1,
            },
          },
        }],
      });
    }
  }
  // Include full touchstone SARIF findings (with codeFlows) for added soundness bugs.
  const addedIds = new Set(res.added.map((a) => a.goal.id));
  const fullTouchstone = checkSarifResults(r, baseDir);
  if (addedIds.size > 0) {
    // Keep only open-goal results whose root cause was not already emitted as an ESLint message
    const rootOrder = causes(r).map((c) => c.goal.id);
    let openIdx = 0;
    for (const item of fullTouchstone) {
      if (item.ruleId === "touchstone/open-goal") {
        const gid = rootOrder[openIdx++];
        if (gid !== undefined && addedIds.has(gid)) results.push(item);
      }
    }
  }
  return { rules: [...ruleMap.values()], results };
}
