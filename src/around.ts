// What TypeScript takes away around an expression.
import ts from "typescript";

/** `f<string>`, a function whose type arguments are given and which is not called. (What a class extends or implements is written so as well.) */
export const isInstantiated = (e: ts.Node): e is ts.ExpressionWithTypeArguments => ts.isExpressionWithTypeArguments(e) && !ts.isHeritageClause(e.parent);
/** What leaves nothing at run time around the expression in it: parentheses, casts and type arguments. */
export const isAround = (e: ts.Node): e is ts.ParenthesizedExpression | ts.AsExpression | ts.TypeAssertion | ts.NonNullExpression | ts.SatisfiesExpression | ts.ExpressionWithTypeArguments =>
  ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isTypeAssertionExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e) || isInstantiated(e);
/** Is it `Array(n)` in `Array(n).fill(x)`, or the like? (With a second argument `fill` may leave some of it as it is.) */
export function isFilled(e: ts.Node): boolean {
  while (isAround(e.parent)) e = e.parent;
  const p = e.parent, call = p?.parent;
  return ts.isPropertyAccessExpression(p) && p.name.text === "fill" && ts.isCallExpression(call) && call.expression === p && call.arguments.length === 1 && !ts.isSpreadElement(call.arguments[0]!);
}
