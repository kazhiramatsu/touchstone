// as a library
// What a class has from the one of a package above it is surely there, by whatever name something else is deleted.
import { Shelf } from "shelf";
export class Books extends Shelf { told(): string { return this.label + Books.made.toFixed(); } }
export const dropped = (all: { [name: string]: { made: number } }, name: string): void => { delete all[name]; };
export const without = (all: { [name: string]: unknown }, name: string): void => { delete all[name]; };
