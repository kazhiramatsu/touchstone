// open: 5:7
// What the program puts on the headers of a response is there when they are read again.
const answer = new Response("a");
(answer.headers as any).get = () => 5;
const kind: string | null = answer.headers.get("content-type");
console.log(kind);
