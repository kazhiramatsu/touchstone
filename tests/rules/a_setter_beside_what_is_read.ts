// in part: 5:83
// What a program stores into an element of the page changes nothing in a thing of its own.
declare const input: HTMLInputElement | undefined;
class Field { parentNode: Field | null = null;
  up(): Field { if (this.parentNode !== null) { if (typeof input !== "undefined") input.textContent = ""; return this.parentNode; } return this; } }
const f = new Field(); f.parentNode = new Field(); console.log(f.up() === f);
export {};
