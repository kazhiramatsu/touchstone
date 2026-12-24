// open: 13:127, 14:137, 15:159, 16:112, 17:100, 18:97
// The library calls what it keeps when something is asked of what it has: `write`, `publish`, `close`; and at once what it is
// given for that. This may store something in a property of which a test has said something.
import { Writable, Readable } from "node:stream";
import { channel } from "node:diagnostics_channel";
import { createInterface } from "node:readline";
import { performance } from "node:perf_hooks";
import assert from "node:assert";
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h0 = new H(), c0 = channel("x"); c0.subscribe(() => { h0.p = new B(); }); if (h0.p === undefined) { c0.publish(1); used(h0.p); }
const h1 = new H(), w1 = new Writable({ write(c, e, done) { h1.p = new B(); done(); } }); if (h1.p === undefined) { w1.write("x"); used(h1.p); }
const h2 = new H(), r2 = createInterface({ input: Readable.from([]) }); r2.on("close", () => { h2.p = new B(); }); if (h2.p === undefined) { r2.close(); used(h2.p); }
const h3 = new H(), g3 = performance.timerify(() => { h3.p = new B(); }); if (h3.p === undefined) { g3(); used(h3.p); }
const h4 = new H(); if (h4.p === undefined) { assert.doesNotThrow(() => { h4.p = new B(); }); used(h4.p); }
const h5 = new H(); if (h5.p === undefined) { Map.groupBy([1], () => { h5.p = new B(); }); used(h5.p); }
// what is of the language calls nobody
const h6 = new H(); c0.subscribe(() => { h6.p = new B(); }); if (h6.p === undefined) { Math.max(1, 2); isNaN(3); used(h6.p); }
