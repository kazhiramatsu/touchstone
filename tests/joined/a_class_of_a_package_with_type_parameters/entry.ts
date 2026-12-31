// open: 7:36, 7:45, 8:14, 8:22, 8:36, 8:36
// as a library
// What a class of a package gives for a type parameter that the class below has itself nobody follows, though that can be no more than what it has been given for that.
import { Box } from "shelf";
class Pair<T> extends Box<T[]> { count(): number { return this.get().length; } }
class Same<T> extends Box<T> { again(): T { return this.get(); } }
export const count = (): number => new Pair([1, 2]).count();
export const again = (): string => new Same("a").again();
count();
again();
