// open: 4:14, 4:22, 4:61, 5:14, 5:21, 5:73, 6:14, 6:19, 6:79, 7:14, 7:22, 7:80, 8:14, 8:21, 8:81, 9:14, 9:20, 9:57, 10:14, 10:24, 10:70
// as a library
// (what the type does say of the names is asked for)
export const texts = (o: object): Record<string, string> => o as Record<string, string>;
export const text = (o: object): { [k: string]: unknown; a: string } => o as { [k: string]: unknown; a: string };
export const of = (o: { a?: number }): { [k: string]: unknown; a: number } => o as { [k: string]: unknown; a: number };
export const sizes = (xs: string[]): { [k: string]: unknown; size: number } => xs as unknown as { [k: string]: unknown; size: number };
export const long = (xs: string[]): { [k: string]: unknown; length: string } => xs as unknown as { [k: string]: unknown; length: string };
export const day = (d: Date): Record<string, number> => d as unknown as Record<string, number>;
export const numbers = (o: { a: string }): Record<string, number> => o as unknown as Record<string, number>;
