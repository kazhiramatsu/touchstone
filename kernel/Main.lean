import Touchstone.Json
import Touchstone.Sound
/-!
`touchstone-kernel check FILE`: FILE holds a program, its goals and a certificate (Touchstone/Json.lean says how). The
answer goes to standard output: `{"accepted":true,"proved":[...]}` with a verdict for each goal, or
`{"accepted":false,"refused":[[f,n],...]}` with the instructions the certificate does not cover (or that no rule does).
Exit status 0 when there is an answer, 2 when the input cannot be read.

Why an accepted program's verdicts can be believed: `Touchstone.proved_sound`, with `checked_eq`.
-/
open Touchstone Lean

/-- For a few contexts in which little stands it is not worth it that several look at them. -/
def hands (c : Cert) : Nat := if c.ctxs.size < 2000 && c.place.size < 10000 then 1 else 4

/-- The instructions that are refused in some context, for the message: `check` alone decides. -/
def refusals (p : Program) (c : Cert) : List (Nat × Nat) :=
  let n := hands c
  let found := (List.range n).map fun i => Task.spawn (prio := .dedicated) fun _ => ((List.range c.ctxs.size).flatMap fun x =>
    match c.ctxs[x]? with
    | none => []
    | some (f, _) =>
      match p.fns[f]? with
      | some fn => (List.range fn.code.size).filterMap fun k =>
          if (x + k) % n != i then none else
          match fn.code[k]? with
          | some ins => if instrOk p c x k ins then none else some (f, k)
          | none => none
      | none => []).eraseDups
  (found.flatMap Task.get).eraseDups

/-- What is only read is nobody's to count: so the hands do not wait for each other at every value that they look at. -/
unsafe def keepIn {α : Type} (a : α) : BaseIO α := Runtime.markPersistent a
@[implemented_by keepIn] def keep {α : Type} (a : α) : BaseIO α := return a

/-- `check`, by one or by several. -/
def checked (p : Program) (c : Cert) : Bool := checkBy (hands c) p c

theorem checked_eq (p : Program) (c : Cert) : checked p c = check p c := by
  unfold checked hands; split <;> exact checkBy_eq (by decide) p c

def answer (p : Program) (c : Cert) (goals : List (PlaceId × TypeId)) : Json :=
  if checked p c then
    .mkObj [("accepted", .bool true), ("proved", .arr ((proved p c goals).map .bool).toArray),
      ("wellFormed", .bool (wellFormed p c))]
  else
    .mkObj [("accepted", .bool false),
      ("refused", .arr ((refusals p c).map fun (f, n) => .arr #[Json.ofNat f, Json.ofNat n]).toArray)]

def run (command file : String) : IO UInt32 := do
  try
    let h ← IO.FS.Handle.mk file .read
    let p ← Json.program h
    let (res, echoed) ← if command == "echo" then pure (Json.ofProgram p, none) else do
      let goals ← Json.all h "goals" Json.goal
      let c ← Json.cert h
      let p ← keep p
      let c ← keep c
      pure (answer p c goals.toList, if command == "check-echo" then some (Json.ofProgram p) else none)
    unless (← h.getLine).isEmpty do throw (.userError "there is more than that")
    IO.println res.compress
    if let some e := echoed then IO.println e.compress
    return 0
  catch e =>
    IO.eprintln s!"touchstone-kernel: {file}: {e}"
    return 2

def main (args : List String) : IO UInt32 := do
  match args with
  | ["check", file] => run "check" file
  | ["check-echo", file] => run "check-echo" file
  | ["echo", file] => run "echo" file
  | _ =>
    IO.eprintln "usage: touchstone-kernel check|check-echo|echo FILE"
    return 2
