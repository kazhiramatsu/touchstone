// `<a b={c}>d</a>` as the call that it stands for, `h("a", { b: c }, "d")`: that is what TypeScript makes of it, and the checker reads
// this text (bundle.ts). TypeScript asks the types of what `JSX` declares and never looks at what the function itself takes, so
// here is where the two are held against each other.
//
// Only the function that the program names is called so (`jsxFactory`, `@jsx h`, `React.createElement`). What is translated with an
// import that no text of the program has (`jsx: "react-jsx"`) stays, and the lowering has no rule for it.
import ts from "typescript";

/** What the checker can do besides what its declarations say. */
interface Finder extends ts.TypeChecker { resolveName(name: string, at: ts.Node | undefined, meaning: ts.SymbolFlags, noGlobals: boolean): ts.Symbol | undefined }

export type Element = ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxFragment;
export const isElement = (n: ts.Node): n is Element => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n);
const within = (n: ts.Node): boolean => isElement(n) || (ts.forEachChild(n, within) ?? false);
export const hasElements = (f: ts.SourceFile): boolean => f.languageVariant === ts.LanguageVariant.JSX && within(f);

/** Names one behind the other, `React.createElement`, by what the first of them stands for. (`first`: undefined for a global that
 *  every module has.) */
export interface Path { names: readonly string[]; first: ts.Symbol | undefined }
export interface Call {
  /** The function that is called, and what it is given for a fragment. */
  callee: Path; fragment: Path | undefined;
  /** The type that TypeScript gives the whole (`any` where `JSX` says none), and the one by which the functions among the attributes know their parameters. */
  type: Path | undefined; like: { of: Path; member: string } | { ofFirst: Path } | undefined;
}

const PATH = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/;
/** What the first lines of the module say, `@jsx h`. (Of two that name the function the first counts, of the others the last.) */
function said(f: ts.SourceFile, what: "jsx" | "jsxfrag" | "jsxruntime" | "jsximportsource"): string | undefined {
  const all = (f as unknown as { pragmas: ReadonlyMap<string, unknown> }).pragmas.get(what), one = (Array.isArray(all) ? all.at(what === "jsx" || what === "jsxfrag" ? 0 : -1) : all) as { arguments: { factory: string } } | undefined;
  return one?.arguments.factory;
}
/** The options that say what function that is: those of the program's that TypeScript's own translation needs too. */
export function jsxOptions({ jsxFactory, jsxFragmentFactory, reactNamespace }: ts.CompilerOptions): ts.CompilerOptions {
  return { jsx: ts.JsxEmit.React, ...(jsxFactory !== undefined && { jsxFactory }), ...(jsxFragmentFactory !== undefined && { jsxFragmentFactory }), ...(reactNamespace !== undefined && { reactNamespace }) };
}

/** The name of an element that is no value: `a`, `my-tag`, `svg:rect`. */
const intrinsic = (t: ts.JsxTagNameExpression): string | undefined => (ts.isJsxNamespacedName(t) ? `${t.namespace.text}:${t.name.text}` : ts.isIdentifier(t) && /^[a-z]|-/.test(t.text) ? t.text : undefined);
const openingOf = (n: ts.JsxElement | ts.JsxSelfClosingElement): ts.JsxOpeningLikeElement => (ts.isJsxElement(n) ? n.openingElement : n);
const childrenOf = (n: Element): readonly ts.JsxChild[] => (ts.isJsxSelfClosingElement(n) ? [] : n.children);
/** The parameters in there that nobody has written a type to: they have it from where the function stands, and that is another place in
 *  the call. (Where it is another type then, the element stays: `joined` is told of it.) */
