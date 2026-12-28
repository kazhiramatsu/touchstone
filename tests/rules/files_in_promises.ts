// What `node:fs/promises` gives is a promise of what the other functions give, by each of its names.
import * as fs from "node:fs";
import { access, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
const { readFile: read } = fs.promises, text: Promise<string> = read(process.execPath, "latin1");
async function all(): Promise<number> {
  const bytes: Uint8Array = await readFile(process.execPath), size: number = (await stat(process.execPath)).size, names: string[] = await readdir("/"), first: string = (await text).slice(0, 0);
  const made: string | undefined = await mkdir("/", { recursive: true }); await access("/"); await rm("/surely/not/there", { force: true });
  console.log(bytes.length === size, names.length > 0, first, made);
  return size;
}
all().then((n) => { const m: number = n; console.log(m > 0); });
