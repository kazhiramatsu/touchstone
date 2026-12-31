import { area, Kind, names, type Shape } from "./shape.ts";
import { total } from "./total.ts";
export const all = (shapes: Shape[]): number => total(shapes.map(area));
export const last = (): string | undefined => names.pop();
export const kind = (): typeof Kind => Kind;
