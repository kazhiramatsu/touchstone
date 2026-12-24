// Whole numbers, close together in memory.
//
// A large program has tens of millions of values in its places. With an object for each of them, for each way from one place
// to another and for each instruction that waits for more, the search would take several times the memory, and Node would look
// through all of it again and again for what can be let go of. So each of these is a number, and what is known of it stands in
// a row of whole numbers of four bytes.

type Numbers = Int32Array<ArrayBuffer>;
/** A piece of memory for so many numbers is given its place for good: only addresses are kept free behind it, up to so many
 *  bytes, and it grows and shrinks where it is. (A larger copy each time leaves the smaller ones to a process that keeps them.) */
const LARGE = 1 << 18, MOST = 2 ** 32;
/** What is thrown where there is no memory for that. */
export const NO_ROOM = new Error("no memory for more");
function numbers(size: number): Numbers {
  try { return new Int32Array(size < LARGE ? new ArrayBuffer(4 * size) : new ArrayBuffer(4 * size, { maxByteLength: MOST })); } catch { throw NO_ROOM; }
}
/** The same with room for so many, and for some more. */
function larger(a: Numbers, size: number): Numbers {
  if (a.buffer.resizable) { try { a.buffer.resize(4 * Math.max(size, a.length + (a.length >> 2))); } catch { throw NO_ROOM; } return a; }
  const b = numbers(Math.max(size, 2 * a.length));
  b.set(a);
  return b;
}
/** Nobody needs them any more. (What is large the process has back at once, and not when Node gets to it.) */
const drop = (a: Numbers): void => { if (a.buffer.resizable) a.buffer.resize(0); };

/** Rows of so many numbers each, all 0 at first. They are counted from 1: 0 is none of them. */
export class Rows {
  of: Numbers;
  count = 1;
  readonly width: number;
  constructor(width: number) { this.width = width; this.of = numbers(width << 6); }
  get bytes(): number { return this.of.byteLength; }
  /** One more, or so many in a row: the first of them. */
  add(many = 1): number {
    const first = this.count, size = (this.count += many) * this.width;
    if (size > this.of.length) this.of = larger(this.of, size);
    return first;
  }
  drop(): void { drop(this.of); }
}

/** Rows that are found by the numbers that they begin with, so many in each: no two begin with the same. */
export class Keyed extends Rows {
  private slots = numbers(1 << 8);                           // (the row, or 0)
  private readonly keys: number;
  constructor(width: number, keys: number) { super(width); this.keys = keys; }
  override get bytes(): number { return super.bytes + this.slots.byteLength; }
  /** The one that begins so, or 0. */
  find(key: readonly number[]): number { return this.slots[this.slot(key)]!; }
  private slot(key: readonly number[]): number {
    const { slots, of, width, keys } = this, mask = slots.length - 1;
    let h = 0;
    for (const k of key) { h = Math.imul(h ^ k, 0x9e3779b1); h ^= h >>> 15; }
    for (let i = h & mask; ; i = (i + 1) & mask) {
      const r = slots[i]! * width;
      let j = 0;
      while (r !== 0 && j < keys && of[r + j] === key[j]) j++;
      if (r === 0 || j === keys) return i;
    }
  }
  /** Another one, which begins so. */
  put(key: readonly number[]): number {
    const { width, keys } = this, row = this.add();
    this.of.set(key, row * width);
    if (4 * row > 3 * this.slots.length) {
      const more = numbers(2 * this.slots.length);
      drop(this.slots);
      this.slots = more;
      for (let r = 1; r < row; r++) more[this.slot([...this.of.subarray(r * width, r * width + keys)])] = r;
    }
    this.slots[this.slot(key)] = row;
    return row;
  }
  override drop(): void { super.drop(); drop(this.slots); }
}

/** Pairs of whole numbers. */
export class Pairs {
  private slots = numbers(1 << 12);                          // (two numbers each; the second is kept one higher, so 0 is a free slot)
  private size = 0;
  get bytes(): number { return this.slots.byteLength; }
  private find(a: number, b: number): number {
    const { slots } = this, mask = slots.length / 2 - 1;
    let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    for (let i = (h ^ (h >>> 13)) & mask; ; i = (i + 1) & mask) if (slots[2 * i + 1] === 0 || (slots[2 * i + 1] === b + 1 && slots[2 * i] === a)) return i;
  }
  has(a: number, b: number): boolean { return this.slots[2 * this.find(a, b) + 1] !== 0; }
  /** Puts it there. False where it was there before. */
  add(a: number, b: number): boolean {
    const i = this.find(a, b);
    if (this.slots[2 * i + 1] !== 0) return false;
    this.slots[2 * i] = a;
    this.slots[2 * i + 1] = b + 1;
    if (++this.size * 10 > this.slots.length * 3) this.grow();
    return true;
  }
  private grow(): void {
    const old = this.slots;
    this.slots = numbers(old.length * 2);
    for (let j = 0; j < old.length; j += 2) if (old[j + 1] !== 0) { const i = this.find(old[j]!, old[j + 1]! - 1); this.slots[2 * i] = old[j]!; this.slots[2 * i + 1] = old[j + 1]!; }
    drop(old);
  }
  drop(): void { drop(this.slots); }
}

