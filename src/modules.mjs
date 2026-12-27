// Runs a program of several modules as TypeScript translates them, each by itself.    node --import ./src/modules.mjs ENTRY
import { existsSync, readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const file = (p) => existsSync(p) && statSync(p).isFile();
registerHooks({
  resolve(specifier, context, next) {
    if (/^\.\.?(\/|$)/.test(specifier) && context.parentURL?.startsWith("file:")) {
      const p = fileURLToPath(new URL(specifier, context.parentURL));
      const found = [p, `${p}.ts`, `${p}.tsx`, `${p}.mts`, p.replace(/\.(m?)js$/, ".$1ts"), `${p}/index.ts`].find(file);
      if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!/\.(ts|mts|tsx)$/.test(url)) return next(url, context);
    const source = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), { fileName: fileURLToPath(url), compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React, ...JSON.parse(process.env.TOUCHSTONE_JSX ?? "{}") } }).outputText;
    return { format: "module", source, shortCircuit: true };
  },
});
