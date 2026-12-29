// open: 5:42, 5:61, 7:34
// as a library
// What a method says of its `this` is asked for the instances of its own class, unless the program puts the method somewhere else.
export class Node_ { n = 1; isLeaf(): this is Leaf { return false; } }
export class Leaf extends Node_ { l = 1; override isLeaf(): this is Leaf { return true; } }
export class Stem extends Node_ { s = 1; }
(Stem.prototype as any).isLeaf = Leaf.prototype.isLeaf;
