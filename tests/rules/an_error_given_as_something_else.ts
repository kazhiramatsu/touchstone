// open: 6:14, 6:21
// as a library
// (nobody hands over an error as a `{ code: number }`, but this module has given them one as that, and they give it back)
class Mine extends Error { code = 1; }
export const one: { code: number } = new Mine();
export const told = (v: { code: number }): string => (v instanceof Error ? v as any : "");
