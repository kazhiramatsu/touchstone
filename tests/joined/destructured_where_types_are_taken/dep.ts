import { box, B } from "./shared.ts";
export interface T { k: number; }
const { a = (box.v = new B()) } = {} as { a?: B };
