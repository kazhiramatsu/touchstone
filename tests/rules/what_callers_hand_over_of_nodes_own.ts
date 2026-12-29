// open: 17:14, 17:24, 18:14, 18:22, 19:1, 19:1, 22:14, 22:22, 22:76
/// <reference types="node" />
// as a library
// Of one of Node's own classes that callers hand over is known what its type says it has.
import type { IncomingMessage, ServerResponse } from "node:http";
import type { EventEmitter } from "node:events";
import type { KeyObject } from "node:crypto";
export function handle(req: IncomingMessage, res: ServerResponse): void {
  const at = new URL(req.url ?? "/", "http://a.example"), kind = req.headers["content-type"] ?? "text/plain";
  if (req.method !== "GET") { res.statusCode = 405; res.end(); return; }
  res.setHeader("content-type", kind);
  res.end(`${at.pathname} ${req.httpVersion}`);
}
export function heard(e: EventEmitter): number { e.on("a", () => {}); return e.listenerCount("a") + e.eventNames().length; }
export const kindOf = (k: KeyObject): string => k.type + (k.asymmetricKeyType ?? "");
// (what stands in one by a name that its type tells of is not nothing, and the rest is not known)
export const notNone = (e: IncomingMessage): undefined => e.httpVersion as any;
export const other = (e: IncomingMessage): string => (e as any).somethingElse;
export function answered(r: ServerResponse): object { if (r.socket !== null) { r.shouldKeepAlive = true; return r.socket; } return {}; }
export function asked(q: IncomingMessage, r: ServerResponse): string { if (q.url !== undefined) { r.statusCode = 200; return q.url; } return ""; }
// (what the type says may be missing may be)
export const lacks = (q: IncomingMessage): "yes" => ("url" in q ? "yes" : ("no" as never));
