// open: 4:14, 4:22
// as a library
class Mine extends Error { own = 1; }
export const below = (v: Mine): string => (v instanceof Error ? v as any : "");
// nobody calls: 3:1
