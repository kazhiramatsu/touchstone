// in part: 14:10, 17:16, 18:10, 19:15, 21:10, 22:15, 23:10, 24:17, 25:10, 26:18, 27:10, 28:14, 29:10, 30:13, 31:10, 32:17, 33:10
// `for (let k = First; k <= Last; k++)` goes through the members of an enum that has one behind the other: what `k++` makes there is a whole
// number between the first and the one behind the last.
enum K { M0, M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12, M13, M14, M15, M16, M17, M18, M19, M20, M21, M22, M23, M24, M25, M26, M27, M28, M29, M30, M31, M32, M33, M34, M35, M36, M37, M38, M39 }
function name(k: K): number { return k; }
for (let k = K.M5; k <= K.M30; k++) name(k);
function later(k: K): number { return k; }
for (let k = K.M5; K.M30 >= k; ++k) { const f = (): number => later(k); f(); if (k === K.M7) continue; if (k === K.M20) break; }
function less(k: K): number { return k; }
for (let k = K.M5; k < K.M39; k++) less(k);
for (let k = K.M5; 38.5 > k; k++) less(k);
// (behind the last there is none. In the loop it is none of those)
function end(k: K): number { return k; }
for (let k = K.M35; k <= K.M39; k++) end(k);
for (let k = K.M35; k < 38.5; k++) end(k);
// (something else is stored there as well)
function other(k: K): number { return k; }
for (let k = K.M5; k <= K.M30; k++) { other(k); if (k === K.M9) k = k / 2; }
function half(k: K): number { return k; }
const HALF: number = 0.5;
for (let k: K = HALF; k <= K.M3; k++) half(k);
function down(k: K): number { return k; }
for (let k = K.M5; k <= K.M30; k--) { if (k < K.M2) break; down(k); }
function beside(k: K): number { return k; }
for (let k = K.M5, n = 0; n <= 3; k++) { n++; beside(k); }
function without(k: K): number { return k; }
for (let k = K.M5; ; k++) { without(k); if (k > K.M8) break; }
function far(k: K): number { return k; }
for (let k = K.M5; k <= 2147483647; k++) { if (k > K.M9) break; far(k); }
function by(k: K): number { return k; }
for (let k = K.M5; k <= K.M9; k += 1) by(k);
function unlike(k: K): number { return k; }
for (let k = K.M5; k !== K.M9; k++) unlike(k);
