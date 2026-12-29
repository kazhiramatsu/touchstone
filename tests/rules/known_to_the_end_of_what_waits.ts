/// <reference types="node" />
// in part: 6:83, 7:102
// What an async function gives back where its last brace stands it gives back there, and what that may run comes between no test and read in it.
export {};
const s: any = { id: "a" }, t: any = { id: "a" };
async function one(): Promise<void> { s.id = "a"; if (typeof s.id === "string") { setTimeout(() => { s.id = undefined; }, 1); const q: string = s.id; void q; } }
async function* two(): AsyncGenerator<number> { yield 1; t.id = "a"; if (typeof t.id === "string") { setTimeout(() => { t.id = undefined; }, 1); const q: string = t.id; void q; } }
void one();
void (async () => { for await (const _ of two()) void _; })();
void Promise.resolve(1).then(function () { return { then(go: any) { s.id = 1; t.id = 1; go(1); } }; });
