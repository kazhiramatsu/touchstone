// Where a module does not keep to the form in which types can be believed: the places at which TypeScript takes somebody's word
// for something, or lets through what makes a type wrong.
//
// Nothing that is proved rests on this list. The prover follows what comes of such a place as before; the list says of an open
// goal which of them it comes from, and of the others that they do no harm. It goes by the types and the text alone.
import ts from "typescript";
import { isAround } from "./around.ts";

const K = ts.SyntaxKind;
export type Break = "any" | "loosened" | "cast" | "nonnull" | "index" | "guard" | "unset" | "delete" | "hole" | "shorter" | "replaced" | "prototype" | "writable" | "wider" | "called" | "assigned" | "declared" | "names" | "overload";
/** What is said of each. */
export const SAYS: Record<Break, string> = {
  any: "is `any`, and is taken for what is asked for there",
  loosened: "loses its type",
  cast: "is taken for something that its type does not say",
  nonnull: "is taken to be there",
  index: "is taken to be there under that index or name",
  guard: "says of itself that it tells what something is",
  unset: "is said to be set before it is read",
  delete: "takes away what the type says is there",
  hole: "may leave a hole in the array",
  shorter: "makes a tuple shorter than its type says",
  replaced: "puts something in place of a method",
  prototype: "changes what something inherits",
  writable: "is `readonly` there and is not here",
  wider: "may be given here what its own type does not allow",
  called: "is called there with `any`",
  assigned: "gets whatever that has, by its type or not",
  declared: "gives undefined for some values, though TypeScript's own declaration says that it does not",
  names: "may have anything under a name of which more is said here",
  overload: "says more of a call than the function itself does",
};
export interface Broken { node: ts.Node; kind: Break }

const bare = (e: ts.Expression): ts.Expression => { while (isAround(e)) e = e.expression; return e; };
const CUTTING: ReadonlySet<string> = new Set(["pop", "shift", "splice"]), LINKING: ReadonlySet<string> = new Set(["setPrototypeOf", "defineProperty", "defineProperties", "deleteProperty"]);

