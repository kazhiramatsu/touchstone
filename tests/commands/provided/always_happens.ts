/// <reference types="node" />
// Whoever loads the module gets there, and nothing else can stand there: nothing is said of the rest.
import { lstatSync } from "node:fs";
(lstatSync as unknown as { mine: number }).mine = 1;
export function twice(x: number): number { return x * 2; }
