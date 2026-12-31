import { twice } from "./twice.ts";
export const four = (n: number): number => twice(twice(n));