/** All of these places, in the order in which they stand in the text. */
export function broken(checker: ts.TypeChecker, file: ts.SourceFile, checked: boolean): Broken[] {
  const all: Broken[] = [], add = (node: ts.Node, kind: Break): void => { all.push({ node, kind }); };
  const isAny = (t: ts.Type): boolean => (t.flags & ts.TypeFlags.Any) !== 0, isVague = (t: ts.Type): boolean => (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) !== 0;
  const isReadonly = (s: ts.Symbol): boolean => (s.declarations ?? []).some((d) => (ts.getCombinedModifierFlags(d) & ts.ModifierFlags.Readonly) !== 0);
  /** `any`, or a list of it. */
  const isLoose = (t: ts.Type): boolean => isAny(t) || checker.isArrayType(t) && isAny(checker.getTypeArguments(t as ts.TypeReference)[0]!);
  /** Is it the type of a function that may be called with anything? */
  const callsLoosely = (t: ts.Type): boolean => t.isUnion() ? t.types.some(callsLoosely) : t.getSymbol()?.name === "Function" && !t.getCallSignatures().length || t.getCallSignatures().some((s) => s.parameters.some((p) => isLoose(checker.getTypeOfSymbol(p))));
  const isMethod = (s: ts.Symbol | undefined): boolean => s !== undefined && (s.flags & ts.SymbolFlags.Method) !== 0;
  /** Is it made right here, so that nobody else has it by another type? */
  const isFresh = (e: ts.Expression): boolean => { const x = bare(e); return ts.isObjectLiteralExpression(x) || ts.isArrayLiteralExpression(x) || ts.isNewExpression(x) || ts.isFunctionLike(x) || ts.isClassExpression(x) || ts.isLiteralExpression(x); };
  /** The type that something is asked to be where the expression stands, if anything is asked there. */
  const asked = (e: ts.Expression): ts.Type | undefined => {
    const up = e.parent;
    if (ts.isBinaryExpression(up) && up.operatorToken.kind === K.EqualsToken && up.right === e) return checker.getTypeAtLocation(up.left);
    if ((ts.isAsExpression(up) || ts.isTypeAssertionExpression(up)) && up.expression === e) return undefined;
    return checker.getContextualType(e);
  };
  /** Does the one say of every name what does not fit one that the other may have? TypeScript asks only for those that have to be there. */
  const mayHoldOther = (from: ts.Type, to: ts.Type): boolean => {
    const each = from.getStringIndexType();
    return each !== undefined && !isAny(each) && !(to.isUnion() && to.types.some((t) => !mayHoldOther(from, t) && checker.isTypeAssignableTo(from, t))) &&
      (to.isUnion() ? to.types : [to]).some((t) => checker.isTypeAssignableTo(from, t) && checker.getPropertiesOfType(t).some((p) => (p.flags & ts.SymbolFlags.Optional) !== 0 && !checker.getPropertyOfType(from, p.name) && !checker.isTypeAssignableTo(each, checker.getTypeOfSymbol(p))));
  };
  /** One of several signatures: TypeScript asks only that the function itself may give the same, and may take it. (Of one with type parameters of its own nothing is said.) */
  const overloaded = (d: ts.FunctionDeclaration | ts.MethodDeclaration): void => {
    const its = d.body || !d.name ? undefined : checker.getSymbolAtLocation(d.name)?.declarations?.find((x) => (ts.isFunctionDeclaration(x) || ts.isMethodDeclaration(x)) && x.body !== undefined) as typeof d | undefined;
    const one = checker.getSignatureFromDeclaration(d), all = its && checker.getSignatureFromDeclaration(its);
    if (!one || !all || all.typeParameters?.length) return;
    const fits = (from: ts.Type, to: ts.Type): boolean => isAny(from) || (to.flags & ts.TypeFlags.Void) !== 0 || checker.isTypeAssignableTo(from, to);
    if (!fits(all.getReturnType(), one.getReturnType()) || one.parameters.some((p, i) => { const q = all.parameters[i]; return q !== undefined && !fits(checker.getTypeOfSymbol(p), checker.getTypeOfSymbol(q)); })) add(d, "overload");
  };
  const handedOn = (e: ts.Expression): void => {
    const to = asked(e);
    if (!to || isVague(to) || to.flags & ts.TypeFlags.TypeParameter) return;
    const from = checker.getTypeAtLocation(e);
    if (isAny(from)) { if (!isAround(e)) add(e, "any"); return; }
    // (of what is spread into an object that is asked of the whole)
    if (!isAround(e) && !ts.isSpreadAssignment(e.parent) && mayHoldOther(from, to)) { add(e, "names"); return; }
    // (`setTimeout(f)`: whoever is handed it there may call it with anything)
    const takes = from.getCallSignatures()[0];
    if (takes?.parameters.some((p) => !isVague(checker.getTypeOfSymbolAtLocation(p, e))) && callsLoosely(to)) { add(e, "called"); return; }
    if (!(from.flags & ts.TypeFlags.Object) || !(to.flags & ts.TypeFlags.Object) || from === to || isFresh(e)) return;
    const back = (f: ts.Type | undefined, t: ts.Type | undefined): boolean => f !== undefined && t !== undefined && !isVague(f) && !isVague(t) && checker.isTypeAssignableTo(f, t) && !checker.isTypeAssignableTo(t, f);
    if (checker.isArrayType(to) && to.getSymbol()?.name === "Array") {
      if (checker.isArrayType(from) && back(checker.getTypeArguments(from as ts.TypeReference)[0], checker.getTypeArguments(to as ts.TypeReference)[0])) add(e, "wider");
      return;
    }
    if (to.getCallSignatures().length || checker.isArrayType(from) || checker.isTupleType(from)) return;
    for (const p of checker.getPropertiesOfType(to)) {
      if (!(p.flags & ts.SymbolFlags.Property) || isReadonly(p)) continue;
      const q = checker.getPropertyOfType(from, p.name);
      if (!q) continue;
      if (isReadonly(q)) { add(e, "writable"); return; }
      if (back(checker.getTypeOfSymbolAtLocation(q, e), checker.getTypeOfSymbolAtLocation(p, e))) { add(e, "wider"); return; }
    }
  };
  /** Does JSON have no text for something of the type? (Of a `toJSON` that gives undefined nothing is said.) */
  const mayBeNothing = (t: ts.Type): boolean => isVague(t) || t.isUnionOrIntersection() && t.types.some(mayBeNothing) || t.getCallSignatures().length > 0 || (t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Void | ts.TypeFlags.ESSymbolLike | ts.TypeFlags.NonPrimitive | ts.TypeFlags.TypeParameter)) !== 0 ||
    (t.flags & ts.TypeFlags.Object) !== 0 && (checker.getPropertiesOfType(t).length === 0 && !checker.isArrayType(t) || t.getSymbol()?.name === "Function");
  /** Something is put there, or put in place of what is there. */
  const stores = (n: ts.Node, left: ts.Expression): void => {
    const to = bare(left);
    if (ts.isPropertyAccessExpression(to)) {
      const on = checker.getTypeAtLocation(bare(to.expression)), s = checker.getPropertyOfType(on, to.name.text);
      if (to.name.text === "length" && (checker.isArrayType(on) || checker.isTupleType(on))) add(n, "hole");
      if (isMethod(s)) add(n, "replaced");
      if (to.name.text === "prototype" || to.name.text === "__proto__" || ts.isPropertyAccessExpression(bare(to.expression)) && (bare(to.expression) as ts.PropertyAccessExpression).name.text === "prototype") add(n, "prototype");
    } else if (ts.isElementAccessExpression(to)) {
      const on = checker.getTypeAtLocation(bare(to.expression)), by = to.argumentExpression;
      // (a tuple has what stands at its first places, whoever stores there)
      if (checker.isArrayType(on) || checker.isTupleType(on) && !(ts.isNumericLiteral(by) && Number(by.text) <= (on as ts.TupleTypeReference).target.fixedLength)) add(n, "hole");
      else if (ts.isStringLiteralLike(by) && isMethod(checker.getPropertyOfType(on, by.text))) add(n, "replaced");
    }
  };
  /** May it be missing, by its type? */
  const mayMiss = (e: ts.Expression): boolean => {
    if (!ts.isPropertyAccessExpression(e) && !ts.isElementAccessExpression(e)) return false;
    const on = checker.getTypeAtLocation(bare(e.expression)), k = ts.isPropertyAccessExpression(e) ? e.name.text : ts.isStringLiteralLike(e.argumentExpression) ? e.argumentExpression.text : undefined;
    const s = k === undefined ? undefined : checker.getPropertyOfType(on, k);
    return s !== undefined && (s.flags & ts.SymbolFlags.Optional) !== 0;
  };
  /** Is there one under that name by no more than what the type says of every index, or of every name? */
  const isGuessed = (from: ts.Type, k: string | undefined, list: boolean): boolean => !isVague(from) && !(from.flags & ts.TypeFlags.Never) && !(k !== undefined && checker.getPropertyOfType(checker.getApparentType(from), k)) &&
    (list || checker.getIndexInfosOfType(checker.getApparentType(from)).length > 0);
  const nameIn = (n: ts.PropertyName): string | undefined => ts.isIdentifier(n) || ts.isPrivateIdentifier(n) || ts.isStringLiteralLike(n) || ts.isNumericLiteral(n) ? n.text : ts.isComputedPropertyName(n) && ts.isStringLiteralLike(n.expression) ? n.expression.text : undefined;
  /** `const [a] = xs`, `const { a } = all`: what is taken out of it so is read as `xs[0]` and `all.a` are. (What has an initial value has that where there is none.) */
  const takenOut = (p: ts.BindingPattern): void => {
    const from = checker.getTypeAtLocation(p), list = ts.isArrayBindingPattern(p);
    p.elements.forEach((e, i) => {
      if (ts.isOmittedExpression(e) || e.dotDotDotToken || e.initializer) return;
      if (isGuessed(from, list ? String(i) : nameIn(e.propertyName ?? (e.name as ts.Identifier)), list)) add(e, "index");
    });
  };
  /** The same for `[a] = xs` and `({ a } = all)`. */
  const takenInto = (p: ts.Expression, from: ts.Type | undefined): void => {
    if (!from) return;
    const to = (e: ts.Expression, k: string | undefined, list: boolean): void => {
      if (ts.isBinaryExpression(e) && e.operatorToken.kind === K.EqualsToken) return;
      if (isGuessed(from, k, list)) add(e, "index");
      const its = k === undefined ? undefined : checker.getPropertyOfType(checker.getApparentType(from), k);
      if (ts.isArrayLiteralExpression(bare(e)) || ts.isObjectLiteralExpression(bare(e))) takenInto(bare(e), its ? checker.getTypeOfSymbol(its) : list ? checker.getIndexTypeOfType(from, ts.IndexKind.Number) : checker.getIndexTypeOfType(from, ts.IndexKind.String));
    };
    if (ts.isArrayLiteralExpression(p)) p.elements.forEach((e, i) => { if (!ts.isOmittedExpression(e) && !ts.isSpreadElement(e)) to(e, String(i), true); });
    else if (ts.isObjectLiteralExpression(p)) for (const e of p.properties) {
      if (ts.isPropertyAssignment(e)) to(e.initializer, nameIn(e.name), false);
      else if (ts.isShorthandPropertyAssignment(e) && !e.objectAssignmentInitializer && isGuessed(from, e.name.text, false)) add(e, "index");
    }
  };
  const visit = (n: ts.Node): void => {
    // (what stands in a type says nothing of a value)
    if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n)) return;
    if (ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) overloaded(n);
    if (ts.isAsExpression(n) || ts.isTypeAssertionExpression(n)) {
      if (!ts.isConstTypeReference(n.type)) {
        const from = checker.getTypeAtLocation(n.expression), to = checker.getTypeAtLocation(n);
        if (isAny(to)) { if (!isAny(from)) add(n, "loosened"); } else if (!(to.flags & ts.TypeFlags.Unknown) && (isAny(from) || !checker.isTypeAssignableTo(from, to))) add(n, "cast");
      }
    } else if (ts.isNonNullExpression(n)) add(n, "nonnull");
    else if (ts.isElementAccessExpression(n) && !checked && !ts.isNonNullExpression(n.parent) && !isStoredInto(n)) {
      const on = checker.getTypeAtLocation(bare(n.expression)), by = checker.getTypeAtLocation(n.argumentExpression);
      const named = ts.isStringLiteralLike(n.argumentExpression) || ts.isNumericLiteral(n.argumentExpression) ? checker.getPropertyOfType(on, n.argumentExpression.text) : undefined;
      if (!isVague(on) && !named && checker.getIndexInfosOfType(checker.getApparentType(on)).length && by.flags & (ts.TypeFlags.NumberLike | ts.TypeFlags.StringLike | ts.TypeFlags.ESSymbolLike)) add(n, "index");
    } else if (ts.isPropertyAccessExpression(n) && !checked && !isStoredInto(n)) {
      const on = checker.getTypeAtLocation(bare(n.expression));
      if (!isVague(on) && !ts.isPrivateIdentifier(n.name) && !checker.getPropertyOfType(checker.getApparentType(on), n.name.text) && checker.getIndexInfosOfType(on).length) add(n, "index");
    } else if (ts.isFunctionLike(n) && n.type && ts.isTypePredicateNode(n.type) && "body" in n && n.body) add(n, "guard");
    else if ((ts.isPropertyDeclaration(n) || ts.isVariableDeclaration(n)) && n.exclamationToken) add(n, "unset");
    else if (ts.isDeleteExpression(n)) { if (!mayMiss(bare(n.expression))) add(n, "delete"); }
    else if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
      const k = n.expression.name.text, on = n.expression.expression;
      if (CUTTING.has(k) && checker.isTupleType(checker.getTypeAtLocation(bare(on)))) add(n, "shorter");
      if (LINKING.has(k) && ts.isIdentifier(on) && (on.text === "Object" || on.text === "Reflect")) add(n, k === "deleteProperty" ? "delete" : "prototype");
      if (k === "assign" && ts.isIdentifier(on) && on.text === "Object" && n.arguments[0] && !isFresh(n.arguments[0])) add(n, "assigned");
      if (k === "stringify" && ts.isIdentifier(on) && on.text === "JSON" && n.arguments[0] && mayBeNothing(checker.getTypeAtLocation(n.arguments[0]))) add(n, "declared");
    } else if ((ts.isArrayBindingPattern(n) || ts.isObjectBindingPattern(n)) && !checked) takenOut(n);
    else if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) {
      stores(n, n.left);
      if (n.operatorToken.kind === K.EqualsToken && !checked) takenInto(bare(n.left), checker.getTypeAtLocation(n.right));
      // (`n += x` asks nothing of x)
      if (n.operatorToken.kind !== K.EqualsToken && isAny(checker.getTypeAtLocation(n.right)) && !isVague(checker.getTypeAtLocation(n.left))) add(n.right, "any");
    }
    else if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === K.PlusPlusToken || n.operator === K.MinusMinusToken)) stores(n, n.operand);
    if (ts.isExpression(n)) handedOn(n);
    ts.forEachChild(n, visit);
  };
  visit(file);
  return all;
}
/** Is it the target of an assignment, and nothing else? */
const isStoredInto = (n: ts.Expression): boolean => { let e: ts.Node = n; while (isAround(e.parent)) e = e.parent; return ts.isBinaryExpression(e.parent) && e.parent.operatorToken.kind === K.EqualsToken && e.parent.left === e || ts.isDeleteExpression(e.parent); };

