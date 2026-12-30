// open: 5:1, 5:14, 5:21, 5:76, 6:37
// in part: 5:1, 6:37, 9:86
// as a library
// What a declaration of the environment's says holds until the program itself changes it, and what is handed over by it may get what it allows.
export const mine = (): number => { (screen as any).width = "wide"; return screen.width; };
export const lists = (): void => { (navigator.getGamepads() as unknown[])[0] = 5; };

const how: { name: "one" } = { name: "one" };
export const key = async (bytes: Uint8Array<ArrayBuffer>): Promise<"one"> => { await crypto.subtle.importKey("raw", bytes, how, true, ["sign"]); return how.name; };
