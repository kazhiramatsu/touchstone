export const named = (x: any): string => x as string;
export const marked = (xs: string[], x: unknown): void => { (xs as any)[Object(x).key] = 5; };
