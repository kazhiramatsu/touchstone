// What `add`, `set`, `delete` and `append` change is how many there are in the collection itself, and in an address what is searched for: what has been
// asked of a dictionary under a variable, or of a `size` of the program's own, is as it was.
const lists: Record<string, string[] | undefined> = {}, seen = new Set<string>(), counts = new Map<string, number>(), at = new URL("https://a.example/?q=1");
function once(k: string): string[] { if (lists[k]) { seen.add(k); counts.set(k, 1); counts.delete("b"); return lists[k]; } return lists[k] = []; }
function asked(k: string): string[] { if (lists[k] !== undefined) { at.searchParams.append("k", k); at.searchParams.sort(); return lists[k]; } return []; }
class Box { size: number | undefined; }
const boxes = new Set<Box>(), room: { size?: number } = {};
function sized(b: Box): number { if (b.size !== undefined) { boxes.add(b); return b.size; } return 0; }
function roomy(b: Box): number { if (room.size !== undefined) { boxes.add(b); return room.size; } room.size = 1; return 0; }
// (and whether an answer has been read no dictionary tells)
function pushed(k: string): string[] { const r = new Response(k); if (lists[k]) { void r.text(); lists[k].push(k); return lists[k]; } return []; }
const b = new Box();
sized(b); b.size = 2; sized(b); roomy(b); roomy(b); once("a"); once("a"); asked("a"); pushed("a");
export {};
