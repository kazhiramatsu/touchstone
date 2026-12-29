// open: 4:42, 5:39
// A signal that is made as one that has been stopped says why.
class Late { late = true; }
const s = AbortSignal.abort(new Late()), l: string = s.reason; console.log(typeof l);
if (s.reason instanceof Late) { const wrong: string = s.reason.late as any; console.log(typeof wrong); }
