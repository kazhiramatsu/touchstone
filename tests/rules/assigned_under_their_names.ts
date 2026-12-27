// open: 17:7, 21:13, 24:39, 27:34, 28:15, 28:34, 31:13, 31:28, 34:34, 34:64
// `Object.assign` puts each value under its own name into an instance as well, and gives a setter that of its name.
class Name { text(): string { return "name"; } }
class Size { px(): string { return "size"; } }
interface Options { name: Name; size?: Size }
class Box {
  name = new Name(); size: Size | undefined; seen = "";
  constructor(o: Options) { Object.assign(this, o); }
  set shown(n: Name) { this.seen += n.text(); }
  set wide(s: Size) { this.seen += s.px(); }
}
const b = new Box({ name: new Name(), size: new Size() });
Object.assign(b, { shown: new Name() }, { wide: new Size() });
console.log(b.name.text(), b.size?.px(), b.seen);

// (an object that has a setter itself, and a function)
const own = { kept: new Size(), set v(n: Name) { console.log(n.text()); } };
Object.assign(own, { kept: new Size(), v: new Name() });
const f: { (x: Name): string; size?: Size; other?: Name } = (x) => x.text();
Object.assign(f, { size: new Size(), other: new Name() });
console.log(own.kept.px(), f(new Name()), f.size?.px(), f.other?.text());

// (more than its type tells of: where the other tells of it that has its name, and what neither tells of may have any)
class Kept { name: Name = new Name(); size: Name | undefined; }
const more = { name: new Name(), size: new Size() }, less: { name: Name } = more, k = new Kept();
Object.assign(k, less);
try { console.log(k.name.text(), k.size?.text()); } catch (e) { console.log("no name"); }
class Other { name = new Name(); left: Name | undefined; }
const l = new Other();
Object.assign(l, less);
console.log(l.name.text(), l.left?.text());

// (what is not of its type under its own name)
class Told { seen = ""; set name(n: Name) { try { this.seen += n.text(); } catch (e) { this.seen += "no name"; } } }
const t = new Told();
Object.assign(t, { name: new Size() });
console.log(t.seen);
