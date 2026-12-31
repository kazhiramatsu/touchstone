// Nothing that is handed over says what the T is that comes back, whether or not it is written that one does.
import { taken } from "./taken.ts";
export const wrong = (): number => taken<number>("a");
