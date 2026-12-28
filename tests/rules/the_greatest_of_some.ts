// open: 18:25, 25:50, 25:76, 26:25
// in part: 16:15, 19:15, 21:17
// `Math.max` and `Math.min` give one of the numbers that they are given.
enum Rank { None = 0, One = 1, Two = 2, Four = 4, Circle = -1 }
function rank(r: Rank): number { return r; }
class Best {
  least: Rank = Rank.Four;
  most: Rank = Rank.None;
  take(r: Rank): void { this.least = Math.min(this.least, r); this.most = Math.max(this.most, r); rank(this.least); rank(this.most); }
}
const best = new Best();
best.take(Rank.Two); best.take(Rank.Circle); best.take(Rank.One);
rank(Math.max(Rank.One, Rank.Four, Rank.Two));
console.log(best.least, best.most);
// (what is no number becomes one, of none there is -Infinity, and a spread may have none)
function made(r: Rank): number { return r; }
const text: any = "7";
made(Math.max(Rank.One, text));
function none(r: Rank): number { return r; }
none(Math.max());
function spread(r: Rank): number { return r; }
const ranks = [Rank.One, Rank.Two];
spread(Math.min(...ranks));
// (an object is asked for its value)
class Price { constructor(readonly text: any) {} valueOf(): number { const euros: number = this.text; return euros; } }
console.log(Math.max(1, new Price("2") as any));
