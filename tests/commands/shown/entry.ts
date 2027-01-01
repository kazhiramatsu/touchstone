import { Shape, radius } from "./shapes.ts";
const all: Shape[] = [];
all.push(new Shape());
for (const s of all) console.log(radius(s));
