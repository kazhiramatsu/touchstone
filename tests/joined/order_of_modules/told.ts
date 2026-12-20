export class Told { text: string; constructor(text: string) { this.text = text; } }
export function tell(text: string): void { told.push(new Told(text)); }
export const told: Told[] = [], again = told
