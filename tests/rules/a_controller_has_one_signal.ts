// The signal of a controller is always the same, with what the program has put on it, and so are the headers of a response.
const c = new AbortController(); (c.signal as any).note = 5; const note: number = (c.signal as any).note; console.log(note);
const r = new Response("x"); (r.headers as any).mark = "m"; const mark: string = (r.headers as any).mark; console.log(mark);
const q = new Request("https://example.invalid/"); (q.headers as any).sign = "s"; const sign: string = (q.headers as any).sign; console.log(sign);
(q.signal as any).word = "w"; const word: string = (q.signal as any).word; console.log(word);
export {};