/** Which of these places something has passed that came by these nodes: those that stand in one of them, or around one, within one function. */
export function passed(all: readonly Broken[], by: readonly ts.Node[]): Broken[] {
  // (what is handed over, in a literal or by itself, stands for the whole call, and what is stored into for the whole assignment)
  const at = by.map((n) => {
    let e = n;
    while (e.parent && (isAround(e.parent) || ts.isObjectLiteralExpression(e.parent) || ts.isArrayLiteralExpression(e.parent) || ts.isPropertyAssignment(e.parent) && e.parent.initializer === e)) e = e.parent;
    return e.parent && ((ts.isCallExpression(e.parent) || ts.isNewExpression(e.parent)) && e.parent.arguments?.some((a) => a === e) || ts.isBinaryExpression(e.parent) && e.parent.left === e && e.parent.operatorToken.kind >= K.FirstAssignment && e.parent.operatorToken.kind <= K.LastAssignment) ? e.parent : n;
  });
  const within = (n: ts.Node, o: ts.Node): boolean => {
    for (let x: ts.Node | undefined = n; x; x = x.parent) { if (x === o) return true; if (ts.isFunctionLike(x) && x !== n) return false; }
    return false;
  };
  return all.filter(({ node }) => at.some((n) => within(node, n) || within(n, node) && !ts.isFunctionLike(node)));
}
