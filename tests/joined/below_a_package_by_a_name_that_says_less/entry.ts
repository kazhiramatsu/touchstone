// open: 8:36
// as a library
// Where a class extends a `const` with a package's class in it, the constant may say less of that class than the package does: the package calls what it says itself.
import { Box, Shelf } from "shelf";
const Plain: new (size: number) => { put(text: string): unknown; label: string } = Shelf;
class Books extends Plain { two(): number { this.put("a"); return this.label.length; } }
// (it calls `taken`, of which the constant says nothing)
class Narrow extends Plain { taken(text: "a"): void { text; } }
const Again = Plain;
class Third extends Again { three(): string { return this.label; } }
// (here the constant says all that there is)
const Same = Box;
class Fourth extends Same<number> { four(): number { return this.get() + this.one; } }
export const two = (): number => new Books(1).two();
export const narrow = (): string => new Narrow(2).label;
export const third = (): string => new Third(3).three();
export const fourth = (): number => new Fourth(4).four();
two(); narrow(); third(); fourth();