/** What a list has room for, by the class of its size, and how long the table behind it is that finds a number in it: a list of
 *  few has none, for they are soon looked through. Of the others no more than three quarters are taken. */
const ROOM = [1, 2, 4, 8], TABLE = [0, 0, 0, 0];
for (let n = 16; n <= 1 << 27; n *= 2) { ROOM.push(0.75 * n, n); TABLE.push(n, 2 * n); }
/** The class of a list that has no numbers itself: they are the first ones of another row's, and that row stands in it. */
const SHARED = ROOM.push(1) - 1;
TABLE.push(0);
/** Before the numbers of a list stand how many they are and the class of its size. */
const HEAD = 2;
const NONE: readonly number[] = [];

/** For each row of a table a list of whole numbers from 0 on, each once, in the order in which they came. All lists are in
 *  one piece of memory, and a column of the table has where each begins. (Half of them only follow another one: such a list
 *  says whose numbers they are, and how many of them, until it is given one of its own.) */
export class Lists {
  private of = numbers(1 << 10);
  private end = HEAD;                                        // (at 0 is the list that has nothing in it)
  private readonly rows: Rows;
  private readonly column: number;
  /** The pieces that lists have grown out of, by the class of their size: each has the next in its first number. */
  private readonly free = ROOM.map(() => 0);
  private unused = 0;
  constructor(rows: Rows, column: number) { this.rows = rows; this.column = column; }

  get bytes(): number { return this.of.byteLength; }
  private list(r: number): number { return this.rows.of[r * this.rows.width + this.column]!; }
  count(r: number): number { return this.of[this.list(r)]!; }
  /** The list that has the numbers of the one there: most often itself. */
  private owner(l: number): number { return this.of[l + 1] === SHARED ? this.list(this.of[l + HEAD]!) : l; }
  /** The row whose list has the numbers of this one's. */
  whose(r: number): number { const l = this.list(r); return this.of[l + 1] === SHARED ? this.of[l + HEAD]! : r; }
  at(r: number, i: number): number { return this.of[this.owner(this.list(r)) + HEAD + i]!; }
  /** The other row has the first `count` numbers of this one, and no others: it has none yet, or it has been said of fewer.
   *  False where it has a list of its own. */
  share(r: number, count: number, other: number): boolean {
    let l = this.list(other);
    if (l !== 0 && this.of[l + 1] !== SHARED) return false;
    if (l === 0) { l = this.take(SHARED); this.of[l + 1] = SHARED; this.rows.of[other * this.rows.width + this.column] = l; }
    this.of[l] = count;
    this.of[l + HEAD] = this.whose(r);
    return true;
  }
  /** Those from there on, for whoever does something that may put more into the list. */
  all(r: number, from = 0): number[] {
    const l = this.owner(this.list(r)) + HEAD, out: number[] = [];
    for (let i = l + from, end = l + this.count(r); i < end; i++) out.push(this.of[i]!);
    return out;
  }
  /** Its number among them, or -1. */
  indexOf(r: number, v: number): number {
    const l = this.owner(this.list(r)) + HEAD;
    return this.of.subarray(l, l + this.count(r)).indexOf(v);
  }
  /** Those from there on and up to there that the other row's list does not have. (Most often it has all of them.) */
  missing(r: number, from: number, to: number, other: number): readonly number[] {
    if (to <= this.count(other) && this.whose(r) === this.whose(other)) return NONE;
    this.own(other);
    const { of } = this, l = this.owner(this.list(r)) + HEAD, m = this.list(other), k = of[m + 1]!, count = of[m]!, table = m + HEAD + ROOM[k]!, mask = TABLE[k]! - 1, shift = Math.clz32(mask);
    let out: number[] | undefined;
    for (let j = l + from; j < l + to; j++) {
      const v = of[j]!;
      let there = 0;
      if (mask < 0) { for (let i = 0; i < count && there === 0; i++) if (of[m + HEAD + i] === v) there = 1; }
      else for (let i = Math.imul(v, 0x9e3779b1) >>> shift; (there = of[table + i]!) !== 0 && there !== v + 1; ) i = (i + 1) & mask;
      if (there === 0) (out ??= []).push(v);
    }
    return out ?? NONE;
  }
  has(r: number, v: number): boolean {
    const l = this.list(r), o = this.owner(l);
    if (!this.found(o, v)) return false;
    if (this.of[o] === this.of[l]) return true;
    // (the other row has it, but it may have come there since)
    this.own(r);
    return this.found(this.list(r), v);
  }
  private found(l: number, v: number): boolean {
    const { of } = this, k = of[l + 1]!;
    if (TABLE[k] !== 0) return of[this.slot(l, k, v)] !== 0;
    for (let i = l + HEAD, end = i + of[l]!; i < end; i++) if (of[i] === v) return true;
    return false;
  }
  /** Where the table of the list has the number, one higher, or a 0 where it would be. */
  private slot(l: number, k: number, v: number): number {
    const { of } = this, begin = l + HEAD + ROOM[k]!, mask = TABLE[k]! - 1;
    for (let i = Math.imul(v, 0x9e3779b1) >>> Math.clz32(mask); ; i = (i + 1) & mask) if (of[begin + i] === 0 || of[begin + i] === v + 1) return begin + i;
  }
  /** Puts the number at the end of the list. False where it was there before. */
  add(r: number, v: number): boolean {
    this.own(r);
    let l = this.list(r);
    if (this.found(l, v)) return false;
    const n = this.of[l]!;
    if (l === 0) l = this.move(r, 0); else if (n === ROOM[this.of[l + 1]!]) l = this.move(r, this.of[l + 1]! + 1);
    const { of } = this, k = of[l + 1]!;
    if (TABLE[k] !== 0) of[this.slot(l, k, v)] = v + 1;
    of[l + HEAD + n] = v;
    of[l] = n + 1;
    return true;
  }

