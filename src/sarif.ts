// SARIF 2.1.0 output for GitHub Code Scanning, VS Code SARIF Viewer, and CI pipelines.
import { relative, sep } from "node:path";
import ts from "typescript";
import { joinOf } from "./bundle.ts";
import { position, type GoalResult, type Result } from "./check.ts";
import { unkept, says } from "./keeps.ts";
import { asked, causes } from "./report.ts";

export interface SarifRegion {
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
}
export interface SarifLocation {
  physicalLocation: {
    artifactLocation: { uri: string };
    region: SarifRegion;
  };
  message?: { text: string };
  id?: number;
}
export interface SarifThreadFlowLocation {
  location: SarifLocation;
  nestingLevel?: number;
}
export interface SarifCodeFlow {
  message?: { text: string };
  threadFlows: { locations: SarifThreadFlowLocation[] }[];
}
export interface SarifRule {
  id: string;
  name: string;
  shortDescription: { text: string };
  fullDescription?: { text: string };
  defaultConfiguration: { level: "error" | "warning" | "note" };
  helpUri?: string;
}
export interface SarifResult {
  ruleId: string;
  level: "error" | "warning" | "note";
  message: { text: string };
  locations: SarifLocation[];
  codeFlows?: SarifCodeFlow[];
  relatedLocations?: SarifLocation[];
  properties?: Record<string, unknown>;
}
export interface SarifLog {
  $schema: string;
  version: "2.1.0";
  runs: {
    tool: {
      driver: {
        name: string;
        informationUri: string;
        rules: SarifRule[];
      };
    };
    results: SarifResult[];
  }[];
}

const KIND: Record<string, string> = {
  this: "`this` of", parameter: "parameter", variable: "variable", field: "field",
  result: "result of", claim: "cast", given: "value given by", nonnull: "assertion",
  receiver: "receiver of", answer: "result of", argument: "argument", stored: "value stored in",
  left: "value left by",
};

const INFO_URI = "https://github.com/kazhiramatsu/touchstone";
const SCHEMA = "https://json.schemastore.org/sarif-2.1.0.json";

export const CHECK_RULES: SarifRule[] = [
  {
    id: "touchstone/open-goal",
    name: "UnsoundTypeFlow",
    shortDescription: { text: "A typed place can hold a value outside its declared TypeScript type" },
    fullDescription: { text: "Lean-verified value-flow analysis found a concrete execution path that delivers a value violating the declared TypeScript type at this location." },
    defaultConfiguration: { level: "error" },
    helpUri: INFO_URI,
  },
  {
    id: "touchstone/unkept-boundary",
    name: "UnkeptLibraryBoundary",
    shortDescription: { text: "Library boundary assumption is violated towards another module" },
    defaultConfiguration: { level: "warning" },
    helpUri: INFO_URI,
  },
  {
    id: "touchstone/partial-proof",
    name: "PartiallyProvedType",
    shortDescription: { text: "Type checked only in part" },
    defaultConfiguration: { level: "note" },
    helpUri: INFO_URI,
  },
  {
    id: "touchstone/unsupported",
    name: "UnsupportedConstruct",
    shortDescription: { text: "Construct has no soundness rule in touchstone" },
    defaultConfiguration: { level: "note" },
    helpUri: INFO_URI,
  },
];

/** Normalizes a filesystem path into a POSIX-style relative URI for SARIF artifactLocation. */
export function sarifUri(filePath: string, baseDir = process.cwd()): string {
  const rel = relative(baseDir, filePath);
  const chosen = rel && !rel.startsWith("..") ? rel : filePath;
  return chosen.split(sep).join("/");
}

/** Resolves an AST node (possibly inside a joined multi-module text) to its original file and 1-based SARIF region. */
export function nodeLocation(node: ts.Node, message?: string, baseDir = process.cwd()): SarifLocation {
  const f = node.getSourceFile();
  const join = joinOf(f);
  const rawStart = node.getStart(f);
  const rawEnd = Math.max(rawStart, node.getEnd() - 1);
  const startOrigin = join?.origin(rawStart, false) ?? { file: f, pos: rawStart };
  const endOrigin = join?.origin(rawEnd, true) ?? { file: f, pos: rawEnd };
  const start = startOrigin.file.getLineAndCharacterOfPosition(startOrigin.pos);
  const endPos = endOrigin.file === startOrigin.file ? endOrigin.pos + 1 : startOrigin.pos + 1;
  const end = startOrigin.file.getLineAndCharacterOfPosition(Math.min(endPos, startOrigin.file.text.length));
  const loc: SarifLocation = {
    physicalLocation: {
      artifactLocation: { uri: sarifUri(startOrigin.file.fileName, baseDir) },
      region: {
        startLine: start.line + 1,
        startColumn: start.character + 1,
        endLine: Math.max(start.line + 1, end.line + 1),
        endColumn: end.line === start.line ? Math.max(start.character + 2, end.character + 1) : Math.max(1, end.character + 1),
      },
    },
  };
  if (message !== undefined) loc.message = { text: message };
  return loc;
}

