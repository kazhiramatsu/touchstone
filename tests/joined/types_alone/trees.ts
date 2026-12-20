export type Tree = Leaf | Branch;
export class Leaf { text: string; constructor(text: string) { this.text = text; } }
export class Branch { parts: Tree[]; constructor(parts: Tree[]) { this.parts = parts; } }
