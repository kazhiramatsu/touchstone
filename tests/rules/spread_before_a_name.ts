// What is spread before a name that is written out is gone under that name before anybody sees the object: only the value behind it is
// there. What is spread behind the name is there.
type State = { kind: "idle"; tries: number } | { kind: "busy"; since: number; tries: number };
function start(s: State, now: number): State { return { ...s, kind: "busy", since: now }; }
function stop(s: State): { kind: "idle"; tries: number } { const { tries } = s; return { ...s, tries, kind: "idle" }; }
const idle: State = { kind: "idle", tries: 0 }, busy = start(idle, 5);
if (busy.kind === "busy") console.log(busy.since.toFixed(1), stop(busy).kind);

// (an accessor that is there runs all the same)
let runs = 0;
const counting = { get at(): number { runs = runs + 1; return runs; }, name: "c" };
const named: { at: string; name: string } = { ...counting, at: "here" };
console.log(named.at.length, named.name, runs);

const nothing: { a: number } | undefined = runs > 5 ? { a: 1 } : undefined;
const some: { a: string } = { ...nothing, a: "s" };
const parts: string[] = [some.a];

function method(o: { size: number }): { size(): string } { return { ...o, size() { return "none"; } }; }
function accessor(o: { size: number }): { readonly size: string } { return { ...o, get size() { return "one"; } }; }
parts.push(method({ size: 1 }).size(), accessor({ size: 1 }).size);
const both = { ...{ a: 1 }, b: "s", ...{ b: "t" }, a: "u" };
parts.push(both.a, both.b);
console.log(parts.join());
