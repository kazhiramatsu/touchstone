import { basename, join as path } from "path"
import fs from "node:fs"
import { cwd } from "node:process"
export const sep = "|"
export class Entry { name: string; there: boolean; constructor(name: string) { this.name = basename(name, ".ts"); this.there = fs.existsSync(path(cwd(), "nowhere", name)) } }
export const entries = (names: string[]): Entry[] => names.map((n) => new Entry(n)).sort((a, b) => (a.name < b.name ? -1 : 1))
