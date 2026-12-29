// open: 4:14, 4:23
// as a library
declare class Theirs extends Map<string, string> { own: number }
export const theirs = (v: Theirs): string => (v instanceof Map ? v as any : "");
