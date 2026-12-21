export class Square { side = 1; }
export class Circle { radius = 1; }
export type Shape = Square | Circle;
export enum Kind { Square = 1, Circle = Square + 1 }
export const unit = 1, names = ["square", "circle"];
