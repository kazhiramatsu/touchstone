// Runs a program of several modules as TypeScript translates them, each by itself.    node --import ./src/modules.mjs ENTRY
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const file = (p) => existsSync(p) && statSync(p).isFile();
/** The file that a module names by a path. */
const named = (specifier, from) => {
  const p = resolve(dirname(from), specifier);
  return [p, `${p}.ts`, `${p}.tsx`, `${p}.mts`, p.replace(/\.(m?)js$/, ".$1ts"), `${p}/index.ts`].find(file);
};
const translated = (path, module) => ts.transpileModule(readFileSync(path, "utf8"), { fileName: path, compilerOptions: { target: ts.ScriptTarget.ES2022, module, jsx: ts.JsxEmit.React, ...JSON.parse(process.env.TOUCHSTONE_JSX ?? "{}") } }).outputText;

/** Does the module say `export =`, or `import x = require("./m")`, or one that it runs? Then all of them run each other by `require`. */
const requires = (path, seen = new Set()) => {
  if (seen.has(path)) return false;
  seen.add(path);
  const text = readFileSync(path, "utf8");
  return /^(export\s*=|import\s+(type\s+)?[\w$]+\s*=\s*require\s*\()/m.test(text) || [...text.matchAll(/^(?:import|export)\b[^"';]*["'](\.[^"']*)["']/gm)].some(([, m]) => { const p = named(m, path); return p !== undefined && /\.(ts|mts|tsx)$/.test(p) && requires(p, seen); });
};
const made = new Map();
export const run = (path) => {
  const was = made.get(path), module = was ?? { exports: {} };
  if (was) return was.exports;
  made.set(path, module);
  const theirs = createRequire(path), require = (m) => { const p = /^\.\.?(\/|$)/.test(m) ? named(m, path) : undefined; return p !== undefined && /\.(ts|mts|tsx)$/.test(p) ? run(p) : theirs(m); };
  new Function("exports", "require", "module", "__filename", "__dirname", translated(path, ts.ModuleKind.CommonJS)).call(module.exports, module.exports, require, module, path, dirname(path));
  return module.exports;
};

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.\.?(\/|$)/.test(specifier) && context.parentURL?.startsWith("file:")) {
      const found = named(specifier, fileURLToPath(context.parentURL));
      if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\.(ts|mts|tsx)$/.test(url)) return next(url, context);
    const path = fileURLToPath(url);
    return { format: "module", source: requires(path) ? `import { run } from ${JSON.stringify(import.meta.url)}; run(${JSON.stringify(path)});` : translated(path, ts.ModuleKind.ESNext), shortCircuit: true };
  },
});
