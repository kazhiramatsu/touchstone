// The tables of src/numbers.ts beside plain maps and sets:  node tests/numbers.ts
//
// A program that is checked in a moment has too few numbers to make a list move about in memory with all the others. (Where a
// table is not in order it may be looked through without end, so tests/run.ts gives this so many seconds.)
import { Keyed, Lists, NO_ROOM, Pairs, Rows } from "../src/numbers.ts";
import { Random } from "./programs.ts";

const r = new Random(1);
function hold(what: string, holds: boolean): void { if (!holds) { console.log(`not so: ${what}`); process.exit(1); } }

const rows = new Rows(4), lists = [1, 3].map((column) => ({ all: new Lists(rows, column), want: new Map<number, Set<number>>(), follows: new Map<number, number>() }));
for (let i = 0; i < 400_000; i++) {
  if (r.chance(0.01)) { const q = rows.add(); rows.of[4 * q] = q; }
  const { all, want, follows } = r.pick(lists), q = r.below(rows.count), v = r.below(r.chance(0.5) ? 20 : 1000), known = want.get(q) ?? new Set();
  if (q === 0) continue;
  // (some have only what another one had first, and more of that later, until something else comes)
  if (r.chance(0.3)) {
    const p = 1 + r.below(rows.count - 1), had = want.get(p)?.size ?? 0, much = had + r.below(known.size - had + 1);
    if (p === q || much <= had || (had > 0 && follows.get(p) !== q)) continue;
    const other = 1 + r.below(rows.count - 1), as = want.get(other);
    const shared = all.share(q, much, p);
    hold("a list of its own is not given up", shared || had > 0);
    if (!shared) continue;
    want.set(p, new Set([...known].slice(0, much)));
    follows.set(p, q);
    hold("two that follow one row have the same as far as they go", all.whose(p) === all.whose(q) && all.count(p) === much);
    if (r.chance(0.2)) hold("one that follows does not have what comes behind", all.missing(q, 0, known.size, p).join() === [...known].slice(much).join());
    if (other !== p) hold("what one that follows another does not have is told", all.missing(p, 0, much, other).join() === [...known].slice(0, much).filter((w) => !as?.has(w)).join());
    continue;
  }
  hold("a list knows what it has", all.has(q, v) === known.has(v) && all.add(q, v) !== known.has(v));
  if (!known.has(v)) follows.delete(q);
  want.set(q, known.add(v));
}
hold("a row keeps its own numbers", Array.from({ length: rows.count - 1 }, (_, i) => i + 1).every((q) => rows.of[4 * q] === q && rows.of[4 * q + 2] === 0));
for (const { all, want } of lists) for (let q = 1; q < rows.count; q++) {
  const known = [...want.get(q) ?? []], from = r.below(known.length + 1), to = from + r.below(known.length - from + 1), p = 1 + r.below(rows.count - 1), other = want.get(p);
  hold("a list has its numbers as they came", all.count(q) === known.length && all.all(q).join() === known.join() && known.every((v, i) => all.at(q, i) === v));
  hold("a list is given from a number on", all.all(q, from).join() === known.slice(from).join());
  hold("what another list does not have is told", all.missing(q, from, to, p).join() === known.slice(from, to).filter((v) => !other?.has(v)).join());
}

const pairs = new Pairs(), met = new Set<string>(), keyed = new Keyed(4, 3), of = new Map<string, number>();
for (let i = 0; i < 400_000; i++) {
  const a = r.below(600) - 300, b = r.below(600), key = [r.below(60), r.below(60), r.below(60)], k = key.join(), row = keyed.find(key);
  hold("a pair is new once", pairs.add(a, b) !== met.has(`${a} ${b}`));
  met.add(`${a} ${b}`);
  hold("a row is found by what it begins with", row === (of.get(k) ?? 0) && (row === 0 || keyed.of.subarray(4 * row, 4 * row + 4).join() === `${k},${row}`));
  if (row === 0) { const made = keyed.put(key); keyed.of[4 * made + 3] = made; of.set(k, made); }
}

const large = [rows, pairs, keyed, ...lists.map((l) => l.all)].filter((t) => t.bytes > 1 << 20);
for (const t of large) t.drop();
hold("the memory of the large ones is given back", large.length > 2 && large.every((t) => t.bytes === 0));
let room: unknown;
try { new Rows(1 << 12).add(1 << 19); } catch (e) { room = e; }
hold("there is no room for more than there can be", room === NO_ROOM);
