export class Kept { text: string = "kept"; }
class Other { other: string = "other"; }
const held = new Map<string, unknown>([["kept", new Kept()], ["other", new Other()]]);
export const get = (k: string): Kept => held.get(k) as Kept;
