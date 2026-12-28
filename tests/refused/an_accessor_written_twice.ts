// no rule: 3:45
// TypeScript lets no name stand for two accessors, and nobody says here which of them is there.
class Twice { get a(): number { return 1; } accessor a = 1; }
void new Twice().a;
export {};
