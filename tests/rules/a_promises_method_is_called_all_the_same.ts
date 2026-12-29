// open: 4:1, 4:95, 4:109
// as a library
// Nobody follows what comes of it, and that it is there has gone wrong already. It is called, though, and with what the library's own gets.
export function later(): Promise<string> { const p = Promise.resolve("a"); (p as any).then = (f: string) => f.length; return p; }
