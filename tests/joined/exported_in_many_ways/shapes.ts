export default class Shape { name: string; constructor(name: string) { this.name = name; } }
const circle = new Shape("circle");
export class Square extends Shape { side = 2; constructor() { super("square"); } }
export let count = 0;
export function grow(): void { count++; }
export { circle };
