// What a function has been given later belongs to the same function: it is there before anything runs.
function hash(of: string): string;
function hash(of: number): string;
function hash(of: string | number): string { return `${hash.SEED}:${of}`; }
hash.SEED = 5;
export default hash;
hash.kind = "plain";