const named = (r: Result, text: string): string => {
  const names = joinOf(r.file)?.names;
  return names?.size ? text.replace(/[\w$]+/g, (w) => names.get(w) ?? w) : text;
};

function placeTitle(r: Result, g: GoalResult): string {
  const p = g.place;
  const name = p.kind === "this" || p.kind === "result" ? r.lowered.program.fns[p.home]!.name : p.name;
  return `${KIND[p.kind] ?? p.kind} \`${name}\``;
}

/** Converts a `check` Result into SARIF 2.1.0 results (with dataflow codeFlows and downstream relatedLocations). */
export function checkSarifResults(r: Result, baseDir = process.cwd()): SarifResult[] {
  const results: SarifResult[] = [];
  for (const gap of r.gaps) {
    results.push({
      ruleId: "touchstone/unsupported",
      level: "note",
      message: { text: named(r, `No soundness rule for ${gap.why}`) },
      locations: [nodeLocation(gap.node, undefined, baseDir)],
    });
  }
  for (const u of unkept(r.lowered, r.proof)) {
    results.push({
      ruleId: "touchstone/unkept-boundary",
      level: "warning",
      message: { text: named(r, `${says(u)} (towards ${r.lowered.singly ? "other modules" : "external code"})`) },
      locations: [nodeLocation(u.node, undefined, baseDir)],
    });
  }
  for (const { goal: g, rest } of causes(r)) {
    const expected = asked(r, g.place.goal!);
    const strayNames = g.strays.map((s) => s.name);
    const strayText = strayNames.length
      ? `; can be ${strayNames.slice(0, 4).join(", ")}${strayNames.length > 4 || g.others ? ", ..." : ""}`
      : "";
    const msg = named(r, `${placeTitle(r, g)} must be ${expected}${strayText}`);
    const codeFlows: SarifCodeFlow[] = [];
    for (const s of g.strays) {
      const steps: SarifThreadFlowLocation[] = s.route.map((step, i) => ({
        location: nodeLocation(step.node, named(r, `${i + 1}: ${step.what}`), baseDir),
      }));
      steps.push({
        location: nodeLocation(
          g.place.node,
          named(r, `reaches ${placeTitle(r, g)} as ${s.name}${s.against ? ` (${s.against})` : ""}`),
          baseDir,
        ),
      });
      codeFlows.push({
        message: { text: named(r, `Value flow of ${s.name} to ${placeTitle(r, g)}`) },
        threadFlows: [{ locations: steps }],
      });
    }
    const relatedLocations: SarifLocation[] = rest.slice(0, 20).map((h, i) => ({
      ...nodeLocation(h.place.node, named(r, `downstream open goal: ${placeTitle(r, h)} (${position(h.place.node)})`), baseDir),
      id: i + 1,
    }));
    const item: SarifResult = {
      ruleId: "touchstone/open-goal",
      level: "error",
      message: { text: msg },
      locations: [nodeLocation(g.place.node, undefined, baseDir)],
    };
    if (codeFlows.length) item.codeFlows = codeFlows;
    if (relatedLocations.length) item.relatedLocations = relatedLocations;
    results.push(item);
  }
  for (const g of r.goals) {
    if (g.verdict !== "in part") continue;
    results.push({
      ruleId: "touchstone/partial-proof",
      level: "note",
      message: { text: named(r, `${placeTitle(r, g)} (${asked(r, g.place.goal!)}) is proved only in part`) },
      locations: [nodeLocation(g.place.node, undefined, baseDir)],
    });
  }
  return results;
}

/** Wraps rules and results into a complete SARIF 2.1.0 log object. */
export function sarifLog(rules: SarifRule[], results: SarifResult[]): SarifLog {
  return {
    $schema: SCHEMA,
    version: "2.1.0",
    runs: [{
      tool: {
        driver: {
          name: "touchstone",
          informationUri: INFO_URI,
          rules,
        },
      },
      results,
    }],
  };
}
