export class Shape { kind = "s"; }
export class Circle extends Shape { radius = 1; }
export function radius(s: Shape): number {
  const c = s as Circle;
  return c.radius;
}
