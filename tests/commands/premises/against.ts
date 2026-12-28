interface P { name: string; at: { x: number } }
function show(p: P): string { return p.name; }
show({ name: "a", at: { x: "1" as any } });
show({ name: "b", at: { x: 1 } });
export {};
