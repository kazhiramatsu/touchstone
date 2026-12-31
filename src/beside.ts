// Under which names something may have more than its type tells of, where the module takes it for something of a type that does. TypeScript lets a `{ a: string }`
// pass for a `{ a: string; b?: number }`, and says of `{ ...x, ...y }` that what `x` has under `b` stays there if the type of `y` has no `b`: whoever hands over
// an `{ a: "a", b: "b" }` as the first is not told that the module will find a text where a number is. So callers promise that they have nothing there. (What the
// module makes itself is followed, whatever its types are.) And where an `{ a: string }` is taken for a `{ [k: string]: unknown }` they put nothing there under `a`.
// Trusted: a name too many here makes the promise longer, and one too few leaves a goal open.
import ts from "typescript";
const K = ts.SyntaxKind, F = ts.TypeFlags, DEEP = 12;

/** `names`: of each type that something is taken for another by, the names that the other tells of, and it does not. `among`: of each that says something of every
 *  name, those that something has by its own type that is taken for one, where that allows less. */
export function besides(checker: ts.TypeChecker, file: ts.SourceFile, ofLibrary: (t: ts.Type) => boolean): { names: Map<ts.Type, Set<string>>; among: Map<ts.Type, Set<string>> } {
  const names = new Map<ts.Type, Set<string>>(), among = new Map<ts.Type, Set<string>>(), to = new Map<ts.Type, Set<ts.Type>>(), met = new Map<ts.Type, Set<ts.Type>>(), literals = new Map<ts.Node, ts.Type>();
  let left = 50_000;
  // (the type of a literal is another each time that it is asked for, as it may still be given more, or not)
  const one = (t: ts.Type): ts.Type => {
    const d = t.getSymbol()?.declarations?.[0];
    if (!d || !ts.isObjectLiteralExpression(d)) return t;
    if (!literals.has(d)) literals.set(d, t);
    return literals.get(d)!;
  };
  const put = <T>(all: Map<ts.Type, Set<T>>, t: ts.Type, x: T): boolean => { const s = all.get(t) ?? new Set<T>(); all.set(t, s); const n = s.size; return s.add(x).size > n; };
  /** What it may be, one by one. (Of an intersection it is each, and what one of them does not tell of another does.) */
  const each = (t: ts.Type): readonly ts.Type[] => {
    if (t.isUnion()) return t.types.flatMap(each);
    if (t.flags & F.TypeParameter) { const of = checker.getBaseConstraintOfType(t); return of && of !== t ? each(of) : []; }
    return t.flags & F.Object || t.isIntersection() ? [one(t)] : [];
  };
  const tells = (t: ts.Type, k: string): boolean => t.getStringIndexType() !== undefined || checker.getPropertiesOfType(t).some((p) => p.escapedName === k);
  const typed = (p: ts.Symbol): ts.Type => checker.getTypeOfSymbolAtLocation(p, p.valueDeclaration ?? file);
  const target = (t: ts.Type): ts.Type | undefined => ((t as ts.ObjectType).objectFlags & ts.ObjectFlags.Reference ? (t as ts.TypeReference).target : undefined);
  /** Something of the one type is taken for something of the other. */
  const taken = (from: ts.Type, by: ts.Type, deep = 0): void => {
    // (`then` of a `Promise<T>` has another promise in its type, and so on)
    if (from === by || deep > DEEP || left-- <= 0 || (from.flags | by.flags) & (F.Any | F.Unknown | F.Never)) return;
    if (!put(met, from, by)) return;
    for (const s of each(from)) for (const t of each(by)) {
      if (s === t || by.isUnion() && !checker.isTypeAssignableTo(s, t)) continue;
      // (a `Promise<A>` is taken for a `PromiseLike<B>` as an `A` is for a `B`)
      const [of, other] = [target(s), target(t)], library = ofLibrary(s);
      if (of && other && (of === other || library && ofLibrary(t))) { const args = checker.getTypeArguments(t as ts.TypeReference); checker.getTypeArguments(s as ts.TypeReference).forEach((a, i) => { if (args[i]) taken(a, args[i], deep + 1); }); }
      if (of && of === other || library) continue;
      put(to, s, t);
      for (const p of checker.getPropertiesOfType(t)) {
        const its = checker.getPropertiesOfType(s).find((q) => q.escapedName === p.escapedName);
        if (its) taken(typed(its), typed(p), deep + 1);
        else if (!tells(s, p.escapedName as string)) put(names, s, p.escapedName as string);
      }
      for (const kind of [ts.IndexKind.String, ts.IndexKind.Number]) { const a = checker.getIndexTypeOfType(s, kind), b = checker.getIndexTypeOfType(t, kind); if (a && b) taken(a, b, deep + 1); }
      const every = t.getStringIndexType();
      if (every) for (const p of checker.getPropertiesOfType(s)) if (!checker.getPropertiesOfType(t).some((q) => q.escapedName === p.escapedName) && !checker.isTypeAssignableTo(every, typed(p))) put(among, t, p.escapedName as string);
      const [f] = s.getCallSignatures(), [g] = t.getCallSignatures();
      if (f && g) {
        g.getParameters().forEach((p, i) => { const q = f.getParameters()[i]; if (q) taken(typed(p), typed(q), deep + 1); });
        taken(f.getReturnType(), g.getReturnType(), deep + 1);
      }
    }
  };
  /** What these have is put into one object, one after the other. */
  const joined = (parts: readonly ts.Type[], into: ts.Type): void => {
    for (const part of parts) for (const s of each(part)) for (const t of each(into)) {
      put(to, s, t);
      for (const p of checker.getPropertiesOfType(t)) if (!tells(s, p.escapedName as string)) put(names, s, p.escapedName as string);
    }
  };
  // (what stands for a type parameter is of a type that whoever calls chooses, and that may tell of more, and so may what is in it: nothing is said of what
  //  bounds one. Nor of a `{}`)
  // (of a class or a type with parameters all are free where one is: `Box<A>` may have a method that gives a `Box<Box<A>>`, and so on)
  const free = new Set<ts.Type>(), declared = new Set<ts.Symbol>(), isFree = (t: ts.Type): boolean => { const s = t.getSymbol(); return free.has(t) || s !== undefined && declared.has(s); };
  const isVague = (t: ts.Type): boolean => !checker.getPropertiesOfType(t).length && !t.getCallSignatures().length && !checker.getIndexInfosOfType(t).length;
  const freed = (from: ts.Type, deep = 0): void => {
    for (const t of each(from)) if (!isFree(t) && deep <= DEEP) {
      free.add(t);
      if (target(t)) for (const a of checker.getTypeArguments(t as ts.TypeReference)) freed(a, deep + 1);
      if (ofLibrary(t)) continue;
      const its = t.getSymbol();
      if (its) declared.add(its);
      for (const p of checker.getPropertiesOfType(t)) freed(typed(p), deep + 1);
      for (const i of checker.getIndexInfosOfType(t)) freed(i.type, deep + 1);
      for (const g of t.getCallSignatures()) freed(g.getReturnType(), deep + 1);
    }
  };
  const visit = (n: ts.Node): void => {
    if (ts.isTypeParameterDeclaration(n)) freed(checker.getTypeAtLocation(n));
    if (ts.isExpression(n) && !ts.isObjectLiteralExpression(n) && !ts.isArrayLiteralExpression(n) && n.kind !== K.OmittedExpression) {
      const by = checker.getContextualType(n), from = by && checker.getTypeAtLocation(n);
      // (a cast that TypeScript would have let through without one is none)
      if (by && from && !((ts.isAsExpression(n.parent) || ts.isTypeAssertionExpression(n.parent)) && !checker.isTypeAssignableTo(from, by))) taken(from, by);
    }
    if (ts.isClassLike(n)) for (const h of (n.heritageClauses ?? []).flatMap((c) => c.types)) { const by = checker.getTypeAtLocation(h); if (!ofLibrary(by)) taken(checker.getTypeAtLocation(n), by); }
    if (ts.isObjectLiteralElement(n) && (ts.isMethodDeclaration(n) || ts.isAccessor(n))) {
      const its = checker.getSymbolAtLocation(n.name), by = checker.getContextualType(n.parent as ts.ObjectLiteralExpression);
      if (its && by) for (const t of each(by)) for (const p of checker.getPropertiesOfType(t)) if (p.escapedName === its.escapedName) taken(typed(its), typed(p));
    }
    if (ts.isObjectLiteralExpression(n)) {
      const parts = n.properties.flatMap((p) => (ts.isSpreadAssignment(p) ? [checker.getTypeAtLocation(p.expression)] : [])), its = checker.getTypeAtLocation(n), by = checker.getContextualType(n);
      if (parts.length) { joined(parts, its); if (by) taken(its, by); }
    }
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "assign" && ts.isIdentifier(n.expression.expression) && n.expression.expression.text === "Object" && n.arguments.length > 1 && !n.arguments.some(ts.isSpreadElement)) {
      joined(n.arguments.map((a) => checker.getTypeAtLocation(a)), checker.getTypeAtLocation(n));
    }
    ts.forEachChild(n, visit);
  };
  visit(file);
  for (const t of names.keys()) if (isFree(t) || isVague(t)) names.delete(t);
  // (what is taken for something that is taken for a third has to have nothing there either)
  for (let again = true; again; ) {
    again = false;
    for (const [s, all] of to) for (const t of all) for (const k of names.get(t) ?? []) if (!tells(s, k) && !isFree(s) && !isVague(s) && put(names, s, k)) again = true;
    for (const [s, all] of to) for (const t of all) if (t.getStringIndexType()) for (const k of among.get(s) ?? []) if (!checker.getPropertiesOfType(t).some((q) => q.escapedName === k) && put(among, t, k)) again = true;
  }
  return { names, among };
}
