// A text that is split at one that is not empty, or at a pattern that finds nothing in "", gives one part at least: the first and the last
// are there. So `split` alone does. (The rest may be missing, and here nothing says that an element can be.)
const text = (s: string): string => (Math.random() < 2 ? s : "");
const at = "=", name: string = text("a=b").split("=")[0], same: string = text("").split(at)[0];
const [first]: string[] = text("a, b").split(", ");
const last: string = text("a.b.c").split(".").pop()!, head: string = text("a b").split(/\s+/).shift()!, end: string = text("a/b").split("/").at(-1)!, begin: string = text("").split("/").at(0)!;
const lines = text("a\nb").split(/\r?\n/);
const one: string = lines[0], other: string = lines[lines.length - 1], whole: string = text("a").split()[0];
// (what a group finds stands between them, and undefined where it finds nothing: neither at the beginning nor at the end)
const between: string = (text("ab") as any).split(/(x)?b/).pop(), before: string = (text("ab") as any).split(/(x)?b/).shift();
console.log(name, same, first, last, head, end, begin, one, other, whole, between, before);
export { };