export function* unsaid(n: ts.Node): Generator<ts.ParameterDeclaration> {
  if (ts.isParameter(n) && !n.type) yield n;
  const all: ts.Node[] = [];
  ts.forEachChild(n, (c) => { all.push(c); });
  for (const c of all) yield* unsaid(c);
}
/** How a type is written, to be compared with that of the same place in another text. (`names`: what is called something else there.) */
export function typeText(checker: ts.TypeChecker, n: ts.Node, names?: ReadonlyMap<string, string>): string {
  const t = checker.typeToString(checker.getTypeAtLocation(n), undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
  return t.replace(/import\("[^"]*"\)\./g, "").replace(/[\w$]+/g, (w) => names?.get(w) ?? w);
}

/** What the element stands for, or undefined where no call of the program's says that. */
export function callOf(n: Element, checker: ts.TypeChecker, options: ts.CompilerOptions): Call | undefined {
  const f = n.getSourceFile(), finder = checker as Finder, runtime = said(f, "jsxruntime");
  const outer = options.jsx === ts.JsxEmit.ReactJSX || options.jsx === ts.JsxEmit.ReactJSXDev || options.jsxImportSource !== undefined || said(f, "jsximportsource") !== undefined || runtime === "automatic";
  if (options.jsx === ts.JsxEmit.Preserve || options.jsx === ts.JsxEmit.ReactNative || (outer && runtime !== "classic")) return undefined;
  const at = (path: string | undefined): Path | undefined => {
    const names = path !== undefined && PATH.test(path) ? path.split(".") : [], first = names.length ? finder.resolveName(names[0]!, n, ts.SymbolFlags.Value, false) : undefined;
    return first && { names, first };
  };
  const by = said(f, "jsx") ?? options.jsxFactory, callee = at(by ?? `${options.reactNamespace ?? "React"}.createElement`);
  if (!callee) return undefined;
  const fragment = ts.isJsxFragment(n) ? at(said(f, "jsxfrag") ?? options.jsxFragmentFactory ?? (by === undefined ? `${options.reactNamespace ?? "React"}.Fragment` : undefined)) : undefined;
  if (ts.isJsxFragment(n) && !fragment) return undefined;
  // (what a literal gives that is spread there is written out by TypeScript, and an accessor in it stays one)
  if (!ts.isJsxFragment(n) && openingOf(n).attributes.properties.some((a) => ts.isJsxSpreadAttribute(a) && ts.isObjectLiteralExpression(a.expression) && a.expression.properties.some(ts.isAccessor))) return undefined;

  // the types: what `JSX` is, of the function's own name or of every module's
  const all = finder.resolveName("JSX", undefined, ts.SymbolFlags.Namespace, false), own = finder.resolveName(callee.names[0]!, n, ts.SymbolFlags.Namespace, false);
  const space = own && checker.getExportsOfModule(own.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(own) : own).find((s) => s.name === "JSX" && (s.flags & (ts.SymbolFlags.Namespace | ts.SymbolFlags.Alias)) !== 0);
  if (space && own !== callee.first) return undefined;
  if (!space && all && finder.resolveName("JSX", n, ts.SymbolFlags.Namespace, false) !== all) return undefined;      // (the name says something else there)
  const jsx: Path | undefined = space ? { names: [callee.names[0]!, "JSX"], first: own } : all && { names: ["JSX"], first: undefined };
  const types = space ?? all, inside = types ? checker.getExportsOfModule(types.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(types) : types) : [], has = (name: string): ts.Symbol | undefined => inside.find((s) => s.name === name);
  const type = jsx && has("Element") && { ...jsx, names: [...jsx.names, "Element"] };
  const plain: Call = { callee, fragment, type, like: undefined };
  if (ts.isJsxFragment(n) || unsaid(openingOf(n).attributes).next().done) return plain;
  const tag = openingOf(n).tagName, name = intrinsic(tag), every = has("IntrinsicElements"), known = every && checker.getDeclaredTypeOfSymbol(every);
  if (name !== undefined) return jsx && known && (known.getProperty(name) ?? known.getStringIndexType()) ? { callee, fragment, type, like: { of: { ...jsx, names: [...jsx.names, "IntrinsicElements"] }, member: name } } : plain;
  const names: string[] = [];
  let e: ts.Expression = tag as ts.Expression;
  for (; ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.name); e = e.expression) names.unshift(e.name.text);
  const [g, more] = checker.getSignaturesOfType(checker.getTypeAtLocation(tag), ts.SignatureKind.Call), first = ts.isIdentifier(e) ? checker.getSymbolAtLocation(e) : undefined;
  const parameters = finder.resolveName("Parameters", n, ts.SymbolFlags.Type, false);
  return g && !more && !g.typeParameters?.length && g.parameters.length && first && parameters === finder.resolveName("Parameters", undefined, ts.SymbolFlags.Type, false)
    ? { callee, fragment, type, like: { ofFirst: { names: [(e as ts.Identifier).text, ...names], first } } } : plain;
}
/** The names in it that nobody has written there. */
export const pathsOf = (c: Call): Path[] => [c.callee, ...(c.fragment ? [c.fragment] : []), ...(c.type ? [c.type] : []), ...(c.like ? ["of" in c.like ? c.like.of : c.like.ofFirst] : [])];
/** The same with these for them, if there is one for each. (`called`: is it the function?) */
export function replaced(c: Call, by: (p: Path, called: boolean) => Path | undefined): Call | undefined {
  const callee = by(c.callee, true), fragment = c.fragment && by(c.fragment, false), type = c.type && by(c.type, false), of = c.like && by("of" in c.like ? c.like.of : c.like.ofFirst, false);
  return callee && !fragment === !c.fragment && !type === !c.type && !of === !c.like ? { callee, fragment, type, like: of && ("of" in c.like! ? { ...c.like, of } : { ofFirst: of }) } : undefined;
}

const texts = new Map<string, string | undefined>();
/** The text of a JavaScript literal that TypeScript makes of this: between two tags, or behind the `=` of an attribute. (Lines are
 *  trimmed and joined there, and `&amp;` is a character.) */
function literalOf(text: string, attribute: boolean): string | undefined {
  const source = attribute ? `<a b=${text}/>;` : `<a>${text}</a>;`;
  if (!texts.has(source)) {
    const js = ts.createSourceFile("a.js", ts.transpileModule(source, { fileName: "a.tsx", compilerOptions: { target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React } }).outputText, ts.ScriptTarget.ES2022);
    let found: string | undefined;
    const look = (n: ts.Node): void => {
      if (ts.isCallExpression(n)) { const x = attribute ? (n.arguments[1] as ts.ObjectLiteralExpression).properties.map((p) => (p as ts.PropertyAssignment).initializer)[0] : n.arguments[2]; if (x) found = x.getText(js); } else ts.forEachChild(n, look);
    };
    look(js);
    texts.set(source, found);
  }
  return texts.get(source);
}

/** Writes the call in the place of the element. `patch`: this instead of what stands from there to there; `visit`: what is in there
 *  stays, but for the names that change; `name`: how the names are called where it is read. */
export function write(n: Element, c: Call, patch: (start: number, end: number, text: string) => void, visit: (n: ts.Node) => void, name: (p: Path) => string): void {
  const f = n.getSourceFile(), open = ts.isJsxFragment(n) ? n.openingFragment : openingOf(n), start = n.getStart(f), begin = `(${name(c.callee)}(`, end = `) as ${c.type ? name(c.type) : "any"})`;
  /** From there up to the expression something else, and then that. (A comma in it would be the call's.) */
  const put = (from: number, text: string, e: ts.Expression): number => {
    const both = ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.CommaToken;
    patch(from, e.getStart(f), `${text}${both ? "(" : ""}`);
    visit(e);
    if (both) patch(e.getEnd(), e.getEnd(), ")");
    return e.getEnd();
  };
  const last = ts.isJsxSelfClosingElement(n) ? end : "";
  if (ts.isJsxOpeningFragment(open)) patch(start, open.getEnd(), `${begin}${name(c.fragment!)}, null`);
  else {
    const tag = open.tagName, text = intrinsic(tag), all = open.attributes.properties;
    let at = tag.getEnd();
    if (text !== undefined) patch(start, at, `${begin}${JSON.stringify(text)}`); else put(start, begin, tag as ts.Expression);
    all.forEach((a, i) => {
      const before = i ? ", " : ", { ";
      if (ts.isJsxSpreadAttribute(a)) { at = put(at, `${before}...`, a.expression); return; }
      const k = ts.isJsxNamespacedName(a.name) ? `${a.name.namespace.text}:${a.name.name.text}` : a.name.text, key = `${before}${/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k)}: `, is = a.initializer;
      if (is && ts.isStringLiteral(is)) { patch(at, a.getEnd(), `${key}${literalOf(is.getText(f), true)}`); at = a.getEnd(); return; }
      const e = is && ts.isJsxExpression(is) ? is.expression : is as ts.Expression | undefined;
      if (e) at = put(at, key, e); else { patch(at, a.getEnd(), `${key}true`); at = a.getEnd(); }
    });
    const like = c.like && ` satisfies ${"of" in c.like ? `${name(c.like.of)}[${JSON.stringify(c.like.member)}]` : `Parameters<typeof ${name(c.like.ofFirst)}>[0]`}`;
    patch(at, open.getEnd(), `${all.length ? ` }${like ?? ""}` : ", null"}${last}`);
  }
  for (const x of childrenOf(n)) {
    if (ts.isJsxText(x)) { const t = literalOf(f.text.slice(x.pos, x.end), false); patch(x.pos, x.end, t === undefined ? "" : `, ${t}`); continue; }
    if (!ts.isJsxExpression(x)) { patch(x.getStart(f), x.getStart(f), ", "); visit(x); continue; }
    if (!x.expression) { patch(x.getStart(f), x.getEnd(), ""); continue; }
    patch(put(x.getStart(f), `, ${x.dotDotDotToken ? "..." : ""}`, x.expression), x.getEnd(), "");
  }
  const close = ts.isJsxElement(n) ? n.closingElement : ts.isJsxFragment(n) ? n.closingFragment : undefined;
  if (close) patch(close.getStart(f), close.getEnd(), end);
}
