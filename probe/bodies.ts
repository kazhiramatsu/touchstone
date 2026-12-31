class Body { constructor(public x: number, public y: number, public vx: number, public vy: number, public m: number) {} }
function energy(bs: Body[]): number { let e = 0; for (const b of bs) e += 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy); return e; }
function step(bs: Body[], dt: number): void { for (let i = 0; i < bs.length; i++) { const a = bs[i]; for (let j = i + 1; j < bs.length; j++) { const b = bs[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 0.01, mag = dt / (d2 * Math.sqrt(d2)); a.vx -= dx * b.m * mag; a.vy -= dy * b.m * mag; b.vx += dx * a.m * mag; b.vy += dy * a.m * mag; } } for (const b of bs) { b.x += dt * b.vx; b.y += dt * b.vy; } }
function main() { const bs: Body[] = []; for (let i = 0; i < 40; i++) bs.push(new Body(i * 1.5, (i * 7) % 11, 0, 0, 1 + (i % 3))); for (let i = 0; i < 6000; i++) step(bs, 0.001); console.log(energy(bs).toFixed(9)); }
main();