  private size(k: number): number { return HEAD + ROOM[k]! + TABLE[k]!; }
  /** Its numbers are a list of its own from here on. */
  private own(r: number): void {
    const l = this.list(r);
    if (this.of[l + 1] !== SHARED) return;
    let k = 0;
    while (ROOM[k]! < this.of[l]!) k++;
    this.move(r, k);
  }
  /** The list moves to a piece of memory of that size. */
  private move(r: number, k: number): number {
    const to = this.take(k), { of } = this, l = this.list(r), n = of[l]!, was = of[l + 1]!, from = this.owner(l) + HEAD;
    of[to] = n;
    of[to + 1] = k;
    for (let i = 0; i < n; i++) of[to + HEAD + i] = of[from + i]!;
    if (TABLE[k] !== 0) {
      const begin = to + HEAD + ROOM[k]!;
      of.fill(0, begin, begin + TABLE[k]!);
      for (let i = to + HEAD; i < to + HEAD + n; i++) of[this.slot(to, k, of[i]!)] = of[i]! + 1;
    }
    if (l !== 0) { of[l] = this.free[was]!; this.free[was] = l; this.unused += this.size(was); }
    return (this.rows.of[r * this.rows.width + this.column] = to);
  }
  private take(k: number): number {
    const size = this.size(k), again = this.free[k]!;
    if (again !== 0) { this.free[k] = this.of[again]!; this.unused -= size; return again; }
    if (this.end + size > this.of.length) {
      if (4 * this.unused > this.end) this.tidy();
      if (this.end + size > this.of.length) this.of = larger(this.of, this.end + size);
    }
    const to = this.end;
    this.end += size;
    return to;
  }
  /** Puts the lists together, without what is not used any more between them. */
  private tidy(): void {
    const { of, column, rows: { of: rows, width, count } } = this;
    // (where a list has its count there is its row meanwhile, and a 0 where there is none; the row has the count)
    for (const first of this.free) for (let l = first; l !== 0; ) { const next = of[l]!; of[l] = 0; l = next; }
    for (let i = width + column; i < count * width; i += width) { const l = rows[i]!; if (l !== 0) { rows[i] = of[l]!; of[l] = i; } }
    let end = HEAD;
    for (let l = HEAD, size = 0; l < this.end; l += size) {
      const i = of[l]!;
      size = this.size(of[l + 1]!);
      if (i === 0) continue;
      if (size < 64) for (let j = 1; j < size; j++) of[end + j] = of[l + j]!; else of.copyWithin(end, l, l + size);
      of[end] = rows[i]!;
      rows[i] = end;
      end += size;
    }
    this.end = end;
    this.unused = 0;
    this.free.fill(0);
  }
  drop(): void { drop(this.of); }
}
