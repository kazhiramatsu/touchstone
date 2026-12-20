import Touchstone.Json
import Touchstone.Sound
/-!
`touchstone-kernel check FILE`: FILE holds a program, its goals and a certificate, all as JSON. The answer goes to
standard output: `{"accepted":true,"proved":[...]}` with a verdict for each goal, or
`{"accepted":false,"refused":[[f,n],...]}` with the instructions the certificate does not cover (or that no rule does).
Exit status 0 when there is an answer, 2 when the input cannot be read.

Why an accepted program's verdicts can be believed: `Touchstone.proved_sound`.
-/
open Touchstone Lean

/-- The instructions that are refused in some context, for the message: `check` alone decides. -/
def refusals (p : Program) (c : Cert) : List (Nat × Nat) :=
  ((List.range c.ctxs.size).flatMap fun x =>
    match c.ctxs[x]? with
    | none => []
    | some (f, _) =>
      match p.fns[f]? with
      | some fn => (List.range fn.code.size).filterMap fun n =>
          match fn.code[n]? with
          | some i => if instrOk p c x n i then none else some (f, n)
          | none => none
      | none => []).eraseDups

def answer (p : Program) (c : Cert) (goals : List (PlaceId × List ClassId)) : Json :=
  if check p c then
    -- (`proved p c`, gone through once for all of the goals)
    let proved := provedIn p (everywhere c)
    .mkObj [("accepted", .bool true), ("proved", .arr (goals.map fun (q, cs) => .bool (proved q cs)).toArray)]
  else
    .mkObj [("accepted", .bool false),
      ("refused", .arr ((refusals p c).map fun (f, n) => .arr #[Json.ofNat f, Json.ofNat n]).toArray)]

def run (command file : String) : IO UInt32 := do
  let text ← IO.FS.readFile file
  let read : Except String String := do
    let j ← Lean.Json.parse text
    let p ← Json.program (← j.getObjVal? "program")
    if command == "echo" then return (Json.ofProgram p).compress
    let goals ← Json.list Json.goal (← j.getObjVal? "goals")
    let c ← Json.cert (← j.getObjVal? "cert")
    return (answer p c goals).compress
  match read with
  | .ok s => IO.println s; return 0
  | .error e => IO.eprintln s!"touchstone-kernel: {file}: {e}"; return 2

def main (args : List String) : IO UInt32 := do
  match args with
  | ["check", file] => run "check" file
  | ["echo", file] => run "echo" file
  | _ =>
    IO.eprintln "usage: touchstone-kernel check|echo FILE"
    return 2
