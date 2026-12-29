// as a library
// What a function that asks for a tag has found out of it before takes nothing from what the tag tells of the object.
export {};
type Answer = { said: "yes"; by: number } | { said: "no"; why: string };
const isYes = (x: unknown): x is "yes" => typeof x === "string" && x.length > 0 && x === "yes";
const isAnswer = (c: any): c is Answer => (isYes(c?.said) && typeof c.by === "number") || (c?.said === "no" && typeof c.why === "string");
export const by = (c: unknown): number => (isAnswer(c) && c.said === "yes" ? c.by : 0);
export const answered = (t: string): number => { const c: unknown = JSON.parse(t); return isAnswer(c) ? (c.said === "yes" ? c.by : c.why.length) : 0; };
export const sure = (c: any): number => { if (typeof c !== "object" || c === null || (c.said === "yes" && typeof c.by !== "number")) return 0; return isYes(c.said) ? c.by : 1; };
