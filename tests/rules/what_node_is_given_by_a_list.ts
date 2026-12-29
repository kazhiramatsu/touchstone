// open: 6:54
/// <reference types="node" />
// What `hash` gives is a text or bytes, by an argument that may stand in a list whose length nobody has asked for.
import { hash } from "node:crypto";
const few: any = ["sha1", "a"], more: any = ["sha1", "a", "buffer"];
const text: string | Buffer = (hash as any)(...few), wrong: Buffer = (hash as any)(...few), bytes: string | Buffer = (hash as any)(...more);
void [text, wrong, bytes];
export {};
