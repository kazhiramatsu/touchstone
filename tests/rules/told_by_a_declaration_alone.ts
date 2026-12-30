// in part: 14:21, 17:16, 18:89, 19:72, 20:65
// as a library
/// <reference types="node" />
// What the environment has and nothing here tells of is to a library what its declaration says, as a package is: a function, what it gives, a class.
import { statfsSync } from "node:fs";
import * as os from "node:os";
import { parse } from "node:path";
export const size = (at: string): number => statfsSync(at).bsize;
export const free = (at: string): bigint => statfsSync(at, { bigint: true }).bfree;
export const speeds = (): number[] => os.cpus().map((c) => c.speed);
export const name = (at: string): string => parse(at).name;
export const versions = (): string => process.versions.node;
export const made = async (names: string[]): Promise<string> => {
  const key = await crypto.subtle.generateKey({ name: "HMAC" }, false, ["sign"]);
  return names[0] ?? ("privateKey" in key ? "two" : key.type);
};
export const { subtle } = crypto;
export const digest = async (bytes: Uint8Array<ArrayBuffer>): Promise<number> => (await subtle.digest("SHA-256", bytes)).byteLength;
export const wide = (): number => (typeof screen === "undefined" ? 0 : screen.width);
export const channel = (names: string[]): string => names[0] ?? new BroadcastChannel("one").name;
// (one that has a rule of its own goes by that: its type says less)
export const id = (): string => crypto.randomUUID();
