export const here = (): boolean => String(new Error("here").stack).includes("other.ts");
