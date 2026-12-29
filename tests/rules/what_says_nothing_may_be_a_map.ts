// open: 3:14, 3:20, 4:14, 4:22, 5:14, 5:23
// as a library
export const any = (v: Record<string, unknown>): string => (v instanceof Map ? v as any : "");
export const maybe = (v: { get: unknown; own: number }): string => (v instanceof Map ? v as any : "");
export const either = (v: { own: number; has: string | ((k: string) => boolean) }): string => (v instanceof Map ? v as any : "");
