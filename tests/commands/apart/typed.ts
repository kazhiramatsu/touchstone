import type { Late } from "./typed_too.ts";
export enum Early { One }
export const early = (l?: Late): object => (l ? {} : Early);
