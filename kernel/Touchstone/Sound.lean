import Touchstone.Kernel
import Std.Data.String.ToInt
/-!
# The kernel leaves out nothing the rules allow

`covered`: when the kernel accepts a certificate, whatever may come to be under the rules is in it, and nothing the
rules have no answer for can happen. `proved_sound` is what a user is told: a goal the kernel calls proved holds of
every value that can stand at the place.

An activation is known by how it came to be, and that has in it everything that the certificate's choice of a context
depends on. So the context that stands for an activation is a function of it (`Cert.ctx`), and so is the name of a value
(`Cert.name`). The proof then goes through the rules one by one: a rule the kernel forgot is a case that does not close.
-/
namespace Touchstone

open Fact

-- (what is not said of numbers is the same all through the proof, also where a step does not ask for it)
set_option linter.unusedSectionVars false
variable [Numbers]

mutual

/-- The context that stands for the activation. -/
def Cert.ctx (c : Cert) : Act → Ctx
  | .main => 0
  | .call a n f env self => c.enterAt (c.ctx a) n f (c.ctx env) (c.name self)

/-- What the certificate calls the value (a primitive by its kind alone). -/
def Cert.name (c : Cert) : Value → AVal
  | .undef => .undef
  | .null => .null
  | .prim q => .prim q.kind
  | .fn f env => .fn f (c.ctx env)
  | .cls k _ => .cls k
  | .inst k _ a n _ => .inst k (c.siteAt (c.ctx a) n)
  | .proto k _ => .proto k
  | .obj sh a n _ => .obj sh (c.siteAt (c.ctx a) n)
  | .arr len sh a n _ => .arr len sh (c.siteAt (c.ctx a) n)
  | .nums a n _ => .nums (c.siteAt (c.ctx a) n)
  | .outside _ => .outside
  | .typed tid _ => .typed tid
  | .shared _ => .shared

end

/-- The contexts of the activation and of those around it are what the certificate says they are. -/
def Fits (c : Cert) : Act → Prop
  | .main => True
  | .call a n f env self => c.ctxs[c.ctx (.call a n f env self)]? = some (f, c.ctx env) ∧
      c.ctx env < c.ctx (.call a n f env self) ∧ Fits c env

/-- A function's value was made in an activation that fits. -/
def Real (c : Cert) : Value → Prop
  | .fn _ env => Fits c env
  | _ => True

/-- The certificate's name `a` is a name of the value: of a primitive by its kind, if it is one that can be made as the
program runs, and by its text, and of a number also by the answers that it gives. -/
def Names (c : Cert) (a : AVal) (v : Value) : Prop :=
  ((a = c.name v ∧ v.fine = true) ∨ (∃ q, v = .prim q ∧ a = .const q) ∨
    ∃ q ts, v = .prim q ∧ a = .like ts ∧ q.made .num = true ∧ ∀ t ∈ ts, q.says t.1 = t.2) ∧ Real c v

theorem made_kind {q : Prim} {k : PKind} (h : q.made k = true) : q.kind = k := by
  simp only [Prim.made, Bool.and_eq_true, decide_eq_true_eq] at h
  exact h.1

/-! ## What a number answers -/

theorem answer_says {q : Prim} {t : Numeric} {b : Bool} (h : q.answer t = some b) : q.says t = b := by
  cases hq : q.int with
  | none => simp [Prim.answer, hq] at h
  | some m => cases t <;> simpa [Prim.answer, Prim.says, Prim.word, hq] using h

theorem and_part {w m i n : Nat} (h : w &&& m = i) (hn : m &&& n = n) : w &&& n = i &&& n := by
  rw [← h, Nat.and_assoc, hn]

theorem least_down {q : Prim} {m n : Int} (hn : n ≤ m) (h : q.says (.least m) = true) : q.says (.least n) = true := by
  cases hq : q.int with
  | none => simp only [Prim.says, hq, Option.map_none, Option.getD_none] at h ⊢; exact Numbers.down _ _ _ hn h
  | some v => simp only [Prim.says, hq, Option.map_some, Option.getD_some, decide_eq_true_eq] at h ⊢; omega

theorem agree_says {q : Prim} {t u : Answer} (ht : q.says t.1 = t.2) (hu : q.says u.1 = u.2) : agree t u = true := by
  obtain ⟨t, b⟩ := t
  obtain ⟨u, c⟩ := u
  simp only at ht hu
  subst ht hu
  have bits : ∀ m i n j, q.says (.bits m i) = true → q.says (.bits n j) = false →
      (!(decide (m &&& n = n) && decide (i &&& n = j))) = true := by
    intro m i n j h1 h2
    simp only [Prim.says, decide_eq_true_eq, decide_eq_false_iff_not] at h1 h2
    by_cases hn : m &&& n = n
    · have := and_part h1 hn
      by_cases hj : i &&& n = j
      · exact absurd (this.trans hj) h2
      · simp [hj]
    · simp [hn]
  have least : ∀ m n, q.says (.least m) = true → q.says (.least n) = false → decide (m < n) = true := by
    intro m n h1 h2
    by_cases h : m < n
    · simp [h]
    · rw [least_down (by omega) h1] at h2; cases h2
  cases t with
  | bits m i => cases u with
    | bits n j =>
      cases h1 : q.says (.bits m i) <;> cases h2 : q.says (.bits n j)
      · rfl
      · exact bits _ _ _ _ h2 h1
      · exact bits _ _ _ _ h1 h2
      · simp only [Prim.says, decide_eq_true_eq] at h1 h2
        simp only [agree, decide_eq_true_eq]
        rw [← h1, ← h2, Nat.and_assoc, Nat.and_assoc, Nat.and_comm m n]
    | least n => cases q.says (.bits m i) <;> cases q.says (.least n) <;> rfl
    | whole => cases q.says (.bits m i) <;> cases q.says .whole <;> rfl
  | least m => cases u with
    | bits n j => cases q.says (.least m) <;> cases q.says (.bits n j) <;> rfl
    | least n =>
      cases h1 : q.says (.least m) <;> cases h2 : q.says (.least n)
      · rfl
      · exact least _ _ h2 h1
      · exact least _ _ h1 h2
      · rfl
    | whole => cases q.says (.least m) <;> cases q.says .whole <;> rfl
  | whole => cases u with
    | bits n j => cases q.says .whole <;> cases q.says (.bits n j) <;> rfl
    | least n => cases q.says .whole <;> cases q.says (.least n) <;> rfl
    | whole => simp [agree]

theorem implies_says {q : Prim} {t u : Answer} (h : implies t u = true) (ht : q.says t.1 = t.2) : q.says u.1 = u.2 := by
  unfold implies at h
  split at h
  · rename_i m i n j b
    simp only [Prim.says, decide_eq_true_eq] at ht ⊢
    split at h
    · rename_i hn
      rw [and_part ht hn]
      simpa using h
    · simp only [Bool.and_eq_true, Bool.not_eq_true', decide_eq_true_eq] at h
      rw [h.1, decide_eq_false_iff_not]
      intro hj
      apply h.2
      rw [← ht, ← hj, Nat.and_assoc, Nat.and_assoc, Nat.and_comm m n]
  · exact least_down (by simpa using h) ht
  · rename_i m n
    cases hc : q.says (.least n) with
    | false => rfl
    | true => rw [least_down (by simpa using h) hc] at ht; cases ht
  · simp only [decide_eq_true_eq] at h; rw [← h]; exact ht

theorem add_says {q : Prim} {t : Answer} {ts : List Answer} (ht : q.says t.1 = t.2) (hs : ∀ u ∈ ts, q.says u.1 = u.2) :
    ∀ u ∈ add t ts, q.says u.1 = u.2 := by
  fun_induction add t ts with
  | case1 t => simpa using ht
  | case2 n j m i ts =>
    intro u hu
    rcases List.mem_cons.mp hu with rfl | hu
    · have h1 := hs _ List.mem_cons_self
      simp only [Prim.says, decide_eq_true_eq] at h1 ht ⊢
      rw [Nat.and_or_distrib_left, h1, ht]
    · exact hs u (List.mem_cons_of_mem _ hu)
  | case3 n m ts =>
    intro u hu
    rcases List.mem_cons.mp hu with rfl | hu
    · simp only; split
      · exact ht
      · exact hs _ List.mem_cons_self
    · exact hs u (List.mem_cons_of_mem _ hu)
  | case4 n m ts =>
    intro u hu
    rcases List.mem_cons.mp hu with rfl | hu
    · simp only; split
      · exact hs _ List.mem_cons_self
      · exact ht
    · exact hs u (List.mem_cons_of_mem _ hu)
  | case5 t ts => exact hs
  | case6 t v ts _ _ _ _ ih =>
    intro u hu
    rcases List.mem_cons.mp hu with rfl | hu
    · exact hs _ List.mem_cons_self
    · exact ih ht (fun u hu => hs u (List.mem_cons_of_mem _ hu)) u hu

theorem bitsIn_says {q : Prim} {ts : List Answer} (hs : ∀ u ∈ ts, q.says u.1 = u.2) :
    q.word &&& (bitsIn ts).1 = (bitsIn ts).2 := by
  fun_induction bitsIn ts with
  | case1 => simp
  | case2 m i ts => simpa [Prim.says] using hs _ List.mem_cons_self
  | case3 t ts _ ih => exact ih fun u hu => hs u (List.mem_cons_of_mem _ hu)

/-- What is known of each of the two numbers tells what is known of what comes of them. -/
theorem known_of (op : Bitwise) {w x : Nat} {a b : Nat × Nat} (ha : w &&& a.1 = a.2) (hb : x &&& b.1 = b.2) :
    op.of w x &&& (op.known a b).1 = (op.known a b).2 := by
  obtain ⟨m, i⟩ := a
  obtain ⟨n, j⟩ := b
  simp only at ha hb
  subst ha hb
  cases op <;> refine Nat.eq_of_testBit_eq fun k => ?_ <;>
    simp only [Bitwise.of, Bitwise.known, Nat.testBit_and, Nat.testBit_or, Nat.testBit_xor] <;>
    cases w.testBit k <;> cases x.testBit k <;> cases m.testBit k <;> cases n.testBit k <;> rfl

/-- Some name in `S` names the value. -/
def In (c : Cert) (S : List AVal) (v : Value) : Prop := ∃ a ∈ S, Names c a v

section
variable {c : Cert}

theorem Names.sort {a : AVal} {v : Value} (h : Names c a v) : a.sort = v.sort := by
  obtain ⟨⟨h, _⟩ | ⟨q, hv, ha⟩ | ⟨q, _, hv, ha, hm, _⟩, _⟩ := h
  · subst h; cases v <;> simp [Cert.name, AVal.sort, Value.sort]
  · subst hv; subst ha; rfl
  · subst hv; subst ha; simp [AVal.sort, Value.sort, made_kind hm]

/-- What is no primitive has one name. -/
theorem Names.name {a : AVal} {v : Value} (h : Names c a v) (hv : ∀ q, v ≠ .prim q) : a = c.name v := by
  obtain ⟨⟨h, _⟩ | ⟨q, hq, _⟩ | ⟨q, _, hq, _⟩, _⟩ := h
  · exact h
  · exact absurd hq (hv q)
  · exact absurd hq (hv q)

theorem Names.whole {a : AVal} {v : Value} (h : Names c a v) : a.whole = c.name v := by
  obtain ⟨⟨h, _⟩ | ⟨q, hv, ha⟩ | ⟨q, _, hv, ha, hm, _⟩, _⟩ := h
  · subst h; cases v <;> simp [Cert.name, AVal.whole]
  · subst hv; subst ha; simp [Cert.name, AVal.whole]
  · subst hv; subst ha; simp [Cert.name, AVal.whole, made_kind hm]

theorem name_names {v : Value} (hf : v.fine = true) (h : Real c v) : Names c (c.name v) v := ⟨Or.inl ⟨rfl, hf⟩, h⟩

theorem along_mem {S T : List AVal} (h : along S T = true) : ∀ a ∈ S, a ∈ T := by
  fun_induction along S T with
  | case1 => simp
  | case2 => simp at h
  | case3 S b T ih =>
    intro a ha
    rcases List.mem_cons.mp ha with ha | ha
    · subst ha; exact List.mem_cons_self
    · exact ih h a ha
  | case4 a S b T _ ih => exact fun x hx => List.mem_cons_of_mem _ (ih h x hx)

theorem allIn_mem {S T : List AVal} (h : allIn S T = true) : ∀ a ∈ S, a ∈ T := by
  intro a ha
  unfold allIn at h
  split at h
  · exact List.contains_iff_mem.mp (List.all_eq_true.mp h a ha)
  · have := List.all_eq_true.mp h a ha
    rwa [Std.HashSet.contains_ofList, List.contains_iff_mem] at this

theorem names_prim {v : Value} {k : PKind} (h : v.anyOf k = true) : Names c (.prim k) v := by
  cases v <;> simp only [Value.anyOf, Bool.false_eq_true] at h
  have hk := made_kind h
  subst hk
  exact ⟨Or.inl ⟨by simp [Cert.name], h⟩, trivial⟩

theorem names_kind {q : Prim} {k : PKind} (h : q.made k = true) : Names c (.prim k) (.prim q) := names_prim h

/-- What is in the first list has a name in the second: its own, or that of every primitive of its kind, or of a number that gives
fewer answers. -/
theorem In.sub {S T : List AVal} {v : Value} (h : In c S v) (hs : sub S T = true) : In c T v := by
  obtain ⟨a, ha, hn⟩ := h
  simp only [Touchstone.sub, withPtrEq, within, Bool.or_eq_true] at hs
  rcases hs with hs | hs
  · exact ⟨a, along_mem hs a ha, hn⟩
  · by_cases hk : ofKind (kindsIn T) a = true
    · cases a <;> simp only [ofKind, Bool.false_eq_true, Bool.and_eq_true, List.contains_iff_mem] at hk
      · rename_i q
        refine ⟨.prim q.kind, ?_, ?_⟩
        · simpa [kindsIn] using (List.mem_filter.mp hk.1).2
        · obtain ⟨⟨h, _⟩ | ⟨r, hv, ha⟩ | ⟨_, _, _, ha, _⟩, _⟩ := hn
          · cases v <;> simp [Cert.name] at h
          · subst hv; cases ha; exact names_prim hk.2
          · cases ha
      · refine ⟨.prim .num, by simpa [kindsIn] using (List.mem_filter.mp hk).2, ?_⟩
        obtain ⟨⟨h, _⟩ | ⟨_, _, ha⟩ | ⟨q, _, hv, _, hm, _⟩, _⟩ := hn
        · cases v <;> simp [Cert.name] at h
        · cases ha
        · subst hv; exact names_prim hm
    · by_cases hl : likeOne T a = true
      · cases a <;> simp only [likeOne, Bool.false_eq_true, Bool.and_eq_true, List.any_eq_true] at hl
        · rename_i q
          obtain ⟨hq, l, hl, hs⟩ := hl
          cases l <;> simp only [Bool.false_eq_true, List.all_eq_true, beq_iff_eq] at hs
          obtain ⟨⟨h, _⟩ | ⟨r, hv, ha⟩ | ⟨_, _, _, ha, _⟩, _⟩ := hn
          · cases v <;> simp [Cert.name] at h
          · subst hv; cases ha
            exact ⟨_, hl, Or.inr (Or.inr ⟨q, _, rfl, rfl, hq, fun u hu => answer_says (hs u hu)⟩), trivial⟩
          · cases ha
        · obtain ⟨l, hl, hs⟩ := hl
          cases l <;> simp only [Bool.false_eq_true, List.all_eq_true, List.any_eq_true] at hs
          obtain ⟨⟨h, _⟩ | ⟨r, hv, ha⟩ | ⟨q, _, hv, ha, hm, hn⟩, _⟩ := hn
          · cases v <;> simp [Cert.name] at h
          · cases ha
          · subst hv; cases ha
            refine ⟨_, hl, Or.inr (Or.inr ⟨q, _, rfl, rfl, hm, fun u hu => ?_⟩), trivial⟩
            obtain ⟨t, ht, hi⟩ := hs u hu
            exact implies_says hi (hn t ht)
      · have hm : a ∈ S.filter (fun a => !(ofKind (kindsIn T) a || likeOne T a)) :=
          List.mem_filter.mpr ⟨ha, by simp [hk, hl]⟩
        rcases hs with hs | hs
        · exact ⟨a, along_mem hs a hm, hn⟩
        · exact ⟨a, allIn_mem hs a hm, hn⟩
theorem In.left {S : List AVal} {v : Value} (h : In c S v) (T : List AVal) : In c (S ++ T) v := by
  obtain ⟨a, ha, hn⟩ := h
  exact ⟨a, List.mem_append_left _ ha, hn⟩

theorem In.right {T : List AVal} {v : Value} (S : List AVal) (h : In c T v) : In c (S ++ T) v := by
  obtain ⟨a, ha, hn⟩ := h
  exact ⟨a, List.mem_append_right _ ha, hn⟩

theorem names_undef : Names c .undef .undef := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩
theorem names_null : Names c .null .null := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩
theorem names_outside {i : Nat} : Names c .outside (.outside i) := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩
theorem names_typed {tid i : Nat} : Names c (.typed tid) (.typed tid i) := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩
theorem names_shared {i : Nat} : Names c .shared (.shared i) := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩

theorem matchesInhabit_names {h : Inhabit} {v : Value} (hm : v.matchesInhabit h) : Names c h.toAVal v := by
  cases h with
  | undef => subst hm; exact names_undef
  | null => subst hm; exact names_null
  | prim k => exact names_prim hm
  | const q => subst hm; exact ⟨Or.inr (Or.inl ⟨q, rfl, rfl⟩), trivial⟩
  | typed tid => obtain ⟨i, rfl⟩ := hm; exact names_typed

theorem inhabit_val {tid : TypeId} {h : Inhabit} {v : Value} (hh : h ∈ (inhabitOf p tid).2) (hm : v.matchesInhabit h) :
    In c (inhabit p c tid) v :=
  ⟨h.toAVal, List.mem_append_right _ (List.mem_map_of_mem hh), matchesInhabit_names hm⟩

theorem inhabit_any {tid : TypeId} {v : Value} (ha : (inhabitOf p tid).1 = true) (hv : In c (c.comes p) v) :
    In c (inhabit p c tid) v := by
  obtain ⟨a, ha', hn⟩ := hv
  refine ⟨a, ?_, hn⟩
  unfold inhabit
  cases hio : inhabitOf p tid
  rw [hio] at ha
  simp only at ha
  exact List.mem_append_left _ (by simpa [ha] using ha')
/-- One of the library's own things has one name. -/
theorem in_shared {S : List AVal} {v : Value} (hS : AVal.shared ∈ S) (hv : v.sort = .shared) : In c S v := by
  cases v <;> simp [Value.sort] at hv
  exact ⟨.shared, hS, names_shared⟩
theorem names_cls {k : ClassId} {i : Nat} : Names c (.cls k) (.cls k i) := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩

theorem in_given {v : Value} {k : Key} (h : v.givenBy k = true) : In c (givenVals k) v := by
  cases v with
  | undef => simp only [Value.givenBy] at h; exact ⟨.undef, by simp [givenVals, h], names_undef⟩
  | prim q =>
    simp only [Value.givenBy, Bool.and_eq_true, List.contains_iff_mem] at h
    exact ⟨.prim q.kind, List.mem_append.mpr (Or.inr (List.mem_map.mpr ⟨_, h.1, rfl⟩)), names_prim h.2⟩
  | _ => simp [Value.givenBy] at h

theorem names_nums {a : Act} {n j : Nat} : Names c (.nums (c.siteAt (c.ctx a) n)) (.nums a n j) :=
  ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩

theorem in_foreign {v : Value} (h : v.foreign = true) : In c foreignVals v := by
  cases v with
  | undef => exact ⟨.undef, by simp [foreignVals, flatVals], names_undef⟩
  | null => exact ⟨.null, by simp [foreignVals, flatVals], names_null⟩
  | prim q =>
    simp only [Value.foreign, Bool.and_eq_true] at h
    refine ⟨.prim q.kind, ?_, names_prim h.2⟩
    cases q.kind <;> simp [foreignVals, flatVals]
  | outside i => exact ⟨.outside, by simp [foreignVals], names_outside⟩
  | _ => simp [Value.foreign, Value.sort, VSort.foreign] at h

theorem foreign_in {v : Value} (h : In c foreignVals v) : v.foreign = true := by
  obtain ⟨a, ha, hn⟩ := h
  obtain ⟨⟨hn, hf⟩ | ⟨q, _, hq⟩ | ⟨_, _, _, hq, _⟩, _⟩ := hn
  · subst hn
    cases v <;> simp [foreignVals, flatVals, Cert.name] at ha <;> simp [Value.foreign, Value.sort, VSort.foreign, hf]
  · subst hq; simp [foreignVals, flatVals] at ha
  · subst hq; simp [foreignVals, flatVals] at ha

/-- What comes from outside is its own, or has gone out there. -/
theorem comes_own {v : Value} (h : v.foreign = true) : In c (c.comes p) v := (in_foreign h).left _
theorem comes_gone {v : Value} (h : In c (c.gone p) v) : In c (c.comes p) v := (h.left _).right _
theorem comes_kept {v : Value} (h : In c (c.stands 0 p.kept) v) : In c (c.comes p) v := (h.right _).right _
/-- What goes to one of those that have a place stands there from then on. -/
theorem given_has {q : PlaceId} {v : Value} (h : In c (c.outsAt p q) v) (hv : v.foreign = false ∨ asks p q = true) :
    In c (c.stands 0 q) v := by
  unfold Cert.outsAt at h
  split at h
  · exact h
  rename_i hq
  replace hv := hv.resolve_right hq
  obtain ⟨a, ha, hn⟩ := h
  rcases List.mem_append.mp ha with ha | ha
  · rw [foreign_in ⟨a, ha, hn⟩] at hv
    cases hv
  · exact ⟨a, ha, hn⟩
theorem outs_at : c.outsAt p p.out = c.outs p := by simp [Cert.outsAt, Cert.outs, Cert.gone, asks]
theorem at_outs {v : Value} (h : In c (c.outs p) v) : In c (c.outsAt p p.out) v := by rwa [outs_at]
/-- What the program made among them has gone out there. -/
theorem goneOut_in {S : List AVal} {v : Value} (h : goneOut p c S = true) (hs : In c S v) (hv : v.plain = false) :
    In c (c.outs p) v := by
  simp only [goneOut, Bool.and_eq_true] at h
  obtain ⟨a, ha, hn⟩ := hs
  refine In.sub ⟨a, List.mem_filter.mpr ⟨ha, ?_⟩, hn⟩ h.1
  have : a.sort.plain = false := by rw [hn.sort]; exact hv
  simp [this]

theorem goneOut_nums_buf {S : List AVal} {v w : Value} {k : Key} (h : goneOut p c S = true) (hs : In c S v)
    (hvn : v.sort = .nums) (hk : k = "buffer" ∨ k = "parent") (hf : In c (c.fieldOf (c.name v) k) w) (hw : w.plain = false) :
    In c (c.outs p) w := by
  simp only [goneOut, Bool.and_eq_true, List.all_eq_true] at h
  obtain ⟨a, ha, hna⟩ := hs
  have hne : ∀ q, v ≠ .prim q := fun q hq => by subst hq; simp [Value.sort] at hvn
  have han : a.sort = .nums := hna.sort.trans hvn
  rw [← hna.name hne] at hf
  have h2 := h.2 a ha
  simp [han] at h2
  have hb : sub ((c.fieldOf a k).filter fun b => !b.sort.plain) (c.outs p) = true := by
    rcases hk with rfl | rfl
    · exact h2.1
    · exact h2.2
  obtain ⟨b, hbf, hnb⟩ := hf
  refine In.sub ⟨b, List.mem_filter.mpr ⟨hbf, ?_⟩, hnb⟩ hb
  have : b.sort.plain = false := by rw [hnb.sort]; exact hw
  simp [this]

theorem in_sharedVals {v : Value} (h : v.foreign = true ∨ v.sort = .shared) : In c sharedVals v := by
  rcases h with h | h
  · obtain ⟨b, hb, hn⟩ := in_foreign (c := c) h
    exact ⟨b, List.mem_cons_of_mem _ hb, hn⟩
  · exact in_shared (List.mem_cons_self ..) h
theorem answer_flat {a b : AVal} (h : b ∈ foreignVals) : b ∈ answer p c a := by
  unfold answer
  split
  · exact List.mem_append_left _ h
  · exact List.mem_cons_of_mem _ h
  · exact h
theorem answer_own {a : AVal} {v : Value} (h : In c foreignVals v) : In c (answer p c a) v := by
  obtain ⟨b, hb, hn⟩ := h
  exact ⟨b, answer_flat hb, hn⟩
theorem answer_comes {a : AVal} {v : Value} (ha : a.sort = .outside) (h : In c (c.comes p) v) : In c (answer p c a) v := by
  simpa only [answer, ha] using h
theorem answer_shared {a : AVal} {v : Value} (ha : a.sort = .shared) (h : v.foreign = true ∨ v.sort = .shared) :
    In c (answer p c a) v := by
  simpa only [answer, ha] using in_sharedVals h

/-- Behind the last of these places comes nothing else: so many of them are looked at. -/
theorem takesAt_last {to : List PlaceId} {i j : Nat} (h : j ≤ i) :
    ∃ k ∈ List.range (to.length + 1), takesAt p to (i + 1) = takesAt p to (j + k + 1) := by
  by_cases hi : i ≤ j + to.length
  · exact ⟨i - j, List.mem_range.mpr (by omega), by rw [show j + (i - j) + 1 = i + 1 by omega]⟩
  · refine ⟨to.length, List.mem_range.mpr (by omega), ?_⟩
    simp only [takesAt]
    rw [List.getElem?_eq_none (by omega), List.getElem?_eq_none (by omega)]

/-- An accepted call of code from outside, taken apart. -/
theorem handedWith_parts {x : Ctx} {to : List PlaceId} {a : AVal} {args : Args} {R : List AVal} {d : Option PlaceId}
    (h : handedWith p c x to a args R d = true) :
    sub [a] (c.outsAt p (takesAt p to 0)) = true ∧
    (∀ (i : Nat) s, args.fixed[i]? = some s → sub (c.seen p x s) (c.outsAt p (takesAt p to (i + 1))) = true) ∧
    (∀ i, args.fixed.length < i → i + 1 < to.length → sub [.undef] (c.outsAt p (takesAt p to i)) = true) ∧
    (∀ m, args.more = some m → ∀ u ∈ c.seen p x m, ∀ i, args.fixed.length ≤ i →
      everyValue c u (sub · (c.outsAt p (takesAt p to (i + 1)))) = true) ∧
    gives p c x R d = true := by
  simp only [handedWith, Bool.and_eq_true, List.all_eq_true] at h
  refine ⟨h.1.1.1.1, fun i s hs => h.1.1.1.2 (s, i) (List.mem_zipIdx_iff_getElem?.mpr hs), fun i hi hl => ?_, fun m hm u hu i hi => ?_, h.2⟩
  · have h := h.1.1.2 i (List.mem_range.mpr (by omega))
    simp only [Bool.or_eq_true, decide_eq_true_eq] at h
    exact h.resolve_left (by omega)
  have h := h.1.2
  simp only [hm, List.all_eq_true] at h
  obtain ⟨k, hk, he⟩ := takesAt_last (p := p) (to := to) hi
  rw [he]
  exact h u hu k hk

theorem handedFor_parts {x : Ctx} {g a : AVal} {args : Args} {d : Option PlaceId} (h : handedFor p c x g a args d = true) :
    sub [a] (c.outsAt p (takesAt p (callTo p g.sort) 0)) = true ∧
    (∀ (i : Nat) s, args.fixed[i]? = some s → sub (c.seen p x s) (c.outsAt p (takesAt p (callTo p g.sort) (i + 1))) = true) ∧
    (∀ i, args.fixed.length < i → i + 1 < (callTo p g.sort).length → sub [.undef] (c.outsAt p (takesAt p (callTo p g.sort) i)) = true) ∧
    (∀ m, args.more = some m → ∀ u ∈ c.seen p x m, ∀ i, args.fixed.length ≤ i →
      everyValue c u (sub · (c.outsAt p (takesAt p (callTo p g.sort) (i + 1)))) = true) ∧
    gives p c x (match g with | .typed tid => typedCallVals p c tid | _ => c.comes p) d = true := by
  cases g <;> exact handedWith_parts h

/-- Where one of the things that are called is no function of the program's, that is what has been accepted. -/
theorem outsideOk_handed {x : Ctx} {S : List AVal} {a g : AVal} {args : Args} {d : Option PlaceId}
    (h : outsideOk p c x S a args d = true) (hg : g ∈ S) (hl : callsLibrary p g.sort = true) :
    g ≠ .shared ∧ handedFor p c x g a args d = true := by
  have := List.all_eq_true.mp h g hg
  simp only [hl, Bool.not_true, Bool.false_or, Bool.and_eq_true, bne_iff_ne] at this
  exact this


theorem mayEq_prims {x y : Prim} {t : Bool} (h : (Value.prim x).mayEq (.prim y) t = true) :
    (if x.kind = y.kind then true else !t) = true := by
  simp only [Value.mayEq] at h
  split at h
  · rename_i ho
    simp only [Bool.and_eq_true, decide_eq_true_eq] at ho
    simp [ho.1, ho.2]
  · by_cases hk : x.kind = y.kind
    · simp [hk]
    · have hn : x ≠ y := fun e => hk (by rw [e])
      simp [hn] at h
      simp [h]

/-- What a certificate can call a primitive. -/
theorem prim_names {a : AVal} {q : Prim} (h : Names c a (.prim q)) : a = .prim q.kind ∨ a = .const q ∨
    ∃ ts, a = .like ts ∧ q.kind = .num ∧ ∀ t ∈ ts, q.says t.1 = t.2 := by
  obtain ⟨⟨h, _⟩ | ⟨r, hv, ha⟩ | ⟨r, ts, hv, ha, hm, hn⟩, _⟩ := h
  · exact Or.inl (by simpa [Cert.name] using h)
  · cases hv; exact Or.inr (Or.inl ha)
  · cases hv; exact Or.inr (Or.inr ⟨ts, ha, made_kind hm, hn⟩)

/-- What the number answers the certificate takes for possible of its text. -/
theorem const_answers {q : Prim} {t : Numeric} {b : Bool} (h : q.says t = b) : (AVal.const q).mayNumber t b = true := by
  simp only [AVal.mayNumber]
  cases ha : q.answer t with
  | none => simp
  | some c => rw [answer_says ha] at h; simp [h]

/-- Two primitives that are no symbols are equal as their texts are. -/
theorem mayEq_same {x y : Prim} (h : (Value.prim x).mayEq (.prim y) true = true) (hk : x.kind ≠ .sym) : x = y := by
  simp only [Value.mayEq] at h
  split at h
  · rename_i ho
    simp only [Bool.and_eq_true, decide_eq_true_eq] at ho
    exact absurd ho.1 hk
  · simp only [beq_true, Bool.and_eq_true, decide_eq_true_eq] at h; exact h.1

theorem mayEq_names {a b : AVal} {v w : Value} {t : Bool} (ha : Names c a v) (hb : Names c b w)
    (h : v.mayEq w t = true) : a.mayEq b t = true := by
  by_cases hv : ∃ x, v = .prim x
  · obtain ⟨x, rfl⟩ := hv
    by_cases hw : ∃ y, w = .prim y
    · obtain ⟨y, rfl⟩ := hw
      have hk := mayEq_prims h
      rcases prim_names ha with rfl | rfl | ⟨ts, rfl, hx, hm⟩ <;>
        rcases prim_names hb with rfl | rfl | ⟨us, rfl, hy, hn⟩
      · simpa [AVal.mayEq] using hk
      · simp only [AVal.mayEq]
        by_cases he : x.kind = y.kind
        · simp [he]
        · exact by simp [he] at hk; simp [hk]
      · simpa [AVal.mayEq, hy] using hk
      · simpa [AVal.mayEq] using hk
      · simpa [AVal.mayEq, Value.mayEq] using h
      · cases t
        · simp [AVal.mayEq]
        · have hxn : x.kind = .num := by
            by_cases he : x.kind = y.kind
            · rw [he, hy]
            · simp [he] at hk
          have := mayEq_same h (by rw [hxn]; decide)
          subst this
          simp only [AVal.mayEq, hxn, Bool.not_true, Bool.false_or, decide_true, Bool.true_and, List.all_eq_true]
          exact fun u hu => const_answers (hn u hu)
      · by_cases he : y.kind = .num
        · simp [AVal.mayEq, he]
        · have : t = false := by
            rw [hx] at hk
            by_cases hy : PKind.num = y.kind
            · exact absurd hy.symm he
            · simpa [hy] using hk
          simp [AVal.mayEq, he, this]
      · cases t
        · simp [AVal.mayEq]
        · have := mayEq_same h (by rw [hx]; decide)
          subst this
          simp only [AVal.mayEq, hx, Bool.not_true, Bool.false_or, decide_true, Bool.true_and, List.all_eq_true]
          exact fun u hu => const_answers (hm u hu)
      · rfl
    · have hb := hb.name (fun q e => hw ⟨q, e⟩)
      subst hb
      have ht : t = false := by
        cases w <;> first | exact absurd ⟨_, rfl⟩ hw | (simpa [Value.mayEq] using h)
      subst ht
      rcases prim_names ha with rfl | rfl | ⟨_, rfl, _⟩ <;> cases w <;>
        first | exact absurd ⟨_, rfl⟩ hw | rfl
  · have ha := ha.name (fun q e => hv ⟨q, e⟩)
    subst ha
    by_cases hw : ∃ y, w = .prim y
    · obtain ⟨y, rfl⟩ := hw
      have ht : t = false := by
        cases v <;> first | exact absurd ⟨_, rfl⟩ hv | (simpa [Value.mayEq] using h)
      subst ht
      rcases prim_names hb with rfl | rfl | ⟨_, rfl, _⟩ <;> cases v <;>
        first | exact absurd ⟨_, rfl⟩ hv | rfl
    · have hb := hb.name (fun q e => hw ⟨q, e⟩)
      subst hb
      cases v <;> cases w <;> first
        | exact absurd ⟨_, rfl⟩ hv
        | exact absurd ⟨_, rfl⟩ hw
        | (simp_all [Cert.name, AVal.mayEq, Value.mayEq]; done)

theorem maySame_names {a b : AVal} {v w : Value} {t : Bool} (ha : Names c a v) (hb : Names c b w)
    (h : v.mayEq w t = true) (hs : t = true → v.sort.toldApart w.sort = true → v = w) : a.maySame b t = true := by
  simp only [AVal.maySame, mayEq_names ha hb h, Bool.true_and]
  cases t with
  | false => rfl
  | true =>
    by_cases hv : v.sort.toldApart w.sort = true
    · have he := hs rfl hv
      subst he
      have np : ∀ q, v ≠ .prim q := fun q e => by subst e; simp [Value.sort, VSort.toldApart, VSort.isMade, VSort.isLiteral] at hv
      simp [ha.name np, hb.name np]
    · simp [ha.sort, hb.sort, hv]

theorem mayTruthy_names {a : AVal} {v : Value} {t : Bool} (ha : Names c a v) (h : v.mayTruthy t = true) :
    a.mayTruthy t = true := by
  obtain ⟨⟨ha, _⟩ | ⟨q, hv, ha⟩ | ⟨q, ts, hv, ha, _, _⟩, _⟩ := ha
  · subst ha
    cases v with
    | prim q =>
      cases hk : q.kind <;> simp only [Cert.name, hk, AVal.mayTruthy]
      simp only [Value.mayTruthy, Prim.truthy, hk] at h
      simpa using h
    | outside _ => rfl
    | _ => simpa [Cert.name, AVal.mayTruthy, Value.mayTruthy] using h
  · subst hv ha
    simpa [AVal.mayTruthy, Value.mayTruthy] using h
  · subst hv ha
    rfl

/-- A truth value that is truthy is `true`, one that is not is `false`, and a text that is not is empty. -/
theorem settled_names {a : AVal} {v : Value} {t : Bool} (ha : Names c a v) (h : v.mayTruthy t = true) :
    Names c (a.settled t) v := by
  have prims : ∀ {k : PKind} {u : Bool} {s : String}, a = .prim k → t = u →
      (∀ q : Prim, q.made k = true → q.truthy = u → q.text = s) → Names c (.const ⟨k, s⟩) v := by
    intro k u s hk hu hs
    subst hk hu
    obtain ⟨⟨hv, hf⟩ | ⟨_, _, hv⟩ | ⟨_, _, _, hv, _⟩, _⟩ := ha
    · cases v with
      | prim q =>
        obtain ⟨qk, qt⟩ := q
        simp only [Cert.name, AVal.prim.injEq] at hv
        subst hv
        have := hs ⟨k, qt⟩ (by simpa [Value.fine] using hf) (by simpa [Value.mayTruthy] using h)
        simp only at this
        subst this
        exact ⟨Or.inr (Or.inl ⟨_, rfl, rfl⟩), trivial⟩
      | _ => simp [Cert.name] at hv
    · cases hv
    · cases hv
  unfold AVal.settled
  split
  · exact prims rfl rfl fun q hm hq => by
      have hk := made_kind hm
      simpa [Prim.truthy, hk] using hq
  · exact prims rfl rfl fun q hm hq => by
      have hk := made_kind hm
      simp only [Prim.truthy, hk, beq_eq_false_iff_ne, ne_eq] at hq
      simp only [Prim.made, maySpell, Bool.and_eq_true, Bool.or_eq_true, decide_eq_true_eq] at hm
      exact hm.2.resolve_left hq
  · exact prims rfl rfl fun q hm hq => by
      have hk := made_kind hm
      simpa [Prim.truthy, hk] using hq
  · exact ha

theorem mayNumber_names {a : AVal} {v : Value} {n : Numeric} {t : Bool} (ha : Names c a v) (h : v.mayNumber n t = true) :
    a.mayNumber n t = true := by
  obtain ⟨⟨ha, _⟩ | ⟨q, hv, ha⟩ | ⟨q, ts, hv, ha, hm, hs⟩, _⟩ := ha
  · subst ha
    cases v <;> first
      | rfl
      | exact h
  · subst hv ha
    simp only [Value.mayNumber] at h
    split at h
    · exact const_answers (by simpa using h)
    · rename_i hk
      have : q.int = none := by simp [Prim.int, hk]
      simp [AVal.mayNumber, Prim.answer, this]
  · subst hv ha
    simp only [Value.mayNumber, made_kind hm, ite_true, beq_iff_eq] at h
    simp only [AVal.mayNumber, List.all_eq_true]
    exact fun u hu => agree_says (hs u hu) h

/-- The number with one answer more. -/
theorem asked_names {a : AVal} {v : Value} {n : Numeric} {t : Bool} (ha : Names c a v) (h : v.mayNumber n t = true) :
    Names c (a.asked (n, t)) v := by
  unfold AVal.asked
  split
  · obtain ⟨⟨hv, hf⟩ | ⟨_, _, hv⟩ | ⟨_, _, _, hv, _⟩, _⟩ := ha
    · cases v with
      | prim q =>
        simp only [Cert.name, AVal.prim.injEq] at hv
        simp only [Value.mayNumber, ← hv, ite_true, beq_iff_eq] at h
        exact ⟨Or.inr (Or.inr ⟨q, _, rfl, rfl, by simpa [Value.fine, ← hv] using hf, by simpa using h⟩), trivial⟩
      | _ => simp [Cert.name] at hv
    · cases hv
    · cases hv
  · obtain ⟨⟨hv, _⟩ | ⟨_, _, hv⟩ | ⟨q, _, hq, hv, hm, hs⟩, _⟩ := ha
    · cases v <;> simp [Cert.name] at hv
    · cases hv
    · cases hv
      subst hq
      simp only [Value.mayNumber, made_kind hm, ite_true, beq_iff_eq] at h
      exact ⟨Or.inr (Or.inr ⟨q, _, rfl, rfl, hm, add_says h hs⟩), trivial⟩
  · exact ha

/-- The number with these 32 bits is a whole one, and has them. -/
theorem ofWord_int {w : Nat} (h : w < 4294967296) :
    ∃ i, (Prim.ofWord w).int = some i ∧ isInt32 i = true ∧ bits32 i = w := by
  refine ⟨if w < 2147483648 then (w : Int) else (w : Int) - 4294967296, ?_, ?_, ?_⟩
  · simp only [Prim.int, Prim.ofWord, ite_true, Int.toInt?_repr, Option.filter_some]
    rw [ite_eq_left]
    simp only [decide_eq_true_eq]
    split <;> omega
  · simp only [isInt32, Bool.and_eq_true, decide_eq_true_eq]
    split <;> omega
  · simp only [bits32]
    split <;> omega

theorem ofWord_says {w : Nat} (h : w < 4294967296) : (Prim.ofWord w).word = w ∧ (Prim.ofWord w).says .whole = true := by
  obtain ⟨i, hi, h32, hw⟩ := ofWord_int h
  exact ⟨by simp [Prim.word, hi, hw], by simp [Prim.says, hi, h32]⟩

/-- What is known of the bits of a value's name is so of whatever an operator makes of the value. -/
theorem word_names {a : AVal} {v : Value} {w : Nat} (ha : Names c a v) (h : v.hasWord w) : w &&& a.word.1 = a.word.2 := by
  obtain ⟨⟨hv, _⟩ | ⟨q, hv, hc⟩ | ⟨q, ts, hv, hc, hm, hs⟩, _⟩ := ha
  · subst hv
    cases v with
    | undef | null => simp only [Value.hasWord] at h; subst h; simp [Cert.name, AVal.word]
    | _ => simp [Cert.name, AVal.word]
  · subst hv hc
    simp only [AVal.word]
    cases hq : q.int with
    | none => simp
    | some m =>
      have hk : q.kind = .num := by
        by_cases hk : q.kind = .num
        · exact hk
        · simp [Prim.int, hk] at hq
      rw [h hk]
      simp only [Prim.word, hq, Option.map_some, Option.getD_some, bits32]
      have : (4294967295 : Nat) = 2 ^ 32 - 1 := by decide
      rw [this, Nat.and_two_pow_sub_one_eq_mod]
      omega
  · subst hv hc
    rw [h (made_kind hm)]
    exact bitsIn_says hs

/-- A whole number that is made of its bits again answers as it did. -/
theorem ofWord_same {q : Prim} (h : q.says .whole = true) (t : Numeric) : (Prim.ofWord q.word).says t = q.says t := by
  cases hq : q.int with
  | none => simp [Prim.says, hq] at h
  | some k =>
    simp only [Prim.says, hq, Option.map_some, Option.getD_some] at h
    have hw : q.word = bits32 k := by simp [Prim.word, hq]
    obtain ⟨i, hi, h32, hb⟩ := ofWord_int (w := bits32 k) (by simp only [bits32]; omega)
    have : i = k := by
      simp only [isInt32, Bool.and_eq_true, decide_eq_true_eq] at h h32
      simp only [bits32] at hb
      omega
    subst this
    rw [hw]
    cases t <;> simp [Prim.says, Prim.word, hi, hq]

theorem keeps_of {op : Bitwise} {m n : Nat} (hm : m < 4294967296) (hlt : op.of m n < 4294967296)
    (h : n &&& 4294967295 = op.nothing) : op.of m n = m := by
  have e : (4294967295 : Nat) = 2 ^ 32 - 1 := by decide
  have hm' : m &&& 4294967295 = m := by rw [e, Nat.and_two_pow_sub_one_eq_mod, Nat.mod_eq_of_lt (by omega)]
  have hl : op.of m n &&& 4294967295 = op.of m n := by rw [e, Nat.and_two_pow_sub_one_eq_mod, Nat.mod_eq_of_lt (by omega)]
  rw [← hl]
  cases op with
  | or => simp only [Bitwise.of, Bitwise.nothing] at h ⊢; rw [Nat.and_or_distrib_right, h, hm', Nat.or_zero]
  | xor => simp only [Bitwise.of, Bitwise.nothing] at h ⊢; rw [Nat.and_xor_distrib_right, h, hm', Nat.xor_zero]
  | and => simp only [Bitwise.of, Bitwise.nothing] at h ⊢; rw [Nat.and_assoc, h, hm']

theorem of_comm (op : Bitwise) (m n : Nat) : op.of m n = op.of n m := by
  cases op with
  | or => exact Nat.or_comm m n
  | and => exact Nat.and_comm m n
  | xor => exact Nat.xor_comm m n

/-- What is whole has its name still when its bits are made a number again. -/
theorem whole_names {a : AVal} {v : Value} {m : Nat} (ha : Names c a v) (h : a.isWhole = true) (hw : v.hasWord m) :
    m < 4294967296 ∧ ((Prim.ofWord m).made .num = true → Names c a (.prim (.ofWord m))) := by
  obtain ⟨⟨hv, _⟩ | ⟨q, hv, hc⟩ | ⟨q, ts, hv, hc, hk, hs⟩, _⟩ := ha
  · subst hv
    cases v <;> simp [Cert.name, AVal.isWhole] at h
  · subst hc
    simp [AVal.isWhole] at h
  · subst hv hc
    simp only [AVal.isWhole, List.contains_iff_mem] at h
    have hq := hs _ h
    have := hw (made_kind hk)
    subst this
    refine ⟨?_, fun hm => ⟨Or.inr (Or.inr ⟨_, _, rfl, rfl, hm, fun u hu => (ofWord_same hq u.1).trans (hs u hu)⟩), trivial⟩⟩
    simp only [Prim.says] at hq
    cases hi : q.int with
    | none => simp [hi] at hq
    | some k => simp only [Prim.word, hi, Option.map_some, Option.getD_some, bits32]; omega

theorem bitsOk_in {op : Bitwise} {S T D : List AVal} {v w : Value} {q : Prim} (h : bitsOk op S T D = true) (hv : In c S v)
    (hw : In c T w) (hq : op.Gives v w q) : In c D (.prim q) := by
  simp only [bitsOk, Bool.or_eq_true, Bool.and_eq_true, List.all_eq_true, List.contains_iff_mem, Bool.not_eq_true', beq_iff_eq] at h
  obtain ⟨a, ha, hna⟩ := hv
  obtain ⟨b, hb, hnb⟩ := hw
  obtain ⟨hn, hbig⟩ := h a ha b hb
  rcases hq with ⟨hm, hv, hw, m, n, h1, h2, hlt, hq⟩ | ⟨h1, h2, hq⟩
  · rcases hn with ((hn | hn) | hn) | hn
    · exact ⟨_, hn, names_prim hm⟩
    · exact absurd (hna.sort ▸ hn) hv
    · exact absurd (hnb.sort ▸ hn) hw
    refine In.sub ⟨_, List.mem_singleton_self _, ?_⟩ hn
    have hk := known_of op (word_names hna h1) (word_names hnb h2)
    obtain ⟨hw, h32⟩ := ofWord_says hlt
    subst hq
    simp only [AVal.bitwise]
    split
    · -- (all of its bits are known)
      rename_i hz
      rw [hz] at hk
      have : (4294967295 : Nat) = 2 ^ 32 - 1 := by decide
      rw [this, Nat.and_two_pow_sub_one_eq_mod, Nat.mod_eq_of_lt (by omega)] at hk
      rw [← hk]
      exact ⟨Or.inr (Or.inl ⟨_, rfl, rfl⟩), trivial⟩
    split
    · -- (one of the two, and the other one leaves it as it is)
      rename_i hz
      simp only [Bool.and_eq_true, beq_iff_eq] at hz
      have hn := word_names hnb h2
      rw [hz.2] at hn
      obtain ⟨hl, hs⟩ := whole_names hna hz.1 h1
      rw [keeps_of hl hlt hn] at hm ⊢
      exact hs hm
    split
    · rename_i hz
      simp only [Bool.and_eq_true, beq_iff_eq] at hz
      have hn := word_names hna h1
      rw [hz.2] at hn
      obtain ⟨hl, hs⟩ := whole_names hnb hz.1 h2
      rw [of_comm] at hlt hm ⊢
      rw [keeps_of hl hlt hn] at hm ⊢
      exact hs hm
    · split
      · refine ⟨Or.inr (Or.inr ⟨_, _, rfl, rfl, hm, ?_⟩), trivial⟩
        intro u hu
        rw [List.mem_singleton.mp hu]
        exact h32
      · refine ⟨Or.inr (Or.inr ⟨_, _, rfl, rfl, hm, ?_⟩), trivial⟩
        intro u hu
        rcases List.mem_cons.mp hu with rfl | hu
        · simp only [Prim.says, hw, decide_eq_true_eq]
          exact hk
        · rw [List.mem_singleton.mp hu]
          exact h32
  · rcases hbig with hbig | hbig
    · exact ⟨_, hbig, names_prim hq⟩
    · rw [hna.sort, hnb.sort, h1, h2] at hbig; cases hbig

end

section
variable {p : Program} {c : Cert}

/-- The certificate's way out from a context to the one whose place `q` is leads where the run's does. -/
theorem ctx_at (q : PlaceId) : (a : Act) → Fits c a → c.ctx (p.at q a) = c.at p q (c.ctx a)
  | .main, _ => by
    rw [Cert.at]
    simp [Program.at, Cert.ctx]
  | .call a n f env self, h => by
    obtain ⟨hx, hlt, hf⟩ := h
    have ih := ctx_at q env hf
    have h0 : c.ctx (.call a n f env self) ≠ 0 := Nat.ne_of_gt (Nat.lt_of_le_of_lt (Nat.zero_le _) hlt)
    rw [Cert.at, ite_eq_right h0, hx]
    by_cases hq : p.homeOf q = f
    · simp [Program.at, hq]
    · simp [Program.at, hq, hlt, ih]

theorem ctx_at_lt (h0 : 0 < c.ctxs.size) (q : PlaceId) : (a : Act) → Fits c a → c.ctx (p.at q a) < c.ctxs.size
  | .main, _ => by simpa [Program.at, Cert.ctx] using h0
  | .call a n f env self, h => by
    obtain ⟨hx, _, hf⟩ := h
    by_cases hq : p.homeOf q = f
    · simp only [Program.at, hq, ite_true]
      exact (Array.getElem?_eq_some_iff.mp hx).1
    · simp only [Program.at, hq, ite_false]
      exact ctx_at_lt h0 q env hf

/-- And so does the activation whose place it is. -/
theorem fits_at (q : PlaceId) : (a : Act) → Fits c a → Fits c (p.at q a)
  | .main, h => h
  | .call a n f env self, h => by
    unfold Program.at
    split
    · exact h
    · exact fits_at q env h.2.2

/-- Something that keeps properties under this name: an object under any, an array where that hides nothing, or an external typed object. -/
def Keeps (s : VSort) (k : Key) : Prop := s.bag = true ∨ (s.isArr = true ∧ arrayTakes k = true) ∨ (s = .nums ∧ (k = "buffer" ∨ k = "parent" ∨ k = "\uE001slice" ∨ k = "\uE001of")) ∨ s.isTyped = true

/-- What the certificate says of a fact. -/
def Covered (p : Program) (c : Cert) : Fact → Prop
  | runs a => Fits c a
  | stands a q v => c.ctx a < c.ctxs.size ∧ In c (c.stands (c.ctx a) q) v
  | field o k v => Keeps o.sort k ∧ In c (c.fieldOf (c.name o) k) v
  | hasGetter o k g e => accessorOn p o.sort k = true ∧ Fits c e ∧ AVal.fn g (c.ctx e) ∈ c.getterAt (c.name o) k
  | hasSetter o k g e => accessorOn p o.sort k = true ∧ Fits c e ∧ AVal.fn g (c.ctx e) ∈ c.setterAt (c.name o) k
  | sees o k b g e => o.sort.bag = true ∧ Fits c e ∧ AVal.fn g (c.ctx e) ∈ seenAccessors p c (c.name o) (some k) b
  | getter o k g e => o.sort.bag = true ∧ Fits c e ∧ AVal.fn g (c.ctx e) ∈ gettersAll p c (c.name o) k
  | setter o k g e => o.sort.bag = true ∧ Fits c e ∧ AVal.fn g (c.ctx e) ∈ settersAll p c (c.name o) k
  | relinked o q => o.sort.bag = true ∧ In c (c.linksOf (c.name o)) q
  | finds o q => o.sort.bag = true ∧ In c (found p c (c.name o)) q
  | above o q => o.sort.bag = true ∧ In c (found p c (c.name o)) q
  | Fact.read o k v => ∀ a, Names c a o → ∀ S, readAll p c a k = some S → In c S v
  | thrown v => In c c.thrown v
  | coerced v => v.plain = true ∨ In c c.coerced v
  | evaluated q a => Fits c a ∧ c.ctx a ∈ c.evalsOf q
  | invoke a n o s k args d => Fits c a ∧ ∃ b, Names c b o ∧ ∃ r, Names c r s ∧
      invokeAll p c (c.ctx a) n b r k args d = true
  | Fact.call a n f e v args d => Fits c a ∧ Fits c e ∧ ∃ b, Names c b v ∧
      callOk p c (c.ctx a) n f (c.ctx e) b args d = true
  | handed g a s args d => g.sort ≠ .shared ∧ Fits c a ∧ ∃ b, Names c b s ∧ ∃ g', Names c g' g ∧
      handedFor p c (c.ctx a) g' b args d = true
  | gone v => In c (c.outs p) v
  | given q v => In c (c.outsAt p q) v
  | comes v => In c (c.comes p) v
  | deleted o k => o.sort.told = true ∧
      ((c.deletedOf (c.name o)).contains k = true ∨ (c.deletedOf (c.name o)).contains none = true)
  | shrunk o => o.sort.isArr = true ∧
      (c.isShrunk (c.name o) = true ∨ (c.deletedOf (c.name o)).contains none = true)
  | unknown => False

theorem contains_in {S : List AVal} {a : AVal} {v : Value} (h : S.contains a = true) (hn : Names c a v) : In c S v :=
  ⟨a, List.contains_iff_mem.mp h, hn⟩

/-- A function's value that the certificate's name is a name of. -/
theorem names_fn {b : AVal} {g : FnId} {e : Act} (h : Names c b (.fn g e)) : b = .fn g (c.ctx e) ∧ Fits c e := by
  refine ⟨?_, h.2⟩
  rw [h.name (by simp)]
  simp [Cert.name]

theorem names_made {g : FnId} {e : Act} (h : Fits c e) : Names c (.fn g (c.ctx e)) (.fn g e) :=
  ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, h⟩

theorem names_out {b : AVal} {i : Nat} (h : Names c b (.outside i)) : b = .outside := by
  rw [h.name (by simp)]
  simp [Cert.name]

theorem names_library {b : AVal} {i : Nat} (h : Names c b (.shared i)) : b = .shared := by
  rw [h.name (by simp)]
  simp [Cert.name]

theorem names_class {b : AVal} {q : ClassId} {i : Nat} (h : Names c b (.cls q i)) : b = .cls q := by
  rw [h.name (by simp)]
  simp [Cert.name]

/-- The function's value among those that a class has made. -/
theorem made_mem {r : ClassId} {g : FnId} {x : Ctx} (hx : x ∈ c.evalsOf r) : AVal.fn g x ∈ madeBy c (some (r, g)) := by
  simp only [madeBy, List.mem_map]
  exact ⟨x, hx, rfl⟩

theorem method_member {q r : ClassId} {k : Key} {g : FnId} (h : p.method q k = some (r, g)) :
    p.member q k = some (r, .method g) := by
  unfold Program.method at h
  split at h
  · rename_i hm; cases h; exact hm
  · cases h

theorem method_mem {q r : ClassId} {s : Nat} {k : Key} {g : FnId} {x : Ctx} (h : p.method q k = some (r, g))
    (hx : x ∈ c.evalsOf r) : AVal.fn g x ∈ methodVals p c (.inst q s) k := by
  simp only [methodVals, h]
  exact made_mem hx

theorem method_mem_proto {q r : ClassId} {k : Key} {g : FnId} {x : Ctx} (h : p.method q k = some (r, g))
    (hx : x ∈ c.evalsOf r) : AVal.fn g x ∈ methodVals p c (.proto q) k := by
  simp only [methodVals, h]
  exact made_mem hx

theorem names_proto {k : ClassId} {i : Nat} : Names c (.proto k) (.proto k i) := ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩

/-- A class that the program has is the first of its chain. -/
theorem chain_self {q : ClassId} {cls : Class} (h : p.classes[q]? = some cls) : q ∈ p.chain q := by
  have hq : q < p.classes.size := by
    rcases Nat.lt_or_ge q p.classes.size with hlt | hge
    · exact hlt
    · rw [Array.getElem?_eq_none hge] at h; cases h
  have hpos : 1 ≤ p.classes.size := Nat.succ_le_of_lt (Nat.lt_of_le_of_lt (Nat.zero_le q) hq)
  obtain ⟨n, hn⟩ : ∃ n, p.classes.size = n + 1 := ⟨p.classes.size - 1, (Nat.sub_add_cancel hpos).symm⟩
  simp [Program.chain, hn, Program.chainFrom]

/-- What an instance finds under a name is a member of a class of its chain under that name. -/
theorem member_names {q r : ClassId} {k : Key} {m : Member} (h : p.member q k = some (r, m)) : k ∈ memberNames p q := by
  unfold Program.member at h
  obtain ⟨r', hr', hf⟩ := List.exists_of_findSome?_eq_some h
  split at hf
  · rename_i cls hcls
    obtain ⟨m', hm', _⟩ := Option.map_eq_some_iff.mp hf
    have hk : k ∈ cls.members.map (·.1) := by
      obtain ⟨l1, l2, hl, _⟩ := List.lookup_eq_some_iff.mp hm'
      simp [hl]
    simp only [memberNames, List.mem_flatMap]
    refine ⟨r', ?_, by rw [hcls]; exact hk⟩
    split at hr'
    · simp only [List.mem_singleton] at hr'; subst hr'; exact chain_self hcls
    · exact hr'
  · cases hf

theorem method_some {q r : ClassId} {k : Key} {g : FnId} (h : p.method q k = some (r, g)) :
    p.member q k = some (r, .method g) := by
  unfold Program.method at h
  split at h
  · rename_i r' f hm; cases h; exact hm
  · cases h

theorem getter_some {q r : ClassId} {k : Key} {g : FnId} (h : p.getter q k = some (r, g)) :
    ∃ m, p.member q k = some (r, m) := by
  unfold Program.getter at h
  split at h
  · rename_i r' g' s hm; cases h; exact ⟨_, hm⟩
  · cases h

theorem setter_some {q r : ClassId} {k : Key} {g : FnId} (h : p.setter q k = some (r, g)) :
    ∃ m, p.member q k = some (r, m) := by
  unfold Program.setter at h
  split at h
  · rename_i r' s g' hm; cases h; exact ⟨_, hm⟩
  · cases h

/-- What a prototype has itself of its class's accessors. -/
theorem proto_accessor {q r : ClassId} {k : Option Key} {k' : Key} {g : FnId} {x : Ctx} {get : Bool}
    (hk : k.all (· == k') = true) (hg : (if get then p.getter q k' else p.setter q k') = some (r, g))
    (hx : x ∈ c.evalsOf r) : AVal.fn g x ∈ protoAccessors p c (.proto q) k get := by
  simp only [protoAccessors, List.mem_flatMap]
  refine ⟨k', ?_, by rw [hg]; exact made_mem hx⟩
  cases k with
  | some j => simp only [Option.all_some, beq_iff_eq] at hk; subst hk; simp
  | none =>
    simp only [Option.map_none, Option.getD_none]
    cases get with
    | true => obtain ⟨_, hm⟩ := getter_some (by simpa using hg); exact member_names hm
    | false => obtain ⟨_, hm⟩ := setter_some (by simpa using hg); exact member_names hm

theorem out_in {S : List AVal} {w : Value} (hS : AVal.outside ∈ S) (hw : w.sort = .outside) : In c S w := by
  cases w <;> simp only [Value.sort, reduceCtorEq] at hw
  exact ⟨.outside, hS, names_outside⟩

/-- What `Object.getPrototypeOf` gives is among what the certificate says it does. -/
theorem proto_in {b : AVal} {v w : Value} (hn : Names c b v) (hg : p.protoGives v w) : In c (protosOf p b) w := by
  cases v with
  | undef | null => exact hg.elim
  | prim q =>
    have hw : w.sort = .shared := hg
    rcases prim_names hn with hb | hb | ⟨ts, hb, _⟩ <;> subst hb <;> exact in_shared (by simp [protosOf]) hw
  | inst k i a n j =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    obtain ⟨_, hw⟩ : ∃ i, w = .proto k i := hg
    subst hw
    exact ⟨.proto k, by simp [protosOf], names_proto⟩
  | proto k i =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    simp only [Program.protoGives] at hg
    rcases hg with ⟨q, j, hq, hw⟩ | ⟨hq, hw⟩
    · subst hw; exact ⟨.proto q, by simp [protosOf, hq], names_proto⟩
    · exact in_shared (by simp [protosOf, hq]) hw
  | cls k i =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    simp only [Program.protoGives] at hg
    rcases hg with ⟨q, j, hq, hw⟩ | ⟨hq, hw⟩
    · subst hw; exact ⟨.cls q, by simp [protosOf, hq], names_cls⟩
    · exact in_shared (by simp [protosOf, hq]) hw
  | obj sh a n j =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    simp only [Program.protoGives] at hg
    rcases hg with hw | hw
    · exact in_shared (by simp [protosOf]) hw
    · subst hw; exact ⟨.null, by simp [protosOf], names_null⟩
  | outside i =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    simp only [protosOf]
    exact in_sharedVals hg
  | typed tid i =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    simp only [protosOf]
    exact in_sharedVals hg
  | shared i =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    simp only [protosOf]
    exact in_sharedVals hg
  | fn f e =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    exact in_shared (by simp [protosOf]) hg
  | arr _ a n j =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    exact in_shared (by simp [protosOf]) hg
  | nums _ _ _ =>
    have hb := hn.name (by simp); simp only [Cert.name] at hb; subst hb
    exact in_shared (by simp [protosOf]) hg

/-- What the object has itself is among what it has. -/
theorem held_own {a : AVal} {k : Key} {v : Value} (h : In c (c.fieldOf a k) v) : In c (heldOf p c a k) v := by
  unfold heldOf
  split
  · obtain ⟨b, hb, hn⟩ := h
    exact ⟨b, List.mem_flatMap.mpr ⟨_, List.mem_cons_self, hb⟩, hn⟩
  · exact h

theorem class_up {q r : ClassId} (hr : r ∈ p.chain q) : AVal.cls r ∈ classesUp p q :=
  List.mem_cons_of_mem _ (List.mem_map_of_mem hr)

theorem held_above {q r : ClassId} {k : Key} {v : Value} (hr : r ∈ p.chain q) (h : In c (c.fieldOf (.cls r) k) v) :
    In c (heldOf p c (.cls q) k) v := by
  obtain ⟨b, hb, hn⟩ := h
  exact ⟨b, List.mem_flatMap.mpr ⟨_, class_up hr, hb⟩, hn⟩

/-- The prototypes above an instance or a prototype are those of its class's chain. -/
theorem proto_above {o : Value} {q r : ClassId} (ho : o.chainOf = some q) (hr : r ∈ p.chain q) :
    AVal.proto r ∈ protosAbove p (c.name o) := by
  cases o <;> simp only [Value.chainOf, Option.some.injEq, reduceCtorEq] at ho <;> subst ho <;>
    simp only [Cert.name, protosAbove] <;> exact List.mem_map_of_mem hr

theorem held_inherited {o : Value} {q r : ClassId} {k : Key} {v : Value} (ho : o.chainOf = some q) (hr : r ∈ p.chain q)
    (h : In c (c.fieldOf (.proto r) k) v) : In c (inherited p c (c.name o) k) v := by
  obtain ⟨b, hb, hn⟩ := h
  exact ⟨b, List.mem_flatMap.mpr ⟨_, proto_above ho hr, hb⟩, hn⟩

/-! ## What a thing finds in what the program has made its prototype -/

theorem in_table {m : Std.HashMap AVal (List AVal)} {a b : AVal} (h : b ∈ m.getD a []) : (a, m.getD a []) ∈ m.toList := by
  rw [Std.HashMap.getD_eq_getD_getElem?] at h ⊢
  cases hL : m[a]? with
  | none => simp [hL] at h
  | some L => exact Std.HashMap.mem_toList_iff_getElem?_eq_some.mpr hL

theorem found_iff {a b : AVal} : b ∈ found p c a ↔ ∃ d ∈ a :: protosAbove p a, b ∈ c.findsOf d := by
  unfold found
  split
  · rename_i h
    refine ⟨fun h => (by cases h), fun ⟨d, _, hb⟩ => ?_⟩
    have := in_table hb
    rw [← Std.HashMap.isEmpty_toList, List.isEmpty_iff] at h
    rw [h] at this
    cases this
  · exact List.mem_flatMap

/-- What the program has made its prototype it finds. -/
theorem link_found (hl : linksOk p c = true) {a b : AVal} (h : b ∈ c.linksOf a) : b ∈ c.findsOf a := by
  simp only [linksOk, List.all_eq_true, Bool.and_eq_true] at hl
  exact allIn_mem (hl.1 _ (in_table h)) b h

/-- Whoever finds something is an object of properties, and so is that, or null; and what that finds is found as well. -/
theorem found_ok (hl : linksOk p c = true) {a b : AVal} (h : b ∈ found p c a) :
    a.sort.bag = true ∧ (b.sort.bag = true ∨ b = .null) ∧ ∀ d ∈ found p c b, d ∈ found p c a := by
  obtain ⟨d, hd, hb⟩ := found_iff.mp h
  simp only [linksOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq] at hl
  obtain ⟨hs, hl⟩ := hl.2 _ (in_table hb)
  refine ⟨?_, (hl b hb).1, fun e he => found_iff.mpr ⟨d, hd, allIn_mem (hl b hb).2 e he⟩⟩
  rcases List.mem_cons.mp hd with hd | hd
  · subst hd; exact hs
  · cases a <;> first | rfl | cases hd

theorem all_found (hl : linksOk p c = true) {a b d : AVal} (h : b ∈ found p c a) (hd : d ∈ b :: found p c b) :
    d ∈ a :: found p c a := by
  rcases List.mem_cons.mp hd with hd | hd
  · subst hd; exact List.mem_cons_of_mem _ h
  · exact List.mem_cons_of_mem _ ((found_ok hl h).2.2 d hd)

theorem bag_ne_prim {v : Value} (h : v.sort.bag = true) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Value.sort, VSort.bag] at h

theorem told_ne_prim {v : Value} (h : v.sort.told = true) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Value.sort, VSort.told, VSort.bag, VSort.isArr, VSort.isTyped] at h

theorem bag_told {s : VSort} (h : s.bag = true) : s.told = true := by simp [VSort.told, h]

theorem arr_told {s : VSort} (h : s.isArr = true) : s.told = true := by simp [VSort.told, h]

theorem bag_not_outside {s : VSort} (h : s.bag = true) : s.isOutside = false := by
  cases s <;> cases h <;> rfl

theorem definesOn_not_outside {s : VSort} {k : Key} (h : definesOn p s k = true) : s.isOutside = false := by
  cases s <;> simp [definesOn, VSort.isOutside] at h ⊢

theorem typed_isOutside {s : VSort} (h : s.isTyped = true) : s.isOutside = true := by
  cases s <;> cases h <;> rfl

theorem not_outside_not_typed {s : VSort} (h : s.isOutside = false) : s.isTyped = false := by
  cases s <;> cases h <;> rfl

theorem definesOn_not_typed {s : VSort} {k : Key} (h : definesOn p s k = true) : s.isTyped = false :=
  not_outside_not_typed (definesOn_not_outside h)

theorem finds_name {a : AVal} {o q : Value} (hn : Names c a o) (h : Covered p c (finds o q)) : In c (found p c a) q := by
  rw [hn.name (bag_ne_prim h.1)]
  exact h.2

/-- What reading the thing gives by itself it still gives. -/
theorem read_lift {a : AVal} {v : Value} {k : Key} (h : ∀ S, readSet p c a k = some S → In c S v) :
    ∀ S, readAll p c a k = some S → In c S v := by
  intro S hS
  unfold readAll at hS
  split at hS
  · exact h S hS
  · split at hS
    · rename_i hall
      obtain ⟨T, hT⟩ := Option.isSome_iff_exists.mp (List.all_eq_true.mp hall a List.mem_cons_self)
      cases hS
      obtain ⟨b, hb, hn⟩ := h T hT
      exact ⟨b, List.mem_append_right _ (List.mem_flatMap.mpr ⟨a, List.mem_cons_self, by simp [hT, hb]⟩), hn⟩
    · cases hS

theorem mem_absent {b : AVal} {k : Key} (h : b ∈ absent k) : b = .undef := by
  unfold absent at h
  split at h
  · cases h
  · exact List.mem_singleton.mp h

/-- Where a read may give one of the library's own things, the kernel says so. -/
theorem shared_read {a : AVal} {k : Key} {S : List AVal} (hs : sharedAt p a.sort k = true) (hS : readSet p c a k = some S) :
    AVal.shared ∈ S := by
  have ho : AVal.shared ∈ sharedOf p a k := by simp [sharedOf, hs]
  unfold sharedAt at hs
  split at hs
  · rename_i hr; simp only [readSet, hr, Option.some.injEq] at hS; subst hS; simp [ho]
  · rename_i hr; simp only [readSet, hr, Option.some.injEq] at hS; subst hS; simp [ho]
  · rename_i hr; simp only [readSet, hr, Option.some.injEq] at hS; subst hS; simp [ho]
  · rename_i hr
    simp only [readSet, hr] at hS
    cases a <;> simp only [Option.some.injEq, reduceCtorEq] at hS
    subst hS; simp [ho]
  · cases hs

/-- And what reading that gives which it finds. -/
theorem read_found (hl : linksOk p c = true) {a b : AVal} {v : Value} {k : Key} (hb : b ∈ found p c a)
    (hk : mayInherit p c a k = true) (h : ∀ S, readAll p c b k = some S → In c S v) :
    ∀ S, readAll p c a k = some S → In c S v := by
  intro S hS
  unfold readAll at hS
  split at hS
  · rename_i hn
    simp only [hk, Bool.not_true, Bool.or_false, List.isEmpty_iff] at hn
    rw [hn] at hb
    cases hb
  · split at hS
    · rename_i hall
      cases hS
      have hall := List.all_eq_true.mp hall
      have hin : ∀ T, readAll p c b k = some T → ∀ x ∈ T,
          x ∈ absent k ++ (a :: found p c a).flatMap fun b => (readSet p c b k).getD [] := by
        intro T hT x hx
        unfold readAll at hT
        split at hT
        · exact List.mem_append_right _ (List.mem_flatMap.mpr ⟨b, List.mem_cons_of_mem _ hb, by simp [hT, hx]⟩)
        · split at hT
          · cases hT
            rcases List.mem_append.mp hx with hx | hx
            · exact List.mem_append_left _ hx
            · obtain ⟨d, hd, hx⟩ := List.mem_flatMap.mp hx
              exact List.mem_append_right _ (List.mem_flatMap.mpr ⟨d, all_found hl hb hd, hx⟩)
          · cases hT
      have hsome : ∃ T, readAll p c b k = some T := by
        unfold readAll
        split
        · exact Option.isSome_iff_exists.mp (hall b (List.mem_cons_of_mem _ hb))
        · rw [ite_eq_left (List.all_eq_true.mpr fun d hd => hall d (all_found hl hb hd))]
          exact ⟨_, rfl⟩
      obtain ⟨T, hT⟩ := hsome
      obtain ⟨x, hx, hn⟩ := h T hT
      exact ⟨x, hin T hT x hx, hn⟩
    · cases hS

theorem read_lost {a b : AVal} {k : Key} (hs : isSharp k = false) (hb : b ∈ found p c a) (hk : mayInherit p c a k = true) :
    ∀ S, readAll p c a k = some S → In c S .undef := by
  intro S hS
  unfold readAll at hS
  split at hS
  · rename_i hn
    simp only [hk, Bool.not_true, Bool.or_false, List.isEmpty_iff] at hn
    rw [hn] at hb
    cases hb
  · split at hS
    · cases hS; exact ⟨.undef, by simp [absent, hs], names_undef⟩
    · cases hS

theorem deleted_isDeleted {o : Value} {d : Option Key} {k : Key} (hd : Covered p c (deleted o d))
    (hk : d = some k ∨ d = none) : c.isDeleted (c.name o) k = true := by
  simp only [Cert.isDeleted, Bool.or_eq_true]
  rcases hd.2 with h | h
  · rcases hk with rfl | rfl
    · exact Or.inr h
    · exact Or.inl h
  · exact Or.inl h

theorem readAll_unknown {a : AVal} {k : Key} (h : readOf p a.sort k = .unknown) : readAll p c a k = none := by
  have hs : readSet p c a k = none := by simp [readSet, h]
  unfold readAll
  split
  · exact hs
  · simp [hs]

/-- What is no object of properties finds nothing. -/
theorem readAll_plain (hl : linksOk p c = true) {a : AVal} {k : Key} (h : a.sort.bag = false) :
    readAll p c a k = readSet p c a k := by
  have : found p c a = [] := by
    cases hf : found p c a with
    | nil => rfl
    | cons b l =>
      have := (found_ok (a := a) (b := b) hl (by rw [hf]; exact List.mem_cons_self)).1
      rw [h] at this
      cases this
  simp [readAll, this]

theorem getters_own {a f : AVal} {k : Key} (h : f ∈ gettersOf p c a k) : f ∈ gettersAll p c a k :=
  List.mem_flatMap.mpr ⟨a, List.mem_cons_self, h⟩
theorem setters_own {a f : AVal} {k : Key} (h : f ∈ settersOf p c a k) : f ∈ settersAll p c a k :=
  List.mem_flatMap.mpr ⟨a, List.mem_cons_self, h⟩
theorem getters_found (hl : linksOk p c = true) {a b f : AVal} {k : Key} (hb : b ∈ found p c a)
    (h : f ∈ gettersAll p c b k) : f ∈ gettersAll p c a k := by
  obtain ⟨d, hd, hf⟩ := List.mem_flatMap.mp h
  exact List.mem_flatMap.mpr ⟨d, all_found hl hb hd, hf⟩
theorem setters_found (hl : linksOk p c = true) {a b f : AVal} {k : Key} (hb : b ∈ found p c a)
    (h : f ∈ settersAll p c b k) : f ∈ settersAll p c a k := by
  obtain ⟨d, hd, hf⟩ := List.mem_flatMap.mp h
  exact List.mem_flatMap.mpr ⟨d, all_found hl hb hd, hf⟩

theorem lossOf_bag {s : VSort} {k : Option Key} {q : Option ClassId} (h : lossOf p s k = .above q) : s.bag = true := by
  unfold lossOf at h
  split at h <;> first | rfl | cases h | (split at h <;> cases h)
theorem relinkOf_bag {s t : VSort} (h : relinkOf p s t = .links) : s.bag = true := by
  unfold relinkOf at h
  split at h <;> first | rfl | (simp at h; done) | (split at h <;> simp at h; done)

theorem chainOf_bag {o : Value} {q : ClassId} (h : o.chainOf = some q) : o.sort.bag = true := by
  cases o <;> first | rfl | (simp [Value.chainOf] at h; done)

/-- What has an accessor itself is an object of properties. -/
theorem accessorOn_bag {s : VSort} {k : Key} (h : accessorOn p s k = true) : s.bag = true := by
  cases s <;> simp only [accessorOn, Bool.false_eq_true] at h <;> rfl

theorem getter_own {o : Value} {k : Key} {f : AVal} (ha : accessorOn p o.sort k = true) (h : f ∈ c.getterAt (c.name o) k) :
    f ∈ gettersOf p c (c.name o) k := by
  cases o <;> simp only [Value.sort, accessorOn, Bool.false_eq_true] at ha <;> simp only [Cert.name, gettersOf] at h ⊢ <;>
    first
    | exact List.mem_flatMap.mpr ⟨_, List.mem_cons_self, h⟩
    | exact List.mem_append_left _ (List.mem_append_right _ h)
    | exact h

theorem setter_own {o : Value} {k : Key} {f : AVal} (ha : accessorOn p o.sort k = true) (h : f ∈ c.setterAt (c.name o) k) :
    f ∈ settersOf p c (c.name o) k := by
  cases o <;> simp only [Value.sort, accessorOn, Bool.false_eq_true] at ha <;> simp only [Cert.name, settersOf] at h ⊢ <;>
    first
    | exact List.mem_flatMap.mpr ⟨_, List.mem_cons_self, h⟩
    | exact List.mem_append_left _ (List.mem_append_right _ h)
    | exact h

/-- A call of one of these functions has been looked at. -/
theorem callsOk_call {x : Ctx} {n : Option Nat} {S : List AVal} {a : AVal} {args : Args} {d : Option PlaceId}
    {g : FnId} {e : Ctx} (h : callsOk p c x n S a args d = true) (hm : AVal.fn g e ∈ S) :
    callOk p c x n g e a args d = true := by
  simp only [callsOk, List.all_eq_true] at h
  exact h _ hm

/-- An accepted call of `f`, taken apart. -/
theorem callOk_parts {x : Ctx} {n : Option Nat} {f : FnId} {e : Ctx} {a : AVal} {args : Args}
    {d : Option PlaceId} (hc : callOk p c x n f e a args d = true) :
    ∃ fn, p.fns[f]? = some fn ∧ c.ctxs[c.enterAt x n f e a.whole]? = some (f, e) ∧ e < c.enterAt x n f e a.whole ∧
      sub [a] (c.seen p (c.enterAt x n f e a.whole) fn.self) = true ∧
      argsOk p c x (c.enterAt x n f e a.whole) fn args = true ∧
      gives p c x (c.seen p (c.enterAt x n f e a.whole) fn.ret) d = true := by
  unfold callOk entered at hc
  split at hc
  · simp at hc
  · rename_i fn hfn
    simp only [Bool.and_eq_true, decide_eq_true_eq] at hc
    obtain ⟨⟨⟨⟨h1, h2⟩, h3⟩, h4⟩, h5⟩ := hc
    exact ⟨fn, hfn, h1, h2, h3, h4, h5⟩

/-- When one list is in the other: when each is that is in it. -/
theorem sub_iff {S T : List AVal} :
    sub S T = true ↔ ∀ a ∈ S, a ∈ T ∨ (ofKind (kindsIn T) a || likeOne T a) = true := by
  simp only [Touchstone.sub, withPtrEq, within, Bool.or_eq_true (along _ _)]
  constructor
  · intro h a ha
    by_cases hk : (ofKind (kindsIn T) a || likeOne T a) = true
    · exact Or.inr hk
    · have hr : a ∈ S.filter fun a => !(ofKind (kindsIn T) a || likeOne T a) := List.mem_filter.mpr ⟨ha, by simpa using hk⟩
      rcases h with h | h | h
      · exact Or.inl (along_mem h a ha)
      · exact Or.inl (along_mem h a hr)
      · exact Or.inl (allIn_mem h a hr)
  · intro h
    refine Or.inr (Or.inr ?_)
    have there : ∀ a ∈ S.filter fun a => !(ofKind (kindsIn T) a || likeOne T a), a ∈ T := fun a ha => by
      obtain ⟨hs, hk⟩ := List.mem_filter.mp ha
      exact (h a hs).resolve_right (by simpa using hk)
    unfold allIn
    split
    · exact List.all_eq_true.mpr fun a ha => List.contains_iff_mem.mpr (there a ha)
    · exact List.all_eq_true.mpr fun a ha => by
        rw [Std.HashSet.contains_ofList, List.contains_iff_mem]; exact there a ha

/-- What holds of a list holds of each that is in it. -/
theorem sub_one {S T : List AVal} (h : sub S T = true) {a : AVal} (ha : a ∈ S) : sub [a] T = true :=
  sub_iff.mpr fun b hb => sub_iff.mp h b (by rw [List.mem_singleton.mp hb]; exact ha)

/-- What is looked at once for many calls holds of each. -/
theorem callAll_one {x : Ctx} {n : Option Nat} {f : FnId} {e : Ctx} {S : List AVal} {a : AVal} {args : Args}
    {d : Option PlaceId} (h : callAll p c x n f e S args d = true) (ha : a ∈ S) : callOk p c x n f e a args d = true := by
  have at_one : ∀ {y : Ctx} {S : List AVal}, entered p c x y f e S args d = true → a ∈ S → entered p c x y f e [a] args d = true := by
    intro y S hy hs
    unfold entered at hy ⊢
    split at hy
    · simp at hy
    · simp only [Bool.and_eq_true] at hy ⊢
      exact ⟨⟨⟨hy.1.1.1, sub_one hy.1.1.2 hs⟩, hy.1.2⟩, hy.2⟩
  unfold callAll at h
  split at h
  · rename_i hn
    have ho : c.enterAt x n f e a.whole = c.outer.getD (f, e) 0 := by simp [Cert.enterAt, Option.isNone_iff_eq_none.mp hn]
    simp only [Bool.or_eq_true, List.isEmpty_iff] at h
    unfold callOk
    rw [ho]
    exact at_one (h.resolve_left fun h => by simp [h] at ha) ha
  simp only [List.all_eq_true] at h
  have hm : (c.enterAt x n f e a.whole, a) ∈ S.map fun a => (c.enterAt x n f e a.whole, a) := List.mem_map.mpr ⟨a, ha, rfl⟩
  have hy := h _ (List.mem_eraseDups.mpr (List.mem_map.mpr ⟨_, hm, rfl⟩))
  have hs : a ∈ ((S.map fun a => (c.enterAt x n f e a.whole, a)).filter (·.1 == c.enterAt x n f e a.whole)).map (·.2) :=
    List.mem_map.mpr ⟨_, List.mem_filter.mpr ⟨hm, by simp⟩, rfl⟩
  exact at_one hy hs

theorem arrays_all {S : List AVal} {f : AVal → Bool} (h : arrays S f = true) {u : AVal} (hu : u ∈ S) :
    u.sort.isArr = true ∧ f u = true := by
  simp only [arrays, List.all_eq_true, Bool.and_eq_true] at h
  exact h u hu

/-- What an accepted call hands over comes to the function's places. -/
theorem argsOk_fixed {x y : Ctx} {fn : Fn} {args : Args} (h : argsOk p c x y fn args = true) {q s : PlaceId}
    (hm : (q, some s) ∈ bind fn.params args.fixed) : sub (c.seen p x s) (c.seen p y q) = true := by
  simp only [argsOk, Bool.and_eq_true, List.all_eq_true] at h
  exact h.1.1 (q, some s) hm

theorem argsOk_missing {x y : Ctx} {fn : Fn} {args : Args} (h : argsOk p c x y fn args = true) {q : PlaceId}
    (hm : (q, none) ∈ bind fn.params args.fixed) : AVal.undef ∈ c.seen p y q := by
  simp only [argsOk, Bool.and_eq_true, List.all_eq_true] at h
  simpa using h.1.1 (q, none) hm

theorem argsOk_more {x y : Ctx} {fn : Fn} {args : Args} (h : argsOk p c x y fn args = true) {m : PlaceId} {u : AVal}
    (hm : args.more = some m) (hu : u ∈ c.seen p x m) : u.sort.isArr = true ∧
      ∀ i q, fn.params[args.fixed.length + i]? = some q → sub (c.fieldOf u (toString i)) (c.seen p y q) = true := by
  simp only [argsOk, Bool.and_eq_true, hm] at h
  obtain ⟨hs, hq⟩ := arrays_all h.1.2 hu
  refine ⟨hs, fun i q hi => ?_⟩
  simp only [List.all_eq_true] at hq
  exact hq (q, i) (List.mem_zipIdx_iff_getElem?.mpr (by simpa [List.getElem?_drop] using hi))

theorem argsOk_rest {x y : Ctx} {fn : Fn} {args : Args} (h : argsOk p c x y fn args = true) {r : PlaceId} {t : AVal}
    (hr : fn.rest = some r) (ht : t ∈ c.seen p y r) : t.sort.isArr = true ∧
      (∀ i s, args.fixed[fn.params.length + i]? = some s → sub (c.seen p x s) (c.fieldOf t (toString i)) = true) ∧
      ∀ m u, args.more = some m → u ∈ c.seen p x m →
        moved c u t (fn.params.length - args.fixed.length) (args.fixed.length - fn.params.length) = true := by
  simp only [argsOk, Bool.and_eq_true, hr] at h
  obtain ⟨hs, hq⟩ := arrays_all h.2 ht
  simp only [Bool.and_eq_true, List.all_eq_true] at hq
  refine ⟨hs, fun i s hi => ?_, fun m u hm hu => ?_⟩
  · exact hq.1 (s, i) (List.mem_zipIdx_iff_getElem?.mpr (by simpa [List.getElem?_drop] using hi))
  · have h2 := hq.2
    simp only [hm, List.all_eq_true] at h2
    exact h2 u hu

/-- An accepted call of a method, taken apart. -/
theorem invokeOk_parts {x : Ctx} {n : Option Nat} {a r : AVal} {k : Key} {args : Args} {d : Option PlaceId}
    (hi : invokeOk p c x n a r k args d = true) :
    (∀ g e, AVal.fn g e ∈ heldOf p c a k ++ inherited p c a k → callOk p c x n g e r args d = true) ∧
    outsideOk p c x (heldOf p c a k ++ inherited p c a k) r args d = true ∧
    (∀ g e, AVal.fn g e ∈ methodVals p c a k → callOk p c x n g e r args d = true) ∧
    (invokeOf p a.sort k = .prim ∨ invokeOf p a.sort k = .nums ∨ invokeOf p a.sort k = .plain →
      argsOut p c x args = true) ∧
    (invokeOf p a.sort k = .prim → gives p c x (givenVals k) d = true) ∧
    (invokeOf p a.sort k = .self → gives p c x [r] d = true) ∧
    (invokeOf p a.sort k = .plain → gives p c x (answer p c a) d = true) ∧
    (invokeOf p a.sort k = .nums →
      gives p c x [.nums (c.siteAt x (n.getD 0))] d = true ∧
      sub (c.fieldOf a "buffer") (c.fieldOf (.nums (c.siteAt x (n.getD 0))) "buffer") = true ∧
      sub (c.fieldOf a "parent") (c.fieldOf (.nums (c.siteAt x (n.getD 0))) "parent") = true ∧
      sub (c.fieldOf a "\uE001slice") (c.fieldOf (.nums (c.siteAt x (n.getD 0))) "\uE001slice") = true ∧
      sub (c.fieldOf a "\uE001of") (c.fieldOf (.nums (c.siteAt x (n.getD 0))) "\uE001of") = true ∧
      sub foreignVals (c.fieldOf (.nums (c.siteAt x (n.getD 0))) "buffer") = true ∧
      sub foreignVals (c.fieldOf (.nums (c.siteAt x (n.getD 0))) "parent") = true) ∧
    (invokeOf p a.sort k = .out → handedOk p c x r args d = true) ∧
    (∀ tid, a = .typed tid → invokeOf p a.sort k = .typedCall →
      handedWith p c x (methodTo p tid k) r args (typedMethodVals p c tid k) d = true) ∧
    getsOk p c x n (gettersOf p c a k) r args d = true ∧
    (k = "toString" → callsOk p c x n (gettersAll p c r toStringTag) r ⟨[], none⟩ none = true) := by
  unfold invokeOk invokeRest at hi
  simp only [Bool.and_eq_true] at hi
  obtain ⟨⟨h0, h1⟩, ⟨⟨h2, hg⟩, ht⟩, h3⟩ := hi
  refine ⟨fun g e hg => callsOk_call h1 hg, h0,
    fun g e hg => callsOk_call h2 hg, ?_, ?_, ?_, ?_, ?_, ?_, ?_, hg, fun hk => by simpa [hk] using ht⟩
  · intro h
    rcases h with h | h | h <;> rw [h] at h3 <;> simp only [Bool.and_eq_true] at h3
    · exact h3.1
    · exact h3.1.1.1.1.1.1.1
    · exact h3.1
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact h3.2
  · intro h; rw [h] at h3; exact h3
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact h3.2
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact ⟨h3.1.1.1.1.1.1.2, h3.1.1.1.1.1.2, h3.1.1.1.1.2, h3.1.1.1.2, h3.1.1.2, h3.1.2, h3.2⟩
  · intro h; rw [h] at h3; exact h3
  · intro tid ha h; rw [h, ha] at h3; exact h3

theorem invokeAll_own {x : Ctx} {n : Option Nat} {a r : AVal} {k : Key} {args : Args} {d : Option PlaceId}
    (h : invokeAll p c x n a r k args d = true) : invokeOk p c x n a r k args d = true :=
  List.all_eq_true.mp h a List.mem_cons_self

theorem looked_held {a b : AVal} {k : Key} (h : b ∈ heldOf p c a k ++ inherited p c a k) :
    ∃ q ∈ lookedUp p a, b ∈ c.fieldOf q k := by
  rcases List.mem_append.mp h with h | h <;> cases a <;>
    simp only [heldOf, inherited, protosAbove, List.mem_flatMap, List.flatMap_nil, List.not_mem_nil] at h <;>
    first
      | exact ⟨_, by simp [lookedUp], h⟩
      | (obtain ⟨r, hr, h⟩ := h; exact ⟨r, by simp_all [lookedUp], h⟩)

/-- What an object holds under a name, itself or above it, is in one of the lists that the certificate has. -/
theorem heldParts_mem {a b : AVal} {k : Key} (h : b ∈ heldOf p c a k ++ inherited p c a k) :
    ∃ S ∈ heldParts p c a k, b ∈ S := by
  have field : ∀ {a : AVal}, b ∈ c.fieldOf a k → ∃ S ∈ c.fieldParts a k, b ∈ S := by
    intro a h
    unfold Cert.fieldOf at h
    unfold Cert.fieldParts
    simp only [cat_eq, List.mem_append] at h
    rcases h with (h | h) | h
    · exact ⟨_, List.mem_cons_of_mem _ List.mem_cons_self, h⟩
    · suffices h : ∃ S ∈ (if Cert.unspelled a k then [] else if a.sort.isArr then
          [if arrayKeeps k then c.looseOf a (namesElement k) else c.takenOf a] else
            [c.elemsOf a, if namesElement k then c.numberedOf a else []]), b ∈ S by
        obtain ⟨S, hS, hb⟩ := h
        exact ⟨S, List.mem_cons_of_mem _ (List.mem_cons_of_mem _ hS), hb⟩
      split at h
      · cases h
      · rename_i hu
        rw [ite_eq_right hu]
        by_cases hs : a.sort.isArr = true
        · rw [ite_eq_left hs]
          refine ⟨_, List.mem_cons_self, ?_⟩
          by_cases hk : arrayKeeps k = true
          · simpa [hs, hk] using h
          · simpa [hs, hk] using h
        · have hsf : a.sort.isArr = false := by simpa using hs
          rw [ite_eq_right hs]
          rw [ite_eq_right (fun h => hs h.1)] at h
          simp only [Cert.looseOf, hsf, Bool.false_eq_true, ite_false, cat_eq, List.mem_append] at h
          rcases h with h | h
          · exact ⟨_, List.mem_cons_self, h⟩
          · exact ⟨_, List.mem_cons_of_mem _ List.mem_cons_self, h⟩
    · exact ⟨_, List.mem_cons_self, h⟩
  have among : ∀ {q : AVal}, q ∈ lookedUp p a → b ∈ c.fieldOf q k → ∃ S ∈ heldParts p c a k, b ∈ S := fun hq h => by
    obtain ⟨S, hS, hb⟩ := field h
    exact ⟨S, List.mem_flatMap.mpr ⟨_, hq, hS⟩, hb⟩
  obtain ⟨q, hq, h⟩ := looked_held h
  exact among hq h

theorem joined_mem {S : List AVal} {a : AVal} {n : Nat} {g h : List (List AVal × List AVal)} (hj : joined S a n g = some h) :
    (∃ A, (S, A) ∈ h ∧ a ∈ A) ∧ ∀ T b, (∃ A, (T, A) ∈ g ∧ b ∈ A) → ∃ A, (T, A) ∈ h ∧ b ∈ A := by
  fun_induction joined S a n g generalizing h with
  | case1 n T A l hs =>
    cases hj
    have hs : S = T := by simpa [alike, withPtrEq] using hs
    subst hs
    refine ⟨⟨_, List.mem_cons_self, List.mem_cons_self⟩, fun U b ⟨B, hm, hb⟩ => ?_⟩
    rcases List.mem_cons.mp hm with hm | hm
    · cases hm; exact ⟨_, List.mem_cons_self, List.mem_cons_of_mem _ hb⟩
    · exact ⟨B, List.mem_cons_of_mem _ hm, hb⟩
  | case2 n T A l hs ih =>
    obtain ⟨h', hj', he⟩ := Option.map_eq_some_iff.mp hj
    subst he
    obtain ⟨⟨B, hm, hb⟩, keeps⟩ := ih hj'
    refine ⟨⟨B, List.mem_cons_of_mem _ hm, hb⟩, fun U b ⟨B, hm, hb⟩ => ?_⟩
    rcases List.mem_cons.mp hm with hm | hm
    · cases hm; exact ⟨_, List.mem_cons_self, hb⟩
    · obtain ⟨B', hm', hb'⟩ := keeps U b ⟨B, hm, hb⟩
      exact ⟨B', List.mem_cons_of_mem _ hm', hb'⟩
  | case3 => cases hj

/-- Whoever has a list is among those that the list has been gathered with. -/
theorem gathered_mem {l : List (List AVal × AVal)} {S : List AVal} {a : AVal} (h : (S, a) ∈ l) :
    ∃ A, (S, A) ∈ gathered l ∧ a ∈ A := by
  have : ∀ (l : List (List AVal × AVal)) (g : List (List AVal × List AVal)), (∃ A, (S, A) ∈ g ∧ a ∈ A) ∨ (S, a) ∈ l →
      ∃ A, (S, A) ∈ l.foldl (fun g e => (joined e.1 e.2 16 g).getD ((e.1, [e.2]) :: g)) g ∧ a ∈ A := by
    intro l
    induction l with
    | nil => intro g h; simpa using h
    | cons e l ih =>
      intro g h
      refine ih _ ?_
      show (∃ A, (S, A) ∈ (joined e.1 e.2 16 g).getD ((e.1, [e.2]) :: g) ∧ a ∈ A) ∨ (S, a) ∈ l
      cases hj : joined e.1 e.2 16 g with
      | some g' =>
        rw [Option.getD_some]
        rcases h with h | h
        · exact Or.inl ((joined_mem hj).2 _ _ h)
        · rcases List.mem_cons.mp h with h | h
          · subst h; exact Or.inl (joined_mem hj).1
          · exact Or.inr h
      | none =>
        rw [Option.getD_none]
        rcases h with ⟨A, hm, ha⟩ | h
        · exact Or.inl ⟨A, List.mem_cons_of_mem _ hm, ha⟩
        · rcases List.mem_cons.mp h with h | h
          · subst h; exact Or.inl ⟨_, List.mem_cons_self, List.mem_cons_self⟩
          · exact Or.inr h
  exact this l [] (Or.inr h)

theorem distinct_mem {l : List (List AVal)} {S : List AVal} (h : S ∈ l) : S ∈ distinct l := by
  obtain ⟨A, hA, _⟩ := gathered_mem (List.mem_map.mpr ⟨S, h, rfl⟩ : (S, AVal.undef) ∈ l.map (·, .undef))
  exact List.mem_map.mpr ⟨_, hA, rfl⟩

/-- What is looked at once for many of these holds of each. -/
theorem outsideAll_one {x : Ctx} {S T : List AVal} {a : AVal} {args : Args} {d : Option PlaceId}
    (h : outsideAll p c x S T args d = true) (ha : a ∈ T) : outsideOk p c x S a args d = true := by
  unfold outsideAll at h
  split at h
  · cases ha
  · simp only [outsideOk, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at h ⊢
    intro g hg
    rcases h.1 g hg with hnl | ⟨hne, hh⟩
    · exact Or.inl hnl
    · by_cases hcl : callsLibrary p g.sort = true
      · refine Or.inr ⟨hne, ?_⟩
        have hsub : sub [a] (c.outsAt p (takesAt p (callTo p g.sort) 0)) = true := sub_one (h.2 _ (List.mem_eraseDups.mpr
          (List.mem_map.mpr ⟨g, List.mem_filter.mpr ⟨hg, hcl⟩, rfl⟩))) ha
        cases g with
        | typed tid =>
          simp only [handedFor, handedWith, Bool.and_eq_true] at hh ⊢
          exact ⟨⟨⟨⟨hsub, hh.1.1.1.2⟩, hh.1.1.2⟩, hh.1.2⟩, hh.2⟩
        | _ =>
          simp only [AVal.sort, callTo] at hsub
          simp only [handedFor, handedOk, handedWith, Bool.and_eq_true] at hh ⊢
          exact ⟨⟨⟨⟨hsub, hh.1.1.1.2⟩, hh.1.1.2⟩, hh.1.2⟩, hh.2⟩
      · exact Or.inl (by simpa using hcl)

/-- And so it is with the calls of a method that many have. -/
theorem invokeEach_one {x : Ctx} {n : Option Nat} {S : List AVal} {k : Key} {args : Args} {d : Option PlaceId}
    (h : invokeEach p c x n S k args d = true) {a : AVal} (ha : a ∈ S) : invokeAll p c x n a a k args d = true := by
  unfold invokeEach at h
  split at h
  · exact List.all_eq_true.mp h a ha
  · rw [Bool.and_eq_true] at h
    refine List.all_eq_true.mpr fun b hb => ?_
    have part : ∀ T ∈ heldParts p c b k, outsideOk p c x T a args d = true ∧
        ∀ g i, AVal.fn g i ∈ T → callOk p c x n g i a args d = true := by
      intro T hT
      have hl : (T, a) ∈ S.flatMap fun a => (a :: found p c a).flatMap fun b => (heldParts p c b k).map (·, a) :=
        List.mem_flatMap.mpr ⟨a, ha, List.mem_flatMap.mpr ⟨b, hb, List.mem_map.mpr ⟨T, hT, rfl⟩⟩⟩
      obtain ⟨A, hm, haA⟩ := gathered_mem hl
      have h := List.all_eq_true.mp h.1 _ hm
      rw [Bool.and_eq_true] at h
      exact ⟨outsideAll_one h.1 (List.mem_reverse.mpr haA), fun g i hg => callAll_one (List.all_eq_true.mp h.2 _ hg) (List.mem_reverse.mpr haA)⟩
    have calls : callsOk p c x n (heldOf p c b k ++ inherited p c b k) a args d = true := by
      refine List.all_eq_true.mpr fun f hf => ?_
      obtain ⟨T, hT, hfT⟩ := heldParts_mem hf
      cases f <;> first | rfl | exact (part T hT).2 _ _ hfT
    have out : outsideOk p c x (heldOf p c b k ++ inherited p c b k) a args d = true := by
      refine List.all_eq_true.mpr fun g hg => ?_
      obtain ⟨T, hT, hgT⟩ := heldParts_mem hg
      exact List.all_eq_true.mp (part T hT).1 g hgT
    simp only [invokeOk, Bool.and_eq_true]
    exact ⟨⟨out, calls⟩, List.all_eq_true.mp (List.all_eq_true.mp h.2 a ha) b hb⟩

/-- What is turned into a primitive has been asked by itself. -/
theorem coercedOk_one (h : coercedOk p c = true) {a : AVal} (ha : a ∈ c.coerced) :
    ((!a.sort.isArr || everyElem c a (coercible c) && arrayCoercers.all fun k =>
      outsideOk p c 0 (c.fieldOf a k) a (p.hinted k) none && callsOk p c 0 none (c.fieldOf a k) a (p.hinted k) none) &&
    (!a.sort.bag || coercers.all fun k => invokeAll p c 0 none a a k (p.hinted k) none)) = true := by
  rw [coercedOk, Bool.and_eq_true] at h
  rw [Bool.and_eq_true]
  refine ⟨List.all_eq_true.mp h.1 a ha, ?_⟩
  cases hb : a.sort.bag with
  | false => rfl
  | true =>
    simp only [Bool.not_true, Bool.false_or]
    exact List.all_eq_true.mpr fun k hk => invokeEach_one (List.all_eq_true.mp h.2 k hk) (List.mem_filter.mpr ⟨ha, hb⟩)

/-- A getter that gives the method has been called, and so has what it gives. -/
theorem invokeAll_gets {x : Ctx} {n : Option Nat} {a r : AVal} {k : Key} {args : Args} {d : Option PlaceId} {g : FnId} {e : Ctx}
    (h : invokeAll p c x n a r k args d = true) (hg : AVal.fn g e ∈ gettersAll p c a k) :
    callOk p c x n g e r ⟨[], none⟩ none = true ∧ ∀ fn, p.fns[g]? = some fn →
      outsideOk p c x (c.seen p (c.enterAt x n g e r.whole) fn.ret) r args d = true ∧
      callsOk p c x n (c.seen p (c.enterAt x n g e r.whole) fn.ret) r args d = true := by
  obtain ⟨b, hb, hg⟩ := List.mem_flatMap.mp hg
  have := (List.all_eq_true.mp (invokeOk_parts (List.all_eq_true.mp h b hb)).2.2.2.2.2.2.2.2.2.2.1) _ hg
  simp only [Bool.and_eq_true] at this
  refine ⟨this.1, fun fn hfn => ?_⟩
  have h := this.2
  rw [hfn] at h
  simpa only [Bool.and_eq_true] using h

theorem ctorOk_call {x : Ctx} {n : Nat} {q r : ClassId} {a : AVal} {args : Args} {h : FnId} {e : Ctx}
    (hok : ctorOk p c x n q a args = true) (hh : p.ctor q = some (r, h)) (he : e ∈ c.evalsOf r) :
    callOk p c x (some n) h e a args none = true := by
  simp only [ctorOk, hh, List.all_eq_true] at hok
  exact hok e he

theorem keeps_ne_prim {v : Value} {k : Key} (h : Keeps v.sort k) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Keeps, Value.sort, VSort.bag, VSort.isArr, VSort.isTyped] at h

theorem arr_ne_prim {v : Value} (h : v.sort.isArr = true) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Value.sort, VSort.isArr] at h

theorem arrHit_some {a j : AVal} {v x : Value} {k : Key} (hna : Names c a v) (hnj : Names c j x)
    (h : a.arrHit j = some k) : Value.arrHit v.sort x = some k := by
  cases a <;> cases j <;> simp only [AVal.arrHit, reduceCtorEq] at h
  rename_i len sh s q
  split at h <;> simp only [Option.some.injEq, reduceCtorEq] at h
  rename_i hcond
  have hvs : v.sort = .arr len sh := hna.sort.symm
  have hxq : x = .prim q := by
    rcases hnj.1 with ⟨heq, _⟩ | ⟨q', hx, hq⟩ | ⟨_, _, _, hq, _, _⟩
    · cases x <;> simp [Cert.name] at heq
    · cases hq; exact hx
    · cases hq
  subst hxq
  subst h
  simp only [Bool.and_eq_true, decide_eq_true_eq] at hcond
  simp [Value.arrHit, hvs, hcond.1, hcond.2]

theorem arrHit_elem {s : VSort} {x : Value} {k : Key} (h : Value.arrHit s x = some k) : indexOf s x.sort = .elem := by
  cases s <;> cases x <;> simp only [Value.arrHit, reduceCtorEq] at h
  rename_i len sh q
  split at h
  · rename_i hc
    simp only [Bool.and_eq_true, decide_eq_true_eq] at hc
    simp [Value.sort, hc.1, indexOf]
  · cases h

theorem isIndex_names {k : Key} (h : isIndex k = true) : namesElement k = true := by
  simp only [isIndex, Bool.and_eq_true] at h
  exact h.1.1

/-- An element's name hides nothing of an array's. -/
theorem names_kept {k : Key} (h : namesElement k = true) : arrayTakes k = true := by
  have hl : k ≠ "length" := by intro hk; subst hk; simp [namesElement] at h
  have hp : k ≠ "__proto__" := by intro hk; subst hk; simp [namesElement] at h
  have hs : leadsToShared k = false := by
    by_cases hk : leadsToShared k = true
    · simp only [leadsToShared, sharedNames, List.contains_iff_mem, List.mem_cons, List.not_mem_nil, or_false] at hk
      rcases hk with hk | hk | hk | hk | hk <;> subst hk <;> simp [namesElement] at h
    · simpa using hk
  simp [arrayTakes, hl, hp, hs]

/-- What code from outside may put on an array the program may, too. -/
theorem keeps_takes {k : Key} (h : arrayKeeps k = true) : arrayTakes k = true := by
  by_cases hn : namesElement k = true
  · exact names_kept hn
  · simp only [arrayKeeps, hn, Bool.false_or, Bool.not_eq_true', Bool.or_eq_false_iff] at h
    have hl : k ≠ "length" := by intro hk; subst hk; simp [arrayMembers] at h
    have hp : k ≠ "__proto__" := by intro hk; subst hk; simp [objectMembers] at h
    have hs : leadsToShared k = false := by
      by_cases hk : leadsToShared k = true
      · simp only [leadsToShared, sharedNames, List.contains_iff_mem, List.mem_cons, List.not_mem_nil, or_false] at hk
        rcases hk with hk | hk | hk | hk | hk <;> subst hk <;> simp [objectMembers] at h
      · simpa using hk
    simp [arrayTakes, hl, hp, hs]

/-- What a list of names has under one of them stands in an entry of it. -/
theorem lookup_entry {l : List (Key × List AVal)} {k : Key} {b : AVal} (h : b ∈ (l.lookup k).getD []) :
    ∃ S, (k, S) ∈ l ∧ b ∈ S := by
  cases hl : l.lookup k with
  | none => simp [hl] at h
  | some S =>
    obtain ⟨l1, l2, hlr, _⟩ := List.lookup_eq_some_iff.mp hl
    exact ⟨S, by simp [hlr], by simpa [hl] using h⟩

/-- What there is under a name stands in the entry of this name, or in one of those of any. -/
theorem under_entry {l : List (Key × List AVal)} {k : Key} {b : AVal} (h : b ∈ Cert.under l k) :
    ∃ j S, (j, S) ∈ l ∧ b ∈ S ∧ (j = k ∨ j = Cert.anyName ∨ j = Cert.numbered ∧ namesElement k = true) := by
  simp only [Cert.under, Cert.loose, cat_eq, List.mem_append] at h
  rcases h with h | h | h
  · obtain ⟨S, hS, hb⟩ := lookup_entry h
    exact ⟨_, S, hS, hb, Or.inl rfl⟩
  · obtain ⟨S, hS, hb⟩ := lookup_entry h
    exact ⟨_, S, hS, hb, Or.inr (Or.inl rfl)⟩
  · split at h
    · rename_i hk
      obtain ⟨S, hS, hb⟩ := lookup_entry h
      exact ⟨_, S, hS, hb, Or.inr (Or.inr ⟨rfl, hk⟩)⟩
    · cases h

/-- What may stand under any name of a kind may stand under this one. -/
theorem under_loose {l : List (Key × List AVal)} {w : PKind} {k : Key} {b : AVal} (hw : maySpell w k = true)
    (h : b ∈ Cert.loose l (decide (w = .num ∨ w = .big ∨ w = .sym))) : b ∈ Cert.under l k := by
  simp only [Cert.under, Cert.loose, cat_eq, List.mem_append, decide_eq_true_eq] at h ⊢
  rcases h with h | h
  · exact Or.inr (Or.inl h)
  · split at h
    · rename_i hn
      have hk : namesElement k = true := by rcases hn with hn | hn | hn <;> subst hn <;> simpa [maySpell] using hw
      exact Or.inr (Or.inr (by simpa [hk] using h))
    · cases h

/-- And under a name that has no entry there is nothing but what may be under a number. -/
theorem under_other {l : List (Key × List AVal)} {k : Key} {b : AVal} (hk : l.lookup k = none) (h : b ∈ Cert.under l k) :
    b ∈ Cert.under l "0" := by
  simp only [Cert.under, Cert.loose, cat_eq, List.mem_append, hk, Option.getD_none, List.not_mem_nil, false_or] at h ⊢
  rcases h with h | h
  · exact Or.inr (Or.inl h)
  · split at h
    · exact Or.inr (Or.inr (by simpa [show namesElement "0" = true by decide] using h))
    · cases h

/-- What an object has as an accessor of its own under a name is one of those under that name or under any. -/
theorem own_accessor {L : List (Key × List AVal)} {b f : AVal} {k : Option Key} {k' : Key} {get : Bool}
    (hL : L = (if get then c.gettersAt b else c.settersAt b)) (hk : k.all (· == k') = true) (h : f ∈ Cert.under L k') :
    f ∈ ownAccessors c b k get := by
  subst hL
  cases k with
  | some j =>
    simp only [Option.all_some, beq_iff_eq] at hk
    subst hk
    cases get
    · exact h
    · exact h
  | none =>
    obtain ⟨j, S, hS, hf, _⟩ := under_entry h
    simp only [ownAccessors, List.mem_flatten, List.mem_map]
    exact ⟨S, ⟨_, hS, rfl⟩, hf⟩

/-- What is seen under a name is seen by who asks for any. -/
theorem seen_any {b f : AVal} {k : Option Key} {k' : Key} {get : Bool} (hk : k.all (· == k') = true)
    (h : f ∈ seenAccessors p c b (some k') get) : f ∈ seenAccessors p c b k get := by
  simp only [seenAccessors, List.mem_flatMap] at h ⊢
  obtain ⟨d, hd, r, hr, hf⟩ := h
  refine ⟨d, hd, r, hr, own_accessor rfl hk ?_⟩
  cases get <;> exact hf

theorem looked_self (b : AVal) : b ∈ lookedUp p b := by
  cases b <;> simp [lookedUp, classesUp]

theorem looked_proto {o : Value} {q r : ClassId} (ho : o.chainOf = some q) (hr : r ∈ p.chain q) :
    AVal.proto r ∈ lookedUp p (c.name o) := by
  cases o <;> simp only [Value.chainOf, Option.some.injEq, reduceCtorEq] at ho <;> subst ho <;>
    simp only [Cert.name, lookedUp] <;> exact List.mem_cons_of_mem _ (List.mem_map_of_mem hr)

/-- What is there where a lookup gets to is seen. -/
theorem seen_up {a b f : AVal} {k : Key} {get : Bool} (hb : b ∈ lookedUp p a)
    (h : f ∈ (if get then c.getterAt b k else c.setterAt b k)) : f ∈ seenAccessors p c a (some k) get :=
  List.mem_flatMap.mpr ⟨a, List.mem_cons_self, List.mem_flatMap.mpr ⟨b, hb, by cases get <;> exact h⟩⟩

theorem seen_own {a f : AVal} {k : Key} {get : Bool}
    (h : f ∈ (if get then c.getterAt a k else c.setterAt a k)) : f ∈ seenAccessors p c a (some k) get :=
  seen_up (looked_self a) h

/-- And what is seen from there is seen by whoever finds that. -/
theorem seen_found (hl : linksOk p c = true) {a b f : AVal} {k : Option Key} {get : Bool} (hb : b ∈ found p c a)
    (h : f ∈ seenAccessors p c b k get) : f ∈ seenAccessors p c a k get := by
  obtain ⟨d, hd, hf⟩ := List.mem_flatMap.mp h
  exact List.mem_flatMap.mpr ⟨d, all_found hl hb hd, hf⟩

/-- A number does not lead to a prototype. -/
theorem names_no_prototype {k : Key} (h : namesElement k = true) : leadsToPrototype k = false := by
  by_cases hk : leadsToPrototype k = true
  · simp only [leadsToPrototype, Bool.or_eq_true, decide_eq_true_eq] at hk
    rcases hk with hk | hk <;> subst hk <;> simp [namesElement] at h
  · simpa using hk

theorem names_no_shared {k : Key} (h : namesElement k = true) : leadsToShared k = false := by
  by_cases hk : leadsToShared k = true
  · simp only [leadsToShared, sharedNames, List.contains_iff_mem, List.mem_cons, List.not_mem_nil, or_false] at hk
    rcases hk with hk | hk | hk | hk | hk <;> subst hk <;> simp [namesElement] at h
  · simpa using hk

/-- What a text that is made as the program runs may be. -/
def Followed (k : Key) : Prop := leadsToPrototype k = false ∧ leadsToShared k = false

theorem followed_proto {k : Key} (h : Followed k) : k ≠ "__proto__" := by
  intro hc; have := h.1; simp [hc, leadsToPrototype] at this

theorem names_followed {k : Key} (h : namesElement k = true) : Followed k := ⟨names_no_prototype h, names_no_shared h⟩

theorem followed_spelled {a : AVal} {k : Key} (h : a.sort.isObj = false → Followed k) : Cert.unspelled a k = false := by
  by_cases ha : a.sort.isObj = true
  · simp [Cert.unspelled, ha]
  · have ha' : a.sort.isObj = false := by simpa using ha
    simp [Cert.unspelled, ha', (h ha').1, (h ha').2]

theorem names_keeps {k : Key} (h : namesElement k = true) : arrayKeeps k = true := by simp [arrayKeeps, h]

/-- What may stand under any name of the kind may stand under this one: of an array, if it has nothing from the library there. -/
theorem in_loose {a : AVal} {k : Key} {v : Value} (hk : a.sort.isArr = true → arrayKeeps k = true) (hf : a.sort.isObj = false → Followed k)
    (h : In c (c.looseOf a (namesElement k)) v) : In c (c.fieldOf a k) v := by
  obtain ⟨b, hb, hn⟩ := h
  have hk : ¬(a.sort.isArr = true ∧ arrayKeeps k = false) := fun h => by rw [hk h.1] at h; cases h.2
  exact ⟨b, by simp only [Cert.fieldOf, followed_spelled hf, cat_eq, List.mem_append, Bool.false_eq_true, ite_false, ite_eq_right hk]; exact Or.inl (Or.inr hb), hn⟩

/-- What may stand under others may stand under this one, where it is not one of those that are left out. -/
theorem in_others {a : AVal} {k : Key} {v : Value} (hk : k ∉ c.apartOf a) (hf : a.sort.isObj = false → Followed k)
    (h : In c (c.othersOf a) v) : In c (c.fieldOf a k) v := by
  obtain ⟨b, hb, hn⟩ := h
  exact ⟨b, by simp only [Cert.fieldOf, cat_eq, List.mem_append]; exact Or.inr (by simpa [Cert.otherAt, hk, followed_spelled hf] using hb), hn⟩

theorem others_entry {a : AVal} {k : Key} {b : AVal} (h : b ∈ c.otherAt a k) :
    a.sort.keepsOthers = true ∧ k ∉ c.apartOf a ∧ b ∈ c.othersOf a := by
  unfold Cert.otherAt at h
  split at h
  · cases h
  · rename_i hk
    refine ⟨?_, (by simpa using hk : k ∉ c.apartOf a ∧ _).1, h⟩
    unfold Cert.othersOf at h
    split at h
    · assumption
    · cases h

theorem others_none {a : AVal} (h : a.sort.keepsOthers = false) (k : Key) : c.otherAt a k = [] := by
  simp [Cert.otherAt, Cert.othersOf, h]

theorem others_nothing {a : AVal} (h : a.sort.keepsOthers = false) : c.othersOf a = [] := by simp [Cert.othersOf, h]

theorem others_at {a : AVal} {k : Key} (h : k ∉ c.apartOf a) (hu : Cert.unspelled a k = false) : c.otherAt a k = c.othersOf a := by
  simp [Cert.otherAt, h, hu]

theorem others_field {a : AVal} {b : AVal} (h : b ∈ c.othersOf a) : ∃ S, (Cert.other, S) ∈ c.fieldsOf a ∧ b ∈ S := by
  unfold Cert.othersOf at h
  split at h
  · exact lookup_entry h
  · cases h

/-- What may stand under any name may stand under this one: of an array, if it is one of an element. -/
theorem in_elems {a : AVal} {k : Key} {v : Value} (hk : a.sort.isArr = true → namesElement k = true)
    (hf : a.sort.isObj = false → Followed k) (h : In c (c.elemsOf a) v) : In c (c.fieldOf a k) v := by
  refine in_loose (fun h => names_keeps (hk h)) hf ?_
  obtain ⟨b, hb, hn⟩ := h
  refine ⟨b, ?_, hn⟩
  unfold Cert.looseOf
  split
  · rename_i ha; simpa [hk ha] using hb
  · simp [hb]

/-- What an object may have under any number it may have under this one. -/
theorem in_numbered {a : AVal} {k : Key} {v : Value} (ha : a.sort.isArr = false) (hk : namesElement k = true)
    (h : In c (c.numberedOf a) v) : In c (c.fieldOf a k) v := by
  refine in_loose (fun h => by rw [ha] at h; cases h) (fun _ => names_followed hk) ?_
  obtain ⟨b, hb, hn⟩ := h
  exact ⟨b, by simp [Cert.looseOf, ha, hk, hb], hn⟩

/-- What an object has under a name has been named, or may stand under any, or under any number. (And what an array has that is no
element has been named, or may stand under any name that is none of an element.) -/
theorem field_entry {a : AVal} {k : Key} {b : AVal} (h : b ∈ c.fieldOf a k) :
    (∃ S, (k, S) ∈ c.fieldsOf a ∧ b ∈ S) ∨ b ∈ c.elemsOf a ∨
      (a.sort.isArr = false ∧ namesElement k = true ∧ ∃ S, (Cert.numbered, S) ∈ c.fieldsOf a ∧ b ∈ S) ∨
      (a.sort.isArr = true ∧ namesElement k = false ∧ ∃ j S, (j = Cert.anyName ∨ j = Cert.taken) ∧ (j, S) ∈ c.fieldsOf a ∧ b ∈ S) ∨
      (a.sort.keepsOthers = true ∧ k ∉ c.apartOf a ∧ b ∈ c.othersOf a) := by
  unfold Cert.fieldOf at h
  rw [cat_eq] at h
  rcases List.mem_append.mp h with h | h
  case inr => exact Or.inr (Or.inr (Or.inr (Or.inr (others_entry h))))
  rw [cat_eq] at h
  rcases List.mem_append.mp h with h | h
  · exact Or.inl (lookup_entry h)
  split at h
  · cases h
  split at h
  · rename_i ha
    obtain ⟨S, hS, hb⟩ := lookup_entry h
    refine Or.inr (Or.inr (Or.inr (Or.inl ⟨ha.1, ?_, _, S, Or.inr rfl, hS, hb⟩)))
    cases hn : namesElement k
    · rfl
    · rw [names_keeps hn] at ha; cases ha.2
  unfold Cert.looseOf at h
  split at h
  · rename_i ha
    split at h
    · exact Or.inr (Or.inl h)
    · rename_i hk
      obtain ⟨S, hS, hb⟩ := lookup_entry h
      exact Or.inr (Or.inr (Or.inr (Or.inl ⟨ha, by simpa using hk, _, S, Or.inl rfl, hS, hb⟩)))
  · rename_i ha
    have haf : a.sort.isArr = false := by simpa using ha
    rw [cat_eq] at h
    rcases List.mem_append.mp h with h | h
    · exact Or.inr (Or.inl h)
    · split at h
      · rename_i hk
        exact Or.inr (Or.inr (Or.inl ⟨haf, hk, lookup_entry h⟩))
      · cases h

/-- What holds of all that a thing has holds of what stands under one name. -/
theorem every_in {a : AVal} {k : Key} {v : Value} {f : List AVal → Bool} (hf : everyValue c a f = true)
    (h : In c (c.fieldOf a k) v) : ∃ S, f S = true ∧ In c S v := by
  simp only [everyValue, Bool.and_eq_true, List.all_eq_true] at hf
  obtain ⟨b, hb, hn⟩ := h
  rcases field_entry hb with ⟨S, hS, hb⟩ | hb | ⟨_, _, S, hS, hb⟩ | ⟨_, _, _, S, _, hS, hb⟩ | ⟨_, _, hb⟩
  · exact ⟨S, hf.2 (k, S) hS, b, hb, hn⟩
  · exact ⟨_, hf.1, b, hb, hn⟩
  · exact ⟨S, hf.2 (_, S) hS, b, hb, hn⟩
  · exact ⟨S, hf.2 (_, S) hS, b, hb, hn⟩
  · obtain ⟨S, hS, hb⟩ := others_field hb
    exact ⟨S, hf.2 (_, S) hS, b, hb, hn⟩

/-- And what holds of all elements of an array of what stands at one index. -/
theorem elem_in {a : AVal} {k : Key} {v : Value} {f : List AVal → Bool} (hf : everyElem c a f = true) (ha : a.sort.isArr = true)
    (hk : namesElement k = true) (h : In c (c.fieldOf a k) v) : ∃ S, f S = true ∧ In c S v := by
  simp only [everyElem, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at hf
  obtain ⟨b, hb, hn⟩ := h
  rcases field_entry hb with ⟨S, hS, hb⟩ | hb | ⟨hne, _⟩ | ⟨_, hne, _⟩ | ⟨ho, _⟩
  · exact ⟨S, (hf.2 (k, S) hS).resolve_left (by simp [hk]), b, hb, hn⟩
  · exact ⟨_, hf.1, b, hb, hn⟩
  · rw [ha] at hne; cases hne
  · rw [hk] at hne; cases hne
  · cases hs : a.sort <;> rw [hs] at ha ho <;> simp [VSort.isArr, VSort.keepsOthers] at ha ho

/-- The same for any thing that keeps indexed elements (arrays and external typed values). -/
theorem index_in {a : AVal} {k : Key} {v : Value} {f : List AVal → Bool} (hf : everyIndex c a f = true)
    (hk : namesElement k = true) (h : In c (c.fieldOf a k) v) : ∃ S, f S = true ∧ In c S v := by
  simp only [everyIndex, everyElem, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at hf
  obtain ⟨b, hb, hn⟩ := h
  unfold Cert.fieldOf at hb
  rw [cat_eq] at hb
  rcases List.mem_append.mp hb with hb | hb
  case inr =>
    obtain ⟨ho, _, hb⟩ := others_entry hb
    exact ⟨_, hf.2.resolve_left (by simp [ho]), b, hb, hn⟩
  have hf := hf.1
  rw [cat_eq] at hb
  rcases List.mem_append.mp hb with hb | hb
  · obtain ⟨S, hS, hb⟩ := lookup_entry hb
    exact ⟨S, (hf.1.2 (k, S) hS).resolve_left (by simp [hk]), b, hb, hn⟩
  · split at hb
    · cases hb
    · split at hb
      · rename_i ha; rw [names_keeps hk] at ha; cases ha.2
      · unfold Cert.looseOf at hb
        split at hb
        · exact ⟨_, hf.1.1, b, hb, hn⟩
        · rename_i hne
          rw [cat_eq] at hb
          rcases List.mem_append.mp hb with hb | hb
          · exact ⟨_, hf.1.1, b, hb, hn⟩
          · exact ⟨_, hf.2.resolve_left hne, b, hb, hn⟩

/-- A number's text is the name of an element. -/
theorem names_index (i : Nat) : namesElement (toString i) = true := by
  unfold namesElement
  split
  · rename_i ch l hl
    have : ch ∈ Nat.toDigits 10 i := by
      rw [← Nat.toList_repr, show i.repr = toString i from rfl, hl]
      exact List.mem_cons_self
    simp [Nat.isDigit_of_mem_toDigits (by decide) (by decide) this]
  · rename_i hl
    rw [show toString i = i.repr from rfl, Nat.toList_repr] at hl
    exact absurd hl Nat.toDigits_ne_nil

/-- What has been moved is where it belongs. -/
theorem moved_in {u t : AVal} {drop to i j : Nat} {v : Value} (hu : u.sort.isArr = true) (h : moved c u t drop to = true)
    (hj : drop ≤ j) (hi : i = to + (j - drop)) (hv : In c (c.fieldOf u (toString j)) v) :
    In c (c.fieldOf t (toString i)) v := by
  simp only [moved, Bool.and_eq_true, List.all_eq_true] at h
  obtain ⟨b, hb, hn⟩ := hv
  rcases field_entry hb with ⟨S, hS, hb⟩ | hb | ⟨hne, _⟩ | ⟨_, hne, _⟩ | ⟨ho, _⟩
  rotate_left 4
  · cases hs : u.sort <;> rw [hs] at hu ho <;> simp [VSort.isArr, VSort.keepsOthers] at hu ho
  · have := h.2 _ hS
    simp only [show toString j = j.repr from rfl, Nat.toNat?_repr, Bool.or_eq_true, decide_eq_true_eq] at this
    rcases this with this | this
    · omega
    · subst hi; exact In.sub ⟨b, hb, hn⟩ this
  · exact in_elems (fun _ => names_index i) (fun _ => names_followed (names_index i)) (In.sub ⟨b, hb, hn⟩ h.1)
  · rw [hu] at hne; cases hne
  · rw [names_index] at hne; cases hne

/-- An array that has nothing from an index on has nothing there. -/
theorem nothing_from {u : AVal} {drop j : Nat} {v : Value} (hu : u.sort.isArr = true) (h : nothingFrom c u drop = true)
    (hj : drop ≤ j) (hv : In c (c.fieldOf u (toString j)) v) : False := by
  simp only [nothingFrom, Bool.and_eq_true, List.all_eq_true, List.isEmpty_iff] at h
  obtain ⟨b, hb, _⟩ := hv
  rcases field_entry hb with ⟨S, hS, hb⟩ | hb | ⟨hne, _⟩ | ⟨_, hne, _⟩ | ⟨ho, _⟩
  rotate_left 4
  · cases hs : u.sort <;> rw [hs] at hu ho <;> simp [VSort.isArr, VSort.keepsOthers] at hu ho
  · have := h.2 _ hS
    simp only [show toString j = j.repr from rfl, Nat.toNat?_repr, Bool.or_eq_true, decide_eq_true_eq, List.isEmpty_iff] at this
    rcases this with this | this
    · omega
    · rw [this] at hb; cases hb
  · rw [h.1] at hb; cases hb
  · rw [hu] at hne; cases hne
  · rw [names_index] at hne; cases hne

/-- A property kept on an object is one its certificate's entry names, and reading it is not a case without a rule
unless the read is refused. -/
theorem read_own {a : AVal} {o v : Value} {k : Key} (hn : Names c a o) (hp : readOf p o.sort k ≠ .proto) (hb : Keeps o.sort k)
    (hv : In c (c.fieldOf (c.name o) k) v) {S : List AVal} (hS : readSet p c a k = some S) : In c S v := by
  rw [← hn.name (keeps_ne_prim hb)] at hv
  obtain ⟨b, hb', hbn⟩ := held_own (p := p) hv
  have hr : readOf p a.sort k = .own ∨ readOf p a.sort k = .member ∨ readOf p a.sort k = .born ∨
      readOf p a.sort k = .library ∨ readOf p a.sort k = .made ∨ readOf p a.sort k = .static ∨
      readOf p a.sort k = .typedRead ∨ readOf p a.sort k = .unknown := by
    rw [hn.sort]
    have hr : readOf p o.sort k = .own ∨ readOf p o.sort k = .member ∨ readOf p o.sort k = .born ∨
        readOf p o.sort k = .library ∨ readOf p o.sort k = .made ∨ readOf p o.sort k = .static ∨
        readOf p o.sort k = .typedRead ∨ readOf p o.sort k = .unknown ∨ readOf p o.sort k = .proto := by
      rcases hb with hb | ⟨hb, hk⟩ | ⟨hb, hk⟩ | hb
      · cases o <;> simp only [Value.sort, VSort.bag, readOf] at hb ⊢ <;> (first | contradiction | skip) <;>
          (repeat' split) <;> simp
      · cases o <;> simp only [Value.sort, VSort.isArr, Bool.false_eq_true] at hb
        have hl : k ≠ "length" := by intro hc; subst hc; simp [arrayTakes] at hk
        simp only [Value.sort, readOf, hl, ite_false]
        (repeat' split) <;> simp
      · rcases hk with rfl | rfl | rfl | rfl
        · rw [hb]; have hns : isShort "buffer" = false := by decide
          simp [readOf, hns]
        · rw [hb]; have hns : isShort "parent" = false := by decide
          simp [readOf, hns]
        · rw [hb]; have hns : isShort "\uE001slice" = false := by decide
          simp [readOf, hns]
        · rw [hb]; have hns : isShort "\uE001of" = false := by decide
          simp [readOf, hns]
      · cases o <;> simp only [Value.sort, VSort.isTyped, readOf] at hb ⊢ <;> (first | contradiction | skip) <;>
          (repeat' split) <;> simp
    simpa [hp] using hr
  unfold readSet at hS
  rcases hr with hr | hr | hr | hr | hr | hr | hr | hr <;> rw [hr] at hS <;>
    simp only [Option.some.injEq, reduceCtorEq] at hS <;>
    first
    | (subst hS; split <;> exact ⟨b, by simp [hb'], hbn⟩)
    | (subst hS; exact ⟨b, by simp [hb'], hbn⟩)
    | (cases a <;> simp only [Option.some.injEq, reduceCtorEq] at hS; subst hS;
       obtain ⟨x, hx, hxn⟩ := hv; exact ⟨x, by simp [hx], hxn⟩)

/-- An index that spells a key and is named by a constant is named by that key's text. -/
theorem const_spells {q : Prim} {x : Value} {k : Key} (hn : Names c (.const q) x) (hq : q.kind ≠ .bool)
    (h : x.spells k = true) : q.text = k := by
  obtain ⟨⟨hn, _⟩ | ⟨r, hv, ha⟩ | ⟨_, _, _, ha, _⟩, _⟩ := hn
  · cases x <;> simp [Cert.name] at hn
  · subst hv
    cases ha
    simpa [Value.spells, hq] using h
  · cases ha

/-- Where the kernel knows the names that an index may spell, it spells one of them. -/
theorem keys_spell {a : AVal} {x : Value} {k : Key} {ks : List Key} (hn : Names c a x) (hk : keysOf a = some ks)
    (h : x.spells k = true) : k ∈ ks := by
  have hs := hn.sort
  cases a <;> simp only [keysOf, Option.some.injEq, reduceCtorEq] at hk
  · subst hk
    cases x <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
    simpa [Value.spells] using h
  · subst hk
    cases x <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
    simpa [Value.spells] using h
  · rename_i q
    subst hk
    split
    · rename_i hb
      cases x <;> simp only [AVal.sort, Value.sort, VSort.prim.injEq, reduceCtorEq] at hs
      rw [hb] at hs
      simpa [Value.spells, ← hs] using h
    · rename_i hb
      rw [const_spells hn hb h]
      exact List.mem_singleton_self k
  · rename_i q
    cases q <;> simp only [Option.some.injEq, reduceCtorEq] at hk
    subst hk
    cases x <;> simp only [AVal.sort, Value.sort, VSort.prim.injEq, reduceCtorEq] at hs
    simpa [Value.spells, ← hs] using h

theorem storeOf_keeps {s : VSort} {k : Key} (h : storeOf p s k = .field ∨ storeOf p s k = .accessor) : Keeps s k := by
  cases s <;> simp only [storeOf, reduceCtorEq, or_self] at h <;>
    first
    | exact Or.inl rfl
    | (split at h
       · rename_i hk; exact Or.inr (Or.inl ⟨rfl, hk⟩)
       · split at h <;> simp at h)
    | (split at h
       · simp at h
       · split at h
         · rename_i hk; exact Or.inr (Or.inr (Or.inl ⟨rfl, Or.inr (Or.inl hk)⟩))
         · simp at h)
    | (split at h <;> simp at h)

theorem storeOf_typed_keeps {s : VSort} {k : Key} (h : storeOf p s k = .typedStore) : Keeps s k := by
  cases s <;> simp only [storeOf] at h <;>
    try (first | cases h | (split at h <;> first | cases h | (split at h <;> cases h)))
  exact Or.inr (Or.inr (Or.inr rfl))

theorem definesOn_keeps {s : VSort} {k : Key} (h : definesOn p s k = true) : Keeps s k := by
  cases s <;> simp only [definesOn, Bool.false_eq_true] at h <;>
    first
    | exact Or.inl rfl
    | exact Or.inr (Or.inl ⟨rfl, h⟩)
    | exact Or.inr (Or.inr (Or.inl ⟨rfl, by simpa [or_assoc] using h⟩))

theorem indexOf_elem {o i : VSort} (h : indexOf o i = .elem) : o.isArr = true := by
  unfold indexOf at h
  split at h <;> first | rfl | simp at h | (split at h <;> simp at h)

/-- No boolean is an index of an array's elements. -/
theorem elem_kind {o i : VSort} {q : Prim} (h : indexOf o i = .elem) (hi : VSort.prim q.kind = i) : q.kind ≠ .bool := by
  intro hk
  rw [← hi, hk] at h
  cases o <;> simp [indexOf] at h

theorem iterOf_elems {o : VSort} (h : iterOf o = .elems) : o.isArr = true := by
  unfold iterOf at h
  split at h <;> first | rfl | simp at h

/-- A read the kernel accepted puts what it gives at its place. -/
theorem readOk_in {x : Ctx} {a : AVal} {o v : Value} {k : Key} {d : PlaceId} (hn : Names c a o)
    (hr : ∀ a, Names c a o → ∀ S, readAll p c a k = some S → In c S v) (h : readOk p c x a k d = true) :
    In c (c.seen p x d) v := by
  unfold readOk at h
  split at h
  · rename_i S hS
    exact (hr a hn S hS).sub h
  · simp at h

theorem readOk_known {x : Ctx} {a : AVal} {o : Value} {k : Key} {d : PlaceId} (hn : Names c a o)
    (h : readOk p c x a k d = true) : readOf p o.sort k ≠ .unknown := by
  intro hu
  rw [← hn.sort] at hu
  simp [readOk, readAll_unknown hu] at h

/-- What a read gives is in the lists of which it is put together. -/
theorem readParts_mem {a : AVal} {k : Key} {P : List (List AVal)} (h : readParts p c a k = some P) :
    ∃ S, readSet p c a k = some S ∧ ∀ b ∈ S, ∃ T ∈ P, b ∈ T := by
  have held : ∀ {b}, b ∈ heldOf p c a k ∨ b ∈ inherited p c a k → ∃ T ∈ heldParts p c a k, b ∈ T :=
    fun h => heldParts_mem (List.mem_append.mpr h)
  have hold : ∀ {U V : List AVal} {b}, (b ∈ heldOf p c a k ∨ b ∈ inherited p c a k) →
      ∃ T ∈ U :: V :: heldParts p c a k, b ∈ T := fun h => by
    obtain ⟨T, hT, hb⟩ := held h
    exact ⟨T, List.mem_cons_of_mem _ (List.mem_cons_of_mem _ hT), hb⟩
  unfold readParts at h
  split at h
  · rename_i hr
    cases h
    refine ⟨_, by simp only [readSet, hr]; rfl, fun b hb => ?_⟩
    simp only [List.mem_append] at hb
    rcases hb with hb | hb | hb
    · exact ⟨_, List.mem_cons_self, hb⟩
    · obtain ⟨T, hT, hbT⟩ := held (Or.inl hb)
      exact ⟨T, List.mem_cons_of_mem _ hT, hbT⟩
    · obtain ⟨T, hT, hbT⟩ := held (Or.inr hb)
      exact ⟨T, List.mem_cons_of_mem _ hT, hbT⟩
  · rename_i hr
    cases h
    refine ⟨_, by simp only [readSet, hr]; rfl, fun b hb => ?_⟩
    cases hd : memberDeleted p c a k
    · simp only [hd, Bool.false_eq_true, ite_false, List.mem_append] at hb ⊢
      rcases hb with (hb | hb) | hb
      · exact ⟨_, List.mem_cons_of_mem _ List.mem_cons_self, hb⟩
      · exact hold (Or.inl hb)
      · exact hold (Or.inr hb)
    · simp only [hd, ite_true, List.mem_cons, List.mem_append] at hb
      simp only [ite_true]
      rcases hb with hb | (hb | hb) | hb
      · exact ⟨_, List.mem_cons_self, List.mem_singleton.mpr hb⟩
      · exact ⟨_, List.mem_cons_of_mem _ List.mem_cons_self, hb⟩
      · exact hold (Or.inl hb)
      · exact hold (Or.inr hb)
  · rename_i hr
    cases h
    refine ⟨_, by simp only [readSet, hr]; rfl, fun b hb => ?_⟩
    simp only [List.mem_cons, List.mem_append] at hb
    rcases hb with hb | hb | (hb | hb) | hb
    · exact ⟨_, List.mem_cons_self, by simp [hb]⟩
    · exact ⟨_, List.mem_cons_self, by simp [hb]⟩
    · exact hold (Or.inl hb)
    · exact hold (Or.inr hb)
    · exact ⟨_, List.mem_cons_of_mem _ List.mem_cons_self, hb⟩
  · rename_i hr
    cases h
    refine ⟨_, by simp only [readSet, hr]; rfl, fun b hb => ?_⟩
    simp only [List.mem_append] at hb
    rcases hb with hb | hb | hb
    · exact ⟨_, List.mem_cons_self, hb⟩
    · exact hold (Or.inl hb)
    · exact ⟨_, List.mem_cons_of_mem _ List.mem_cons_self, hb⟩
  · obtain ⟨S, hS, h⟩ := Option.map_eq_some_iff.mp h
    subst h
    exact ⟨S, hS, fun b hb => ⟨S, List.mem_cons_self, hb⟩⟩

theorem readAllParts_mem {a : AVal} {k : Key} {P : List (List AVal)} (h : readAllParts p c a k = some P) :
    ∃ S, readAll p c a k = some S ∧ ∀ b ∈ S, ∃ T ∈ P, b ∈ T := by
  unfold readAllParts at h
  unfold readAll
  split at h <;> rename_i hf
  · rw [ite_eq_left hf]; exact readParts_mem h
  · rw [ite_eq_right hf]
    split at h
    · rename_i hs
      cases h
      have each : ∀ b ∈ a :: found p c a, ∃ P S, readParts p c b k = some P ∧ readSet p c b k = some S ∧
          ∀ v ∈ S, ∃ T ∈ P, v ∈ T := by
        intro b hb
        obtain ⟨P, hP⟩ := Option.isSome_iff_exists.mp (List.all_eq_true.mp hs b hb)
        obtain ⟨S, hS, hm⟩ := readParts_mem hP
        exact ⟨P, S, hP, hS, hm⟩
      rw [ite_eq_left (List.all_eq_true.mpr fun b hb => by obtain ⟨_, _, _, hS, _⟩ := each b hb; simp [hS])]
      refine ⟨_, rfl, fun v hv => ?_⟩
      rcases List.mem_append.mp hv with hv | hv
      · exact ⟨_, List.mem_cons_self, hv⟩
      · obtain ⟨b, hb, hv⟩ := List.mem_flatMap.mp hv
        obtain ⟨P, S, hP, hS, hm⟩ := each b hb
        rw [hS] at hv
        obtain ⟨T, hT, hvT⟩ := hm v hv
        exact ⟨T, List.mem_cons_of_mem _ (List.mem_flatMap.mpr ⟨b, hb, by rw [hP]; exact hT⟩), hvT⟩
    · cases h

/-- What is looked at once for many reads of a property holds of each. -/
theorem getEach_one {x : Ctx} {n : Nat} {S : List AVal} {k : Key} {d : PlaceId} (h : getEach p c x n S k d = true) {a : AVal}
    (ha : a ∈ S) : getOk p c x n a k d = true := by
  unfold getEach at h
  split at h
  · exact List.all_eq_true.mp h a ha
  · simp only [Bool.and_eq_true] at h
    have ha' : readAllParts p c a k ∈ S.map fun a => readAllParts p c a k := List.mem_map.mpr ⟨a, ha, rfl⟩
    obtain ⟨P, hP⟩ := Option.isSome_iff_exists.mp (List.all_eq_true.mp h.1.1 _ ha')
    obtain ⟨R, hR, hm⟩ := readAllParts_mem hP
    unfold getOk
    rw [Bool.and_eq_true]
    refine ⟨?_, List.all_eq_true.mp h.2 a ha⟩
    unfold readOk
    rw [hR]
    refine sub_iff.mpr fun b hb => ?_
    obtain ⟨T, hT, hbT⟩ := hm b hb
    have hl := distinct_mem (List.mem_flatMap.mpr ⟨_, ha', by rw [hP]; exact hT⟩ :
      T ∈ (S.map fun a => readAllParts p c a k).flatMap (·.getD []))
    exact sub_iff.mp (List.all_eq_true.mp h.1.2 _ hl) b hbT

theorem getOk_read {x : Ctx} {n : Nat} {a : AVal} {k : Key} {d : PlaceId} (h : getOk p c x n a k d = true) :
    readOk p c x a k d = true := by
  simp only [getOk, Bool.and_eq_true] at h
  exact h.1

/-- An accepted read calls the getter. -/
theorem getOk_call {x : Ctx} {n : Nat} {a : AVal} {o : Value} {k : Key} {d : PlaceId} {g : FnId} {e : Act}
    (hn : Names c a o) (hg : Covered p c (getter o k g e)) (h : getOk p c x n a k d = true) :
    Fits c e ∧ ∃ b, Names c b o ∧ callOk p c x (some n) g (c.ctx e) b ⟨[], none⟩ (some d) = true := by
  simp only [getOk, Bool.and_eq_true] at h
  refine ⟨hg.2.1, a, hn, callsOk_call h.2 ?_⟩
  rw [hn.name (keeps_ne_prim (k := k) (Or.inl hg.1))]
  exact hg.2.2

/-- An accepted store calls the setter. -/
theorem storeOk_call {x : Ctx} {n : Nat} {a : AVal} {o : Value} {k : Key} {s : PlaceId} {g : FnId} {e : Act}
    (hn : Names c a o) (hg : Covered p c (setter o k g e)) (h : storeOk p c x n a k s = true) :
    Fits c e ∧ ∃ b, Names c b o ∧ callOk p c x (some n) g (c.ctx e) b ⟨[s], none⟩ none = true := by
  simp only [storeOk, Bool.and_eq_true] at h
  refine ⟨hg.2.1, a, hn, callsOk_call h.1 ?_⟩
  rw [hn.name (keeps_ne_prim (k := k) (Or.inl hg.1))]
  exact hg.2.2

theorem storeOk_field {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .field) (h : storeOk p c x n a k s = true) :
    Covered p c (field o k v) := by
  have hb := storeOf_keeps (Or.inl hf)
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)]
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true] at h
  exact hv.sub h.2.1

theorem storeOk_own {x : Ctx} {n : Nat} {a : AVal} {o u v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .accessor) (hu : Covered p c (field o k u))
    (h : storeOk p c x n a k s = true) : Covered p c (field o k v) := by
  have hb := storeOf_keeps (Or.inr hf)
  have hu := hu.2
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)] at hu ⊢
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true, Bool.or_eq_true, List.isEmpty_iff] at h
  rcases h.2 with h | h
  · obtain ⟨b, hb, _⟩ := hu
    rw [h.1.1] at hb; cases hb
  · exact hv.sub h

theorem storeOk_inherited {x : Ctx} {n : Nat} {a : AVal} {o u v : Value} {k : Key} {s : PlaceId} {q r : ClassId}
    {j : Nat} (hn : Names c a o) (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .accessor)
    (hq : o.chainOf = some q) (hr : r ∈ p.chain q) (hu : Covered p c (field (.proto r j) k u))
    (h : storeOk p c x n a k s = true) : Covered p c (field o k v) := by
  have hb := storeOf_keeps (Or.inr hf)
  have hu := held_inherited (p := p) hq hr hu.2
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)] at hu ⊢
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true, Bool.or_eq_true, List.isEmpty_iff] at h
  rcases h.2 with h | h
  · obtain ⟨b, hb, _⟩ := hu
    rw [h.1.2] at hb; cases hb
  · exact hv.sub h

theorem storeOk_found {x : Ctx} {n : Nat} {a : AVal} {o q v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .accessor) (hq : Covered p c (finds o q))
    (h : storeOk p c x n a k s = true) : Covered p c (field o k v) := by
  have hb := storeOf_keeps (Or.inr hf)
  have hq := finds_name hn hq
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)]
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true, Bool.or_eq_true, List.isEmpty_iff] at h
  rcases h.2 with h | h
  · obtain ⟨b, hb, _⟩ := hq
    rw [h.2] at hb; cases hb
  · exact hv.sub h

theorem coercible_in {S : List AVal} {v : Value} (h : coercible c S = true) (hv : In c S v) :
    Covered p c (coerced v) := by
  obtain ⟨a, ha, hna⟩ := hv
  by_cases hp : v.plain = true
  · exact Or.inl hp
  · refine Or.inr (In.sub ⟨a, List.mem_filter.mpr ⟨ha, ?_⟩, hna⟩ h)
    rw [hna.sort]
    simpa [Value.plain] using hp

/-- What an accepted `assume` lets through is at its place, and it asks for nothing that has no rule. -/
theorem pass_in {x : Ctx} {n : Nat} {d s : PlaceId} {t : Test} {b : Bool} {a : AVal} {v : Value}
    (h : instrOk p c x n (.assume d s t b) = true) (ha : a ∈ c.seen p x s) (hm : mayPass p c x b a t = true)
    (hn : Names c a v) (ht : ∀ q, t ≠ .same q := by nofun) (ht' : ∀ u, t ≠ .value u := by nofun) (hy : t ≠ .truthy := by nofun) :
    In c (c.seen p x d) v := by
  simp only [instrOk, Bool.and_eq_true] at h
  have hp : passed p c x b (c.seen p x s) t = (c.seen p x s).filter (mayPass p c x b · t) := by
    cases t <;> first | rfl | exact absurd rfl (ht _) | exact absurd rfl (ht' _) | exact absurd rfl hy
  exact In.sub ⟨a, by rw [hp]; exact List.mem_filter.mpr ⟨ha, hm⟩, hn⟩ h.2

/-- What a truth value is that is not the other one. -/
theorem unlike_names {a e : AVal} {v w : Value} (ha : Names c a v) (he : Names c e w) (h : v.mayEq w false = true) :
    Names c (a.unlike e) v := by
  have flips : ∀ {s t : String}, a = .prim .bool → e = .const ⟨.bool, t⟩ → (∀ u, (u = "true" ∨ u = "false") → u ≠ t → u = s) →
      Names c (.const ⟨.bool, s⟩) v := by
    intro s t hk hq hs
    subst hk hq
    obtain ⟨⟨hv, hf⟩ | ⟨_, _, hv⟩ | ⟨_, _, _, hv, _⟩, _⟩ := ha
    · obtain ⟨⟨hw, _⟩ | ⟨r, hw, hr⟩ | ⟨_, _, _, hr, _⟩, _⟩ := he
      · cases w <;> simp [Cert.name] at hw
      · cases hr
        subst hw
        cases v with
        | prim x =>
          obtain ⟨xk, xt⟩ := x
          simp only [Cert.name, AVal.prim.injEq] at hv
          subst hv
          have hm : xt = "true" ∨ xt = "false" := by simpa [Value.fine, Prim.made, maySpell] using hf
          have hn : xt ≠ t := by intro hx; subst hx; simp [Value.mayEq] at h
          have := hs xt hm hn
          subst this
          exact ⟨Or.inr (Or.inl ⟨_, rfl, rfl⟩), trivial⟩
        | _ => simp [Cert.name] at hv
      · cases hr
    · cases hv
    · cases hv
  unfold AVal.unlike
  split
  · exact flips rfl rfl fun u hu hn => hu.resolve_right hn
  · exact flips rfl rfl fun u hu hn => hu.resolve_left hn
  · exact ha

theorem meet_names {a e : AVal} {v w : Value} (ha : Names c a v) (he : Names c e w) (h : v.mayEq w true = true) :
    Names c (a.meet e) v := by
  unfold AVal.meet
  split
  · rename_i k q
    split
    · rename_i hk
      obtain ⟨⟨hv, _⟩ | ⟨_, _, hv⟩ | ⟨_, _, _, hv, _⟩, _⟩ := ha
      · obtain ⟨⟨hw, _⟩ | ⟨r, hw, hr⟩ | ⟨_, _, _, hr, _⟩, _⟩ := he
        · cases w <;> simp [Cert.name] at hw
        · cases hr
          cases v with
          | prim x => _
          | _ => simp [Cert.name] at hv
          simp only [Cert.name] at hv
          injection hv with hv
          subst hw
          have hx : x = q := mayEq_same h (hv ▸ hk.2)
          subst hx
          exact ⟨Or.inr (Or.inl ⟨x, rfl, rfl⟩), trivial⟩
        · cases hr
      · cases hv
      · cases hv
    · exact ha
  · rename_i ts q
    split
    · rename_i hk
      obtain ⟨⟨hv, _⟩ | ⟨_, _, hv⟩ | ⟨x, _, hv, _, hm, _⟩, _⟩ := ha
      · cases v <;> simp [Cert.name] at hv
      · cases hv
      · subst hv
        obtain ⟨⟨hw, _⟩ | ⟨r, hw, hr⟩ | ⟨_, _, _, hr, _⟩, _⟩ := he
        · cases w <;> simp [Cert.name] at hw
        · cases hr
          subst hw
          have hx := mayEq_same h (by rw [made_kind hm]; decide)
          subst hx
          exact ⟨Or.inr (Or.inl ⟨x, rfl, rfl⟩), trivial⟩
        · cases hr
    · exact ha
  · exact ha

theorem rule_there {x : Ctx} {n : Nat} {d s : PlaceId} {t : Test} {b : Bool} {a : AVal}
    (h : instrOk p c x n (.assume d s t b) = true) (ha : a ∈ c.seen p x s) : hasRule p c a t = true := by
  simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at h
  exact h.1 a ha

theorem storeOk_length {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .length) (h : storeOk p c x n a k s = true) :
    Covered p c (coerced v) := by
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true] at h
  exact coercible_in h.2.1 hv

theorem in_flat {v : Value} (h : v.flat = true) : In c flatVals v := by
  cases v with
  | undef => exact ⟨.undef, by simp [flatVals], names_undef⟩
  | null => exact ⟨.null, by simp [flatVals], names_null⟩
  | prim q => exact ⟨.prim q.kind, by cases q.kind <;> simp [flatVals], names_prim (by simpa [Value.flat, Value.fine, Value.anyOf] using h)⟩
  | _ => simp [Value.flat] at h

theorem flat_in {v : Value} (h : In c flatVals v) : v.flat = true := by
  obtain ⟨a, ha, hn⟩ := h
  obtain ⟨⟨hn, hf⟩ | ⟨q, _, hq⟩ | ⟨_, _, _, hq, _⟩, _⟩ := hn
  · subst hn
    cases v <;> simp [flatVals, Cert.name] at ha <;> simp [Value.flat, hf]
  · subst hq; simp [flatVals] at ha
  · subst hq; simp [flatVals] at ha

theorem storeOk_flat {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .flat) (h : storeOk p c x n a k s = true) :
    v.flat = true := by
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true] at h
  exact flat_in (hv.sub h.2)

/-- Only of something from outside do the tables' answers say so. -/
theorem store_out {s : VSort} {k : Key} (h : storeOf p s k = .out) : s = .outside := by
  cases s <;> simp only [storeOf] at h <;> try (first | (cases h; done) | (split at h <;> cases h; done) |
    (split at h <;> first | cases h | (split at h <;> first | cases h | (split at h <;> cases h))))
  rfl

theorem store_typed {s : VSort} {k : Key} (h : storeOf p s k = .typedStore) : s.isTyped = true := by
  cases s <;> simp only [storeOf] at h <;> try (first | (cases h; done) | (split at h <;> cases h; done) |
    (split at h <;> first | cases h | (split at h <;> first | cases h | (split at h <;> cases h))))
  rfl

theorem iter_plain {s : VSort} (h : iterOf s = .plain) : s.isTyped = false := by
  unfold iterOf at h
  split at h <;> first | rfl | cases h
theorem iter_typed {s : VSort} (h : iterOf s = .typedIter) : s.isTyped = true := by
  unfold iterOf at h
  split at h <;> first | rfl | cases h

theorem storeOk_out {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .out ∨ storeOf p o.sort k = .typedStore)
    (h : storeOk p c x n a k s = true) : In c (c.outsAt p (takenBy p o.sort)) v := by
  rw [← hn.sort] at hf ⊢
  rcases hf with hf | hf <;> simp only [storeOk, keepsOk, hf, Bool.and_eq_true] at h
  · rw [store_out hf]
    exact at_outs (hv.sub h.2)
  · rw [takenBy, store_typed hf]
    exact hv.sub h.2.1

theorem storeOk_typedField {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .typedStore) (h : storeOk p c x n a k s = true) :
    Covered p c (field o k v) := by
  have hb := storeOf_typed_keeps hf
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)]
  rw [← hn.sort] at hf
  simp only [storeOk, keepsOk, hf, Bool.and_eq_true] at h
  exact hv.sub h.2.2

theorem storeOk_known {x : Ctx} {n : Nat} {a : AVal} {o : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (h : storeOk p c x n a k s = true) : storeOf p o.sort k ≠ .unknown := by
  intro hu
  rw [← hn.sort] at hu
  simp [storeOk, keepsOk, hu] at h

/-- An index that nobody knows more of spells what one of its kind may, and an object what a text may be. -/
theorem any_spells {j : AVal} {x : Value} {k : Key} (hn : Names c j x) (hj : keysOf j = none)
    (h : x.spells k = true) : maySpell (kindOf j) k = true ∧ Followed k := by
  have hs := hn.sort
  obtain ⟨⟨hn, hf⟩ | ⟨_, _, ha⟩ | ⟨q, _, hv, ha, hm, _⟩, _⟩ := hn
  · cases x with
    | undef | null => subst hn; simp [Cert.name, keysOf] at hj
    | prim q =>
      subst hn
      have hb : q.kind ≠ .bool := by intro hb; simp [Cert.name, hb, keysOf] at hj
      simp only [Value.spells, hb, ite_false, decide_eq_true_eq] at h
      subst h
      simp only [Value.fine, Prim.made, Bool.and_eq_true] at hf
      refine ⟨hf.2, ?_⟩
      have := hf.2
      cases hq : q.kind <;> rw [hq] at this hb <;> simp only [maySpell] at this
      · exact ⟨names_no_prototype this, names_no_shared this⟩
      · simpa [Followed] using this
      · exact absurd rfl hb
      · exact ⟨names_no_prototype this, names_no_shared this⟩
      · exact ⟨names_no_prototype this, names_no_shared this⟩
    | _ => subst hn; simp only [Value.spells] at h; exact ⟨h, by simpa [maySpell, Followed] using h⟩
  · subst ha; simp [keysOf] at hj
  · subst hv ha
    have hk := made_kind hm
    simp only [Value.spells, hk, reduceCtorEq, ite_false, decide_eq_true_eq] at h
    subst h
    simp only [Prim.made, hk, decide_true, Bool.true_and] at hm
    exact ⟨hm, names_no_prototype hm, names_no_shared hm⟩

theorem lookup_none {l : List (Key × List AVal)} {k : Key} (h : k ∉ l.map (·.1)) : l.lookup k = none := by
  cases hl : l.lookup k with
  | none => rfl
  | some S =>
    obtain ⟨l1, l2, hlr, _⟩ := List.lookup_eq_some_iff.mp hl
    exact absurd (by simp [hlr]) h

/-- Under a name that is not listed there is nothing special. -/
theorem not_named {a : AVal} {k : Key} (h : k ∉ namesOf p c a) : k ∉ objectMembers ∧
    k ∉ functionMembers ∧ (∀ b ∈ lookedUp p a, (c.fieldsOf b).lookup k = none ∧
      (c.gettersAt b).lookup k = none ∧ (c.settersAt b).lookup k = none) := by
  simp only [namesOf, List.mem_append, not_or, List.mem_flatMap, not_exists, not_and] at h
  refine ⟨h.1.1.1, h.1.1.2, fun b hb => ?_⟩
  have := h.2 b hb
  exact ⟨lookup_none this.1.1, lookup_none this.1.2, lookup_none this.2⟩

theorem member_none {q : ClassId} {k : Key} (hc : k ≠ "constructor") (hm : k ∉ memberNames p q) : p.member q k = none := by
  simp only [memberNames, List.mem_flatMap, not_exists, not_and] at hm
  simp only [Program.member, hc, ite_false, List.findSome?_eq_none_iff]
  intro r hr
  have := hm r hr
  split
  · rename_i cls hcls
    rw [hcls] at this
    simp only [Option.map_eq_none_iff]
    cases hl : cls.members.lookup k with
    | none => rfl
    | some m =>
      obtain ⟨l1, l2, hlr, _⟩ := List.lookup_eq_some_iff.mp hl
      exact absurd (by simp [hlr]) this
  · rfl

theorem not_constructor {a : AVal} {k : Key} (h : k ∉ namesOf p c a) : k ≠ "constructor" := by
  intro hc; have := (not_named h).1; rw [hc] at this; simp [objectMembers] at this

theorem no_member {q : ClassId} {s : Nat} {k : Key} (h : k ∉ namesOf p c (.inst q s)) : p.member q k = none := by
  refine member_none (not_constructor h) ?_
  simp only [namesOf, List.mem_append, not_or] at h
  exact h.1.2.1.1

theorem no_member_proto {q : ClassId} {k : Key} (h : k ∉ namesOf p c (.proto q)) : p.member q k = none := by
  refine member_none (not_constructor h) ?_
  simp only [namesOf, List.mem_append, not_or] at h
  exact h.1.2

theorem not_born {q : ClassId} {s : Nat} {k : Key} (h : k ∉ namesOf p c (.inst q s)) : k ∉ p.bornNames q := by
  simp only [namesOf, List.mem_append, not_or] at h
  exact h.1.2.1.2

theorem not_apart_inst {q : ClassId} {s : Nat} {k : Key} (h : k ∉ namesOf p c (.inst q s)) : k ∉ c.apartOf (.inst q s) := by
  simp only [namesOf, List.mem_append, not_or] at h
  exact h.1.2.2

theorem not_shape {sh : ShapeId} {s : Nat} {k : Key} (h : k ∉ namesOf p c (.obj sh s)) : k ∉ p.shapeNames sh := by
  simp only [namesOf, List.mem_append, not_or] at h
  exact h.1.2.1

theorem not_apart {sh : ShapeId} {s : Nat} {k : Key} (h : k ∉ namesOf p c (.obj sh s)) : k ∉ c.apartOf (.obj sh s) := by
  simp only [namesOf, List.mem_append, not_or] at h
  exact h.1.2.2

theorem flatMap_eq_on {l : List AVal} {f g : AVal → List AVal} (h : ∀ b ∈ l, f b = g b) : l.flatMap f = l.flatMap g := by
  induction l with
  | nil => rfl
  | cons a l ih => simp only [List.flatMap_cons, h a List.mem_cons_self, ih (fun b hb => h b (List.mem_cons_of_mem _ hb))]

/-- What an object of properties gives under such a name is what it may have under every name, or nothing. -/
theorem read_other {a : AVal} {k : Key} (hb : a.sort.bag = true) (h : k ∉ namesOf p c a) :
    readOf p a.sort k = .own ∧ readSet p c a k = some (absent k ++ (lookedUp p a).flatMap fun b =>
      c.elemsOf b ++ (if namesElement k = true then c.numberedOf b else []) ++ c.othersOf b) := by
  obtain ⟨ho, hf, hl⟩ := not_named h
  have hp : k ≠ "__proto__" ∧ k ≠ "constructor" := by
    constructor <;> (intro hc; rw [hc] at ho; simp [objectMembers] at ho)
  have hpr : k ≠ "prototype" := by intro hc; rw [hc] at hf; simp [functionMembers] at hf
  have hq : leadsToPrototype k = false := by
    simp [leadsToPrototype, hpr, hp.1]
  have hu (b : AVal) : Cert.unspelled b k = false := by
    refine followed_spelled fun _ => ⟨hq, ?_⟩
    simp only [objectMembers, List.mem_cons, not_or] at ho
    simp [leadsToShared, sharedNames, ho]
  cases a <;> simp only [AVal.sort, VSort.bag, Bool.false_eq_true] at hb
  · rename_i f x
    have hs : k ∉ ownStatics p f ∧ k ∉ p.givenNames f := by
      simp only [namesOf, List.mem_append, not_or] at h
      exact h.1.2
    have hr : readOf p (.fn f) k = .own := by simp [readOf, hpr, hp.1, hf, ho, hs.1, hs.2]
    refine ⟨hr, ?_⟩
    have := (hl _ List.mem_cons_self).1
    simp [readSet, AVal.sort, VSort.isArr, VSort.keepsOthers, hr, heldOf, lookedUp, Cert.fieldOf, Cert.looseOf, this, inherited, protosAbove, hu,
      Cert.otherAt, Cert.othersOf]
  · rename_i q
    have hst : k ∉ p.staticNames q ∧ ∀ x, x ∈ p.chain q → k ∉ p.staticNames x := by
      simp only [namesOf, List.mem_append, List.mem_flatMap, not_or, not_exists, not_and] at h
      exact h.1.2
    have hr : readOf p (.cls q) k = .own := by
      have : ¬ ∃ x, x ∈ p.chain q ∧ k ∈ p.staticNames x := fun ⟨x, hx, hk⟩ => hst.2 x hx hk
      simp [readOf, hpr, hq, hf, ho, hst.1, this]
    refine ⟨hr, ?_⟩
    have hs : ∀ b ∈ classesUp p q, c.fieldOf b k = c.elemsOf b ++ (if namesElement k = true then c.numberedOf b else []) ++ c.othersOf b := by
      intro b hb
      have hne : b.sort.isArr = false := by
        simp only [classesUp, List.mem_cons, List.mem_map] at hb
        rcases hb with hb | ⟨_, _, hb⟩ <;> subst hb <;> simp [AVal.sort, VSort.isArr]
      have hno : b.sort.keepsOthers = false := by
        simp only [classesUp, List.mem_cons, List.mem_map] at hb
        rcases hb with hb | ⟨_, _, hb⟩ <;> subst hb <;> simp [AVal.sort, VSort.keepsOthers]
      simp [Cert.fieldOf, Cert.looseOf, (hl b hb).1, hne, hu, others_none hno, others_nothing hno]
    simp only [readSet, AVal.sort, hr, heldOf, lookedUp, List.flatMap_def,
      List.map_congr_left hs, inherited, protosAbove, List.map_nil, List.flatten_nil, List.append_nil]
  · rename_i q s
    have hm := no_member h
    have hr : readOf p (.inst q) k = .own := by simp [readOf, hm, hp.1, hp.2, ho, not_born h]
    refine ⟨hr, ?_⟩
    have hs := flatMap_eq_on (l := lookedUp p (.inst q s)) (f := (c.fieldOf · k))
        (g := fun b => c.elemsOf b ++ (if namesElement k = true then c.numberedOf b else []) ++ c.othersOf b) fun b hb => by
      have hne : b.sort.isArr = false := by
        simp only [lookedUp, List.mem_cons, List.mem_map] at hb
        rcases hb with hb | ⟨_, _, hb⟩ <;> subst hb <;> simp [AVal.sort, VSort.isArr]
      have hno : c.otherAt b k = c.othersOf b := by
        simp only [lookedUp, List.mem_cons, List.mem_map] at hb
        rcases hb with hb | ⟨_, _, hb⟩ <;> subst hb
        · exact others_at (not_apart_inst h) (hu _)
        · rw [others_none (by simp [AVal.sort, VSort.keepsOthers]), others_nothing (by simp [AVal.sort, VSort.keepsOthers])]
      simp [Cert.fieldOf, Cert.looseOf, (hl b hb).1, hne, hu, hno]
    simp only [lookedUp, List.flatMap_cons] at hs
    simp only [readSet, AVal.sort, hr, heldOf, inherited, protosAbove, lookedUp, List.flatMap_cons, hs]
  · rename_i q
    have hm := no_member_proto h
    have hr : readOf p (.proto q) k = .own := by simp [readOf, hm, hp.1, hp.2, ho]
    refine ⟨hr, ?_⟩
    have hs := flatMap_eq_on (l := lookedUp p (.proto q)) (f := (c.fieldOf · k))
        (g := fun b => c.elemsOf b ++ (if namesElement k = true then c.numberedOf b else []) ++ c.othersOf b) fun b hb => by
      have hne : b.sort.isArr = false := by
        simp only [lookedUp, List.mem_cons, List.mem_map] at hb
        rcases hb with hb | ⟨_, _, hb⟩ <;> subst hb <;> simp [AVal.sort, VSort.isArr]
      have hno : b.sort.keepsOthers = false := by
        simp only [lookedUp, List.mem_cons, List.mem_map] at hb
        rcases hb with hb | ⟨_, _, hb⟩ <;> subst hb <;> simp [AVal.sort, VSort.keepsOthers]
      simp [Cert.fieldOf, Cert.looseOf, (hl b hb).1, hne, hu, others_none hno, others_nothing hno]
    simp only [lookedUp, List.flatMap_cons] at hs
    simp only [readSet, AVal.sort, hr, heldOf, inherited, protosAbove, lookedUp, List.flatMap_cons, hs]
  · rename_i sh s
    have hr : readOf p (.obj sh) k = .own := by simp [readOf, hp.1, ho, not_shape h]
    refine ⟨hr, ?_⟩
    have := (hl _ List.mem_cons_self).1
    simp [readSet, AVal.sort, VSort.isArr, hr, heldOf, lookedUp, Cert.fieldOf, Cert.looseOf, this, inherited, protosAbove, hu, Cert.otherAt,
      not_apart h]

/-- Under a name at which it may not be said to have an accessor there is none but those that may be under any. -/
theorem calls_other {a : AVal} {k : Key} (h : k ∉ callNames p c a) :
    (∀ f ∈ gettersOf p c a k, f ∈ gettersOf p c a "0") ∧
    (∀ f ∈ settersOf p c a k, f ∈ settersOf p c a "0") := by
  simp only [callNames, List.mem_cons, List.mem_append, not_or, List.mem_flatMap, not_exists, not_and] at h
  obtain ⟨hc, hm, hl⟩ := h
  have get (b) (hb : b ∈ lookedUp p a) (f) (hf : f ∈ c.getterAt b k) : f ∈ c.getterAt b "0" :=
    under_other (lookup_none (hl b hb).1) hf
  have set (b) (hb : b ∈ lookedUp p a) (f) (hf : f ∈ c.setterAt b k) : f ∈ c.setterAt b "0" :=
    under_other (lookup_none (hl b hb).2) hf
  have up {q : ClassId} (hm : p.member q k = none) (hu : ∀ b ∈ (p.chain q).map AVal.proto, b ∈ lookedUp p a)
      (ha : a ∈ lookedUp p a) :
      (∀ f ∈ madeBy c (p.getter q k) ++ c.getterAt a k ++ ((p.chain q).map AVal.proto).flatMap (c.getterAt · k),
        f ∈ madeBy c (p.getter q "0") ++ c.getterAt a "0" ++ ((p.chain q).map AVal.proto).flatMap (c.getterAt · "0")) ∧
      (∀ f ∈ madeBy c (p.setter q k) ++ c.setterAt a k ++ ((p.chain q).map AVal.proto).flatMap (c.setterAt · k),
        f ∈ madeBy c (p.setter q "0") ++ c.setterAt a "0" ++ ((p.chain q).map AVal.proto).flatMap (c.setterAt · "0")) := by
    have hg : p.getter q k = none := by simp [Program.getter, hm]
    have hs : p.setter q k = none := by simp [Program.setter, hm]
    constructor <;> intro f hf <;>
      simp only [hg, hs, madeBy, List.nil_append, List.mem_append, List.mem_flatMap] at hf ⊢ <;>
      rcases hf with hf | ⟨b, hb, hf⟩
    · exact Or.inl (Or.inr (get a ha f hf))
    · exact Or.inr ⟨b, hb, get b (hu b hb) f hf⟩
    · exact Or.inl (Or.inr (set a ha f hf))
    · exact Or.inr ⟨b, hb, set b (hu b hb) f hf⟩
  cases a with
  | inst q s => exact up (member_none hc hm) (fun b hb => List.mem_cons_of_mem _ hb) List.mem_cons_self
  | proto q => exact up (member_none hc hm) (fun b hb => List.mem_cons_of_mem _ hb) List.mem_cons_self
  | cls q =>
    simp only [gettersOf, settersOf, List.mem_flatMap]
    exact ⟨fun f ⟨b, hb, hf⟩ => ⟨b, hb, get b hb f hf⟩, fun f ⟨b, hb, hf⟩ => ⟨b, hb, set b hb f hf⟩⟩
  | _ => exact ⟨get _ List.mem_cons_self, set _ List.mem_cons_self⟩

/-- Under such a name only the library's own things have one another. -/
theorem shared_answer {a b : AVal} {k : Key} (hk : Followed k) (h : b ∈ answer p c a ++ sharedOf p a k) : b ∈ answer p c a := by
  refine (List.mem_append.mp h).elim id fun h => ?_
  unfold sharedOf at h
  split at h
  · rename_i hs
    have ha : a.sort = .shared := by
      unfold sharedAt at hs
      split at hs <;> simp only [hk.2, Bool.or_false, decide_eq_true_eq, Bool.false_eq_true] at hs <;> exact hs
    rw [List.mem_singleton.mp h]
    simp [answer, ha, sharedVals]
  · cases h

/-- What is no object of properties, no array and no external typed value gives only what the library has. -/
theorem read_plain {a : AVal} {k : Key} (hb : a.sort.bag = false) (ha : a.sort.isArr = false) (ht : a.sort.isTyped = false)
    (hk : Followed k) :
    readOf p a.sort k ≠ .unknown ∧
      ∀ S, readSet p c a k = some S → ∀ b ∈ S, b ∈ answer p c a ∨ (a.sort = .nums ∧ b ∈ c.fieldOf a k) ∨ (a.sort = .nums ∧ b ∈ c.comes p) := by
  have hr : readOf p a.sort k = .num ∨ readOf p a.sort k = .size ∨ readOf p a.sort k = .absent ∨ readOf p a.sort k = .plain ∨
      readOf p a.sort k = .throws ∨ (a.sort = .nums ∧ readOf p a.sort k = .born) ∨ (a.sort = .nums ∧ readOf p a.sort k = .own) := by
    cases a <;> simp only [AVal.sort, VSort.bag, VSort.isArr, VSort.isTyped, Bool.true_eq_false] at hb ha ht <;>
      simp only [AVal.sort, readOf] <;> (repeat' split) <;>
      first | (simp; done) | (rename_i h; subst h; exact absurd hk.1 (by decide))
  refine ⟨by rcases hr with h | h | h | h | h | ⟨_, h⟩ | ⟨_, h⟩ <;> simp [h], fun S hS b hb => ?_⟩
  rcases hr with h | h | h | h | h | ⟨hsn, h⟩ | ⟨hsn, h⟩ <;> simp only [readSet, h, Option.some.injEq] at hS <;> subst hS
  · simp only [List.mem_cons, List.not_mem_nil, or_false] at hb
    subst hb; exact Or.inl (answer_flat (by simp [foreignVals, flatVals]))
  · simp only [List.mem_cons, List.not_mem_nil, or_false] at hb
    rcases hb with hb | hb <;> subst hb <;> exact Or.inl (answer_flat (by simp [foreignVals, flatVals]))
  · simp only [List.mem_cons, List.not_mem_nil, or_false] at hb
    subst hb; exact Or.inl (answer_flat (by simp [foreignVals, flatVals]))
  · refine (List.mem_append.mp hb).imp (shared_answer hk) fun hb => ?_
    unfold givenTo at hb
    split at hb
    · rename_i hs; exact Or.inr ⟨hs.1, hb⟩
    · cases hb
  · cases hb
  · cases a <;> simp only [AVal.sort, reduceCtorEq] at hsn
    simp only [heldOf, inherited, protosAbove, List.flatMap_nil, List.append_nil] at hb
    split at hb
    · rcases List.mem_cons.mp hb with rfl | hb
      · exact Or.inl (answer_flat (by simp [foreignVals, flatVals]))
      · exact Or.inr (Or.inl ⟨rfl, hb⟩)
    · exact Or.inr (Or.inl ⟨rfl, hb⟩)
  · cases a <;> simp only [AVal.sort, reduceCtorEq] at hsn
    simp only [heldOf, inherited, protosAbove, List.flatMap_nil, List.append_nil] at hb
    rcases (List.mem_append.mp hb).imp mem_absent id with rfl | hb
    · exact Or.inl (answer_flat (by simp [foreignVals, flatVals]))
    · exact Or.inr (Or.inl ⟨rfl, hb⟩)

/-- What reading a typed external object under a key spelled by `w` gives is covered by `typedAnyReadVals`. -/
theorem propRead_sub_anyRead (fuel : Nat) {tid : TypeId} {w : PKind} {k : Key} (hw : maySpell w k = true) :
    ∀ ts, anyReadFrom p fuel tid w = some ts →
      match propReadFrom p fuel tid k with
      | .known _ pt => pt ∈ ts
      | .absent => True
      | .num | .size | .any => False := by
  induction fuel generalizing tid with
  | zero => intro ts h; simp [anyReadFrom] at h
  | succ fuel ih =>
    intro ts h
    unfold anyReadFrom at h
    unfold propReadFrom
    cases hty : p.tyOf tid
    case arr elem =>
      simp only [hty] at h ⊢
      split at h
      · rename_i hnum
        cases h
        have hne : namesElement k = true := by rcases hnum with rfl | rfl | rfl <;> simpa [maySpell] using hw
        have hnl : k ≠ "length" := by intro hc; subst hc; simp [namesElement] at hne
        simp [hnl, hne]
      · cases h
    case tuple elems rest =>
      simp only [hty] at h ⊢
      split at h
      · rename_i hnum
        cases h
        have hne : namesElement k = true := by rcases hnum with rfl | rfl | rfl <;> simpa [maySpell] using hw
        have hnl : k ≠ "length" := by intro hc; subst hc; simp [namesElement] at hne
        simp only [hnl, ite_false]
        by_cases hi : isIndex k = true
        · simp only [hi, ite_true]
          cases hnat : String.toNat? k with
          | none => trivial
          | some i =>
            simp only
            cases he : elems[i]? with
            | some t => simp only; exact List.mem_append_left _ (List.mem_of_getElem? he)
            | none =>
              simp only
              cases rest with
              | none => trivial
              | some r => exact List.mem_append_right _ (by simp)
        · simp [hi, hne]
      · cases h
    case obj props idx =>
      simp only [hty] at h ⊢
      cases idx with
      | none => simp at h
      | some it =>
        simp only [Option.some.injEq] at h
        subst h
        cases hl : props.lookup k with
        | none => exact List.mem_cons_self
        | some optpt =>
          obtain ⟨l1, l2, hlr, _⟩ := List.lookup_eq_some_iff.mp hl
          exact List.mem_cons_of_mem _ (List.mem_map.mpr ⟨(k, optpt), by simp [hlr], rfl⟩)
    case cls cs sh =>
      simp only [hty] at h ⊢
      cases sh with
      | none => simp at h
      | some s => exact ih ts h
    case inter us =>
      simp only [hty] at h ⊢
      cases us with
      | nil => cases h
      | cons t rest =>
        have ht := ih ts h
        simp only [List.findSome?_cons]
        cases hr : propReadFrom p fuel t k <;> simp only [hr] at ht ⊢
        case known => simpa using ht
        case absent => simp
        all_goals exact ht.elim
    all_goals (simp only [hty] at h; cases h)

theorem propRead_in_allPropTys (fuel : Nat) {tid : TypeId} {k : Key} {opt : Bool} {pt : TypeId}
    (h : propReadFrom p fuel tid k = .known opt pt) : pt ∈ allPropTysFrom p fuel tid := by
  induction fuel generalizing tid with
  | zero => simp [propReadFrom] at h
  | succ fuel ih =>
    unfold propReadFrom at h
    unfold allPropTysFrom
    cases hty : p.tyOf tid
    case arr elem =>
      simp only [hty] at h ⊢
      split at h; cases h; split at h; cases h; simp; cases h
    case tuple elems rest =>
      simp only [hty] at h ⊢
      split at h
      · cases h
      · split at h
        · split at h
          · split at h
            · rename_i hi; cases h; exact List.mem_append_left _ (List.mem_of_getElem? hi)
            · split at h
              · cases h; exact List.mem_append_right _ (by simp)
              · cases h
          · cases h
        · split at h <;> cases h
    case obj props idx =>
      simp only [hty] at h ⊢
      cases hl : props.lookup k with
      | some optpt =>
        rw [hl] at h; cases h
        obtain ⟨l1, l2, hlr, _⟩ := List.lookup_eq_some_iff.mp hl
        exact List.mem_append_left _ (List.mem_map.mpr ⟨(k, optpt), by simp [hlr], rfl⟩)
      | none =>
        rw [hl] at h
        cases idx with
        | some it => cases h; exact List.mem_append_right _ (by simp)
        | none => cases h
    case cls cs sh =>
      simp only [hty] at h ⊢
      cases sh with
      | none => cases h
      | some s => exact ih h
    case inter ts =>
      simp only [hty] at h ⊢
      generalize hf : ts.findSome? (fun t => match propReadFrom p fuel t k with | .any => none | r => some r) = res at h
      cases res with
      | none => cases h
      | some r =>
        simp only [Option.getD_some] at h; subst h
        obtain ⟨t, ht, hrt⟩ := List.exists_of_findSome?_eq_some hf
        cases hr : propReadFrom p fuel t k <;> rw [hr] at hrt <;> simp only [Option.some.injEq, reduceCtorEq] at hrt
        cases hrt
        exact List.mem_flatMap.mpr ⟨t, ht, ih hr⟩
    all_goals (simp only [hty] at h; cases h)

theorem typedRead_sub_anyRead {tid : TypeId} {w : PKind} {k : Key} (hw : maySpell w k = true) :
    ∀ b ∈ typedReadVals p c tid k, b ∈ typedAnyReadVals p c tid w := by
  intro b hb
  unfold typedAnyReadVals
  cases ha : anyRead p tid w with
  | none =>
    unfold typedReadVals at hb
    cases hp : propRead p tid k with
    | known opt pt =>
      rw [hp] at hb
      rcases List.mem_append.mp hb with hopt | hinh
      · split at hopt
        · rw [List.mem_singleton.mp hopt]
          exact List.mem_append_left _ (List.mem_append_left _ (by simp [foreignVals, flatVals]))
        · cases hopt
      · exact List.mem_append_right _ (List.mem_flatMap.mpr ⟨pt, propRead_in_allPropTys (p.types.size + 1) hp, hinh⟩)
    | num =>
      rw [hp] at hb
      rw [List.mem_singleton.mp hb]
      exact List.mem_append_left _ (List.mem_append_left _ (by simp [foreignVals, flatVals]))
    | size =>
      rw [hp] at hb
      simp only [List.mem_cons, List.not_mem_nil, or_false] at hb
      rcases hb with rfl | rfl <;> exact List.mem_append_left _ (List.mem_append_left _ (by simp [foreignVals, flatVals]))
    | absent =>
      rw [hp] at hb
      rw [List.mem_singleton.mp hb]
      exact List.mem_append_left _ (List.mem_append_left _ (by simp [foreignVals, flatVals]))
    | any => exact List.mem_append_left _ (by simpa [hp] using hb)
  | some ts =>
    have hsub := propRead_sub_anyRead (p.types.size + 1) hw ts ha
    unfold typedReadVals at hb
    cases hp : propRead p tid k
    · rename_i opt pt
      rw [hp] at hb
      simp only [propRead] at hp; rw [hp] at hsub
      rcases List.mem_append.mp hb with hopt | hinh
      · split at hopt
        · rw [List.mem_singleton.mp hopt]; exact List.mem_cons_self
        · cases hopt
      · exact List.mem_cons_of_mem _ (List.mem_flatMap.mpr ⟨pt, hsub, hinh⟩)
    · simp only [propRead] at hp; rw [hp] at hsub; exact hsub.elim
    · simp only [propRead] at hp; rw [hp] at hsub; exact hsub.elim
    · rw [hp] at hb; rw [List.mem_singleton.mp hb]; exact List.mem_cons_self
    · simp only [propRead] at hp; rw [hp] at hsub; exact hsub.elim

theorem read_typed {tid : TypeId} {w : PKind} {k : Key} (hw : maySpell w k = true) (hk : Followed k) :
    readOf p (.typed tid) k ≠ .unknown ∧
      ∀ S, readSet p c (.typed tid) k = some S → ∀ b ∈ S, b ∈ typedAnyReadVals p c tid w ∨ b ∈ c.fieldOf (.typed tid) k := by
  have hp : k ≠ "__proto__" := followed_proto hk
  have hr : readOf p (.typed tid) k = .typedRead := by simp [readOf, hp]
  refine ⟨by simp [hr], fun S hS b hb => ?_⟩
  simp only [readSet, AVal.sort, hr, Option.some.injEq] at hS
  subst hS
  have hs : sharedOf p (.typed tid) k = [] := by simp [sharedOf, sharedAt, AVal.sort, hr, hk.2]
  rw [hs, List.append_nil] at hb
  rcases List.mem_append.mp hb with hb | hb
  · exact (List.mem_append.mp hb).imp (typedRead_sub_anyRead hw b) id
  · -- (under a name that nobody knows there may be nothing as it is)
    left
    unfold typedLost at hb
    split at hb
    · split at hb
      · rw [List.mem_singleton.mp hb]
        unfold typedAnyReadVals
        split
        · exact List.mem_cons_self
        · exact List.mem_append_left _ (List.mem_append_left _ (by simp [foreignVals, flatVals]))
      · cases hb
    · cases hb

/-- And an array that, or one of its elements. -/
theorem read_arr {a : AVal} {k : Key} (ha : a.sort.isArr = true) (hk : Followed k) :
    readOf p a.sort k ≠ .unknown ∧
      ∀ S, readSet p c a k = some S → ∀ b ∈ S, b ∈ answer p c a ∨ b ∈ c.fieldOf a k := by
  cases a <;> simp only [AVal.sort, VSort.isArr, Bool.false_eq_true] at ha
  rename_i len sh s
  have hr : readOf p (.arr len sh) k = .own ∨ readOf p (.arr len sh) k = .born ∨ readOf p (.arr len sh) k = .num ∨ readOf p (.arr len sh) k = .static := by
    have hp : k ≠ "__proto__" := by intro hc; have := hk.1; simp [hc, leadsToPrototype] at this
    simp only [readOf, hp, ite_false]
    (repeat' split) <;> simp
  refine ⟨by rcases hr with h | h | h | h <;> simp [AVal.sort, h], fun S hS b hb => ?_⟩
  rcases hr with h | h | h | h <;> simp only [readSet, AVal.sort, h, Option.some.injEq] at hS <;> subst hS
  · simp only [heldOf, inherited, protosAbove, List.flatMap_nil, List.append_nil, List.mem_append] at hb
    exact hb.imp (fun h => by rw [mem_absent h]; exact answer_flat (by simp [foreignVals, flatVals])) id
  · split at hb
    · simp only [heldOf, inherited, protosAbove, List.flatMap_nil, List.append_nil, List.mem_cons] at hb
      exact hb.imp (fun h => by subst h; exact answer_flat (by simp [foreignVals, flatVals])) id
    · exact Or.inr hb
  · simp only [List.mem_cons, List.not_mem_nil, or_false] at hb
    subst hb; exact Or.inl (answer_flat (by simp [foreignVals, flatVals]))
  · have hs : sharedOf p (.arr len sh s) k = [] := by simp only [sharedOf, sharedAt, AVal.sort, h, hk.2]; simp
    rw [hs, List.append_nil] at hb
    exact (List.mem_append.mp hb).imp answer_flat id

/-- All that it gives itself under such a name is there. -/
theorem anyIn_read {a : AVal} {w : PKind} {k : Key} {D : List AVal} (hb : a.sort.bag = true ∨ a = .null)
    (hk : maySpell w k = true) (h : anyIn p c a w D = true) :
    ∃ S, readSet p c a k = some S ∧ ∀ v, In c S v → In c D v := by
  simp only [anyIn, Bool.and_eq_true] at h
  have part := fun T hT => List.all_eq_true.mp h.2 T (distinct_mem (List.mem_append.mpr hT))
  by_cases hm : k ∈ namesOf p c a
  · have hm : readParts p c a k ∈ ((namesOf p c a).filter (maySpell w)).map (readParts p c a) :=
      List.mem_map.mpr ⟨k, List.mem_filter.mpr ⟨hm, hk⟩, rfl⟩
    obtain ⟨P, hP⟩ := Option.isSome_iff_exists.mp (List.all_eq_true.mp h.1.2 _ hm)
    obtain ⟨S, hS, hin⟩ := readParts_mem hP
    refine ⟨S, hS, fun v ⟨b, hb, hn⟩ => ?_⟩
    obtain ⟨T, hT, hbT⟩ := hin b hb
    exact In.sub ⟨b, hbT, hn⟩ (part T (Or.inl (List.mem_flatMap.mpr ⟨_, hm, by rw [hP]; exact hT⟩)))
  · rcases hb with hb | hb
    · refine ⟨_, (read_other hb hm).2, fun v ⟨x, hx, hn⟩ => ?_⟩
      rcases (List.mem_append.mp hx).imp mem_absent id with hx | hx
      · subst hx; exact contains_in h.1.1 hn
      · obtain ⟨e, he, hx⟩ := List.mem_flatMap.mp hx
        rcases List.mem_append.mp hx with hx | hx
        case inr => exact In.sub ⟨x, hx, hn⟩ (part _ (Or.inr (List.mem_flatMap.mpr
          ⟨e, he, List.mem_cons_of_mem _ (List.mem_cons_of_mem _ List.mem_cons_self)⟩)))
        rcases List.mem_append.mp hx with hx | hx
        · exact In.sub ⟨x, hx, hn⟩ (part _ (Or.inr (List.mem_flatMap.mpr ⟨e, he, List.mem_cons_self⟩)))
        · split at hx
          · exact In.sub ⟨x, hx, hn⟩
              (part _ (Or.inr (List.mem_flatMap.mpr ⟨e, he, List.mem_cons_of_mem _ List.mem_cons_self⟩)))
          · cases hx
    · subst hb; exact ⟨[], rfl, fun v ⟨x, hx, _⟩ => by cases hx⟩

theorem anysOk_in (ha : anysOk p c = true) {a : AVal} {S : List AVal} (h : c.anysOf a = some S) :
    a.sort.bag = true ∧ anyIn p c a .str S = true := by
  simp only [anysOk, List.all_eq_true, Bool.and_eq_true] at ha
  exact ha _ (Std.HashMap.mem_toList_iff_getElem?_eq_some.mpr h)

theorem anyOk_read (ha : anysOk p c = true) {a : AVal} {w : PKind} {k : Key} {D : List AVal}
    (hb : a.sort.bag = true ∨ a = .null) (hk : maySpell w k = true) (h : anyOk p c a w D = true) :
    ∃ S, readSet p c a k = some S ∧ ∀ v, In c S v → In c D v := by
  unfold anyOk at h
  split at h
  · rename_i S hS
    obtain ⟨T, hT, hv⟩ := anyIn_read hb hk (anysOk_in ha hS).2
    exact ⟨T, hT, fun v hv' => (hv v hv').sub h⟩
  · exact anyIn_read hb hk h

theorem anyOk_undef (ha : anysOk p c = true) {a : AVal} {w : PKind} {D : List AVal} {v : Value} (hn : Names c .undef v)
    (h : anyOk p c a w D = true) : In c D v := by
  have {S} {w} (h : anyIn p c a w S = true) : In c S v := by
    simp only [anyIn, Bool.and_eq_true] at h
    exact contains_in h.1.1 hn
  unfold anyOk at h
  split at h
  · rename_i S hS
    exact (this (anysOk_in ha hS).2).sub h
  · exact this h

/-- So is what it gives with all that it finds. -/
theorem getAny_read (hl : linksOk p c = true) (ha : anysOk p c = true) {x : Ctx} {n : Nat} {a : AVal} {w : PKind} {k : Key}
    {d : PlaceId} (hb : a.sort.bag = true) (hk : maySpell w k = true) (h : getAnyOk p c x n a w d = true) :
    ∃ S, readAll p c a k = some S ∧ ∀ v, In c S v → In c (c.seen p x d) v := by
  simp only [getAnyOk, hb, ite_true, List.all_eq_true, Bool.and_eq_true] at h
  have each : ∀ b ∈ a :: found p c a, ∃ S, readSet p c b k = some S ∧ ∀ v, In c S v → In c (c.seen p x d) v := by
    intro b hm
    refine anyOk_read ha ?_ hk (h b hm).1
    rcases List.mem_cons.mp hm with hm | hm
    · subst hm; exact Or.inl hb
    · exact (found_ok hl hm).2.1
  unfold readAll
  split
  · exact each a List.mem_cons_self
  · rw [ite_eq_left (List.all_eq_true.mpr fun b hb => by obtain ⟨S, hS, _⟩ := each b hb; simp [hS])]
    refine ⟨_, rfl, fun v ⟨y, hy, hn⟩ => ?_⟩
    rcases (List.mem_append.mp hy).imp mem_absent id with hy | hy
    · subst hy; exact anyOk_undef ha hn (h a List.mem_cons_self).1
    · obtain ⟨b, hb, hy⟩ := List.mem_flatMap.mp hy
      obtain ⟨S, hS, hv⟩ := each b hb
      rw [hS] at hy
      exact hv v ⟨y, hy, hn⟩

/-- And its accessors under such a name run, and those of what it finds. -/
theorem callsAny_call {fs : AVal → Key → List AVal} {x : Ctx} {n : Nat} {a b f : AVal} {w : PKind} {k : Key} {args : Args}
    {d : Option PlaceId} (hk : maySpell w k = true) (ho : k ∉ callNames p c b → ∀ f ∈ fs b k, f ∈ fs b "0") (hf : f ∈ fs b k)
    (h : callsAny p c x n fs a b w args d = true) : ∃ T, f ∈ T ∧ callsOk p c x (some n) T a args d = true := by
  simp only [callsAny, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at h
  by_cases hm : k ∈ callNames p c b
  · exact ⟨_, hf, (h.2 k hm).resolve_left (by simp [hk])⟩
  · exact ⟨_, ho hm f hf, h.1⟩

/-- What is gone through once for many reads of this kind holds of each. -/
theorem getAnyEach_one {x : Ctx} {n : Nat} {S : List AVal} {w : PKind} {d : PlaceId} (h : getAnyEach p c x n S w d = true)
    {a : AVal} (ha : a ∈ S) (hb : a.sort.bag = true) : getAnyOk p c x n a w d = true := by
  unfold getAnyEach at h
  simp only [Bool.and_eq_true] at h
  have there : ∀ b ∈ a :: found p c a, b ∈ (Std.HashSet.ofList (S.flatMap fun a => a :: found p c a)).toList := fun b hm =>
    Std.HashSet.mem_toList.mpr (Std.HashSet.mem_ofList.mpr
      (List.contains_iff_mem.mpr (List.mem_flatMap.mpr ⟨a, ha, hm⟩)))
  unfold getAnyOk
  rw [ite_eq_left hb]
  refine List.all_eq_true.mpr fun b hm => ?_
  rw [Bool.and_eq_true]
  refine ⟨List.all_eq_true.mp h.1 b (there b hm), ?_⟩
  by_cases hq : (!(gettersOf p c b "0").isEmpty ||
      (callNames p c b).any fun k => maySpell w k && !(gettersOf p c b k).isEmpty) = true
  · have hm' : b ∈ (Std.HashSet.ofList (S.flatMap fun a => a :: found p c a)).toList.filter fun b =>
        !(gettersOf p c b "0").isEmpty || (callNames p c b).any fun k => maySpell w k && !(gettersOf p c b k).isEmpty :=
      List.mem_filter.mpr ⟨there b hm, hq⟩
    rcases Bool.or_eq_true _ _ ▸ h.2 with he | he
    · rw [List.isEmpty_iff.mp he] at hm'; cases hm'
    · have := List.all_eq_true.mp (List.all_eq_true.mp he a ha) b hm
      rwa [List.contains_iff_mem.mpr hm', Bool.not_true, Bool.false_or] at this
  · simp only [Bool.or_eq_true, Bool.not_eq_true', not_or, Bool.not_eq_false, List.any_eq_true, Bool.and_eq_true,
      not_exists, not_and, List.isEmpty_iff] at hq
    simp only [callsAny, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true']
    refine ⟨by rw [hq.1]; rfl, fun k hk => ?_⟩
    by_cases hw : maySpell w k = true
    · exact Or.inr (by rw [hq.2 k hk hw]; rfl)
    · exact Or.inl (by simpa using hw)

theorem anyKinds_one {x : Ctx} {n : Nat} {S T : List AVal} {d : PlaceId} {a : AVal} {w : PKind} (ha : a ∈ S)
    (h : (a.sort.bag && (anyKinds p c x n S T d).contains w || getAnyOk p c x n a w d) = true) :
    getAnyOk p c x n a w d = true := by
  rw [Bool.or_eq_true, Bool.and_eq_true] at h
  rcases h with ⟨hb, hw⟩ | h
  · have hw := List.contains_iff_mem.mp hw
    unfold anyKinds at hw
    simp only at hw
    split at hw
    · cases hw
    · have := (List.mem_filter.mp hw).2
      rw [Bool.and_eq_true] at this
      exact getAnyEach_one this.2 (List.mem_filter.mpr ⟨ha, hb⟩) hb
  · exact h

theorem getAny_in (hl : linksOk p c = true) (ha : anysOk p c = true) {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {w : PKind}
    {k : Key} {d : PlaceId} (hn : Names c a o) (hk : maySpell w k = true ∧ Followed k)
    (hr : ∀ a, Names c a o → ∀ S, readAll p c a k = some S → In c S v) (h : getAnyOk p c x n a w d = true) :
    In c (c.seen p x d) v := by
  by_cases hb : a.sort.bag = true
  · obtain ⟨S, hS, hv⟩ := getAny_read hl ha hb hk.1 h
    exact hv v (hr a hn S hS)
  · simp only [getAnyOk, hb, Bool.false_eq_true, ite_false] at h
    have hr : ∀ S, readSet p c a k = some S → In c S v := fun S hS =>
      hr a hn S (by rw [readAll_plain hl (by simpa using hb)]; exact hS)
    by_cases ht : a.sort.isTyped = true
    · cases a <;> simp only [AVal.sort, VSort.isTyped, Bool.false_eq_true] at ht
      rename_i tid
      simp only [Bool.and_eq_true] at h
      have hrt := read_typed (p := p) (c := c) (tid := tid) hk.1 hk.2
      cases hs : readSet p c (.typed tid) k with
      | none =>
        have hne := hrt.1
        simp only [readSet, AVal.sort] at hs
        split at hs <;> simp at hs
        exact absurd (by assumption) hne
      | some S =>
        obtain ⟨b, hbm, hbn⟩ := hr S hs
        rcases hrt.2 S hs b hbm with hf | hf
        · exact In.sub ⟨b, hf, hbn⟩ h.2
        · obtain ⟨T, hT, hv⟩ := every_in h.1 ⟨b, hf, hbn⟩
          exact hv.sub hT
    · have hnotyped : ∀ tid, a ≠ .typed tid := fun tid he => by subst he; exact ht rfl
      have h' : (!(a.sort.isArr || a.sort == .nums) || everyValue c a (sub · (c.seen p x d))) = true ∧
          (a.sort != .nums || sub (c.comes p) (c.seen p x d)) = true ∧ sub (answer p c a) (c.seen p x d) = true := by
        cases a <;> simp only [Bool.and_eq_true] at h
        case typed tid => exact absurd rfl (hnotyped tid)
        all_goals exact ⟨h.1.1, h.1.2, h.2⟩
      have none_not : ∀ {r : Prop}, readOf p a.sort k ≠ .unknown → readSet p c a k = none → r := by
        intro r hne hs
        simp only [readSet] at hs
        split at hs <;> simp at hs
        · rename_i htr
          cases ha' : a with
          | typed tid => exact absurd ha' (hnotyped tid)
          | _ => simp [ha', AVal.sort, readOf] at htr; try ((repeat' split at htr) <;> cases htr)
        · contradiction
      cases hs : readSet p c a k with
      | none =>
        by_cases ha : a.sort.isArr = true
        · exact none_not (read_arr (p := p) (c := c) ha hk.2).1 hs
        · exact none_not (read_plain (p := p) (c := c) (by simpa using hb) (by simpa using ha) (by simpa using ht) hk.2).1 hs
      | some S =>
        obtain ⟨b, hbm, hbn⟩ := hr S hs
        by_cases ha : a.sort.isArr = true
        · rcases (read_arr (p := p) (c := c) ha hk.2).2 S hs b hbm with hf | hf
          · exact In.sub ⟨b, hf, hbn⟩ h'.2.2
          · obtain ⟨T, hT, hv⟩ := every_in (by simpa [ha] using h'.1) ⟨b, hf, hbn⟩
            exact hv.sub hT
        · rcases (read_plain (p := p) (c := c) (by simpa using hb) (by simpa using ha) (by simpa using ht) hk.2).2 S hs b hbm with hf | ⟨hsn, hf⟩ | ⟨hsn, hf⟩
          · exact In.sub ⟨b, hf, hbn⟩ h'.2.2
          · obtain ⟨T, hT, hv⟩ := every_in (by simpa [hsn] using h'.1) ⟨b, hf, hbn⟩
            exact hv.sub hT
          · exact In.sub ⟨b, hf, hbn⟩ (by simpa [hsn] using h'.2.1)

theorem getAny_known (hl : linksOk p c = true) (ha : anysOk p c = true) {x : Ctx} {n : Nat} {a : AVal} {o : Value} {w : PKind}
    {k : Key} {d : PlaceId} (hn : Names c a o) (hk : maySpell w k = true ∧ Followed k) (h : getAnyOk p c x n a w d = true) :
    readOf p o.sort k ≠ .unknown := by
  by_cases hb : a.sort.bag = true
  · obtain ⟨S, hS, _⟩ := getAny_read hl ha hb hk.1 h
    intro hu
    rw [← hn.sort] at hu
    rw [readAll_unknown hu] at hS
    cases hS
  · rw [← hn.sort]
    by_cases ha : a.sort.isArr = true
    · exact (read_arr (p := p) (c := c) ha hk.2).1
    · by_cases ht : a.sort.isTyped = true
      · cases a <;> simp only [AVal.sort, VSort.isTyped, Bool.false_eq_true] at ht
        exact (read_typed (p := p) (c := c) hk.1 hk.2).1
      · exact (read_plain (p := p) (c := c) (by simpa using hb) (by simpa using ha) (by simpa using ht) hk.2).1

theorem getAny_call {x : Ctx} {n : Nat} {a : AVal} {o : Value} {w : PKind} {k : Key} {d : PlaceId}
    {g : FnId} {e : Act} (hn : Names c a o) (hk : maySpell w k = true) (hg : Covered p c (getter o k g e))
    (h : getAnyOk p c x n a w d = true) :
    Fits c e ∧ ∃ b, Names c b o ∧ callOk p c x (some n) g (c.ctx e) b ⟨[], none⟩ (some d) = true := by
  have hb : a.sort.bag = true := by rw [hn.sort]; exact hg.1
  have hf := hg.2.2
  rw [← hn.name (keeps_ne_prim (k := k) (Or.inl hg.1))] at hf
  obtain ⟨b, hm, hf⟩ := List.mem_flatMap.mp hf
  simp only [getAnyOk, hb, ite_true, List.all_eq_true, Bool.and_eq_true] at h
  obtain ⟨T, hT, h⟩ := callsAny_call hk (fun hm => (calls_other hm).1) hf (h b hm).2
  exact ⟨hg.2.1, a, hn, callsOk_call h hT⟩

/-- What the object has taken under every name but these stands under every other. -/
theorem othersOk_in {t : AVal} {S : List AVal} {ks : List Key} {k : Key} {v : Value} (ha : t.sort.isArr = false)
    (hf : t.sort.isObj = false → Followed k) (h : othersOk c t S ks = true) (hk : k ∉ ks) (hv : In c S v) :
    In c (c.fieldOf t k) v := by
  simp only [othersOk, Bool.or_eq_true, Bool.and_eq_true, List.all_eq_true, List.contains_iff_mem] at h
  rcases h with h | h
  · exact in_elems (fun hc => by rw [ha] at hc; cases hc) hf (hv.sub h)
  · by_cases hm : k ∈ c.apartOf t
    · exact hv.sub ((h.2 k hm).resolve_left hk)
    · exact in_others hm hf (hv.sub h.1.2)

/-- (of an object that a literal has made, which keeps every name) -/
theorem othersOk_obj {t : AVal} {S : List AVal} {ks : List Key} {k : Key} {v : Value} (ht : t.sort.isObj = true)
    (h : othersOk c t S ks = true) (hk : k ∉ ks) (hv : In c S v) : In c (c.fieldOf t k) v :=
  othersOk_in (by cases hs : t.sort <;> rw [hs] at ht <;> simp [VSort.isObj, VSort.isArr] at ht ⊢) (fun h => by rw [ht] at h; cases h) h hk hv

theorem storeAny_names {x : Ctx} {n : Nat} {a : AVal} {w : PKind} {k : Key} {s : PlaceId} {but : List Key}
    (h : storeAnyOk p c x n a w s but = true) (hb : a.sort.bag = true) (hk : maySpell w k = true)
    (hm : k ∈ namesOf p c a) : storeOf p a.sort k ≠ .unknown := by
  simp only [storeAnyOk, hb, ite_true, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true',
    bne_iff_ne] at h
  exact (h.1.1.2 k hm).resolve_left (by simp [hk])

/-- What an array takes under such a name it may have under each. -/
theorem takesAny_in {a : AVal} {v : Value} {k : Key} {S : List AVal} (hl : Followed k) (h : takesAny c a S = true)
    (hv : In c S v) : In c (c.fieldOf a k) v := by
  simp only [takesAny, Bool.and_eq_true] at h
  by_cases hk : a.sort.isArr = true ∧ arrayKeeps k = false
  · obtain ⟨b, hb, hn⟩ := hv.sub h.1.2
    exact ⟨b, by simp only [Cert.fieldOf, followed_spelled (fun _ => hl), cat_eq, List.mem_append, Bool.false_eq_true, ite_false, ite_eq_left hk]; exact Or.inl (Or.inr hb), hn⟩
  refine in_loose (fun h => by simpa [h] using hk) (fun _ => hl) ?_
  cases namesElement k
  · exact hv.sub h.1.1.2
  · exact hv.sub h.1.1.1

theorem takesAny_length {a : AVal} {v : Value} {S : List AVal} (h : takesAny c a S = true) (hv : In c S v) :
    Covered p c (coerced v) := by
  simp only [takesAny, Bool.and_eq_true] at h
  exact coercible_in h.2 hv

theorem underAny_in {a : AVal} {S : List AVal} {v : Value} {w : PKind} {k : Key} {but : List Key} (hne : a.sort.isArr = false)
    (hbut : k ∉ but) (hw : maySpell w k = true) (hl : Followed k) (hv : In c S v) (h : underAny c a S w but = true) :
    In c (c.fieldOf a k) v := by
  rcases Bool.or_eq_true _ _ ▸ h with h | h
  case inr => exact othersOk_in hne (fun _ => hl) h hbut hv
  obtain ⟨b, hbm, hbn⟩ := hv.sub h
  rcases List.mem_append.mp hbm with hbm | hbm
  · exact in_elems (fun ha => by rw [hne] at ha; cases ha) (fun _ => hl) ⟨b, hbm, hbn⟩
  · split at hbm
    · rename_i hk
      exact in_numbered hne (by rcases hk with hk | hk | hk <;> subst hk <;> simpa [maySpell] using hw) ⟨b, hbm, hbn⟩
    · cases hbm

theorem storeAny_there {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {w : PKind} {k : Key} {s : PlaceId} {but : List Key}
    (hbut : k ∉ but) (hn : Names c a o) (hw : maySpell w k = true) (hl : Followed k) (hv : In c (c.seen p x s) v)
    (hf : storeOf p o.sort k = .field ∨ storeOf p o.sort k = .accessor) (h : storeAnyOk p c x n a w s but = true) :
    Covered p c (field o k v) := by
  have hk := storeOf_keeps hf
  refine ⟨hk, ?_⟩
  rw [← hn.name (keeps_ne_prim hk)]
  by_cases ha : a.sort.isArr = true
  · cases hs : a.sort <;> rw [hs] at ha <;> simp only [VSort.isArr, Bool.false_eq_true] at ha
    simp only [storeAnyOk, hs, VSort.bag, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
    exact takesAny_in hl h.1 hv
  by_cases hnum : a.sort = .nums
  · have hk' : k = "parent" := by
      rw [← hn.sort, hnum] at hf
      simp only [storeOf] at hf
      by_cases h1 : leadsToPrototype k = true
      · simp [h1] at hf
      · by_cases h2 : k = "parent"
        · exact h2
        · simp [h1, h2] at hf
    subst hk'
    simp only [storeAnyOk, hnum, VSort.bag, Bool.false_eq_true, ite_false, hw, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
    exact hv.sub h.2
  have hb : a.sort.bag = true := by
    rw [hn.sort] at ha hnum ⊢
    rcases hk with hk | ⟨ha', _⟩ | ⟨hn', _⟩ | ht
    · exact hk
    · exact absurd ha' ha
    · exact absurd hn' hnum
    · cases hs : o.sort <;> rw [hs] at ht hf <;> simp [VSort.isTyped, storeOf] at ht hf
      rcases hf with hf | hf <;> split at hf <;> cases hf
  simp only [storeAnyOk, hb, ite_true, Bool.and_eq_true] at h
  exact underAny_in (by simpa using ha) hbut hw hl hv h.2

/-- Only of two can one be a text that the other is added to. -/
theorem counts_other {x : Ctx} {args : List PlaceId} {plus : Bool} {v : PlaceId → Value} (h : plus = true → ∀ l r, args ≠ [l, r])
    (hv : ∀ s ∈ args, In c (c.seen p x s) (v s)) (hb : ∀ s ∈ args, (v s).sort ≠ .prim .big) : mayCount p c x args plus = true := by
  unfold mayCount
  split
  · exact absurd rfl (h rfl _ _)
  · refine List.all_eq_true.mpr fun s hs => ?_
    obtain ⟨a, ha, hn⟩ := hv s hs
    exact List.any_eq_true.mpr ⟨a, ha, by rw [hn.sort]; simpa using hb s hs⟩

theorem counts_two {x : Ctx} {l r : PlaceId} {v w : Value} (hv : In c (c.seen p x l) v) (hw : In c (c.seen p x r) w)
    (h1 : v.sort ≠ .prim .str) (h2 : w.sort ≠ .prim .str) (h3 : v.sort ≠ .prim .big) (h4 : w.sort ≠ .prim .big) :
    mayCount p c x [l, r] true = true := by
  obtain ⟨a, ha, hna⟩ := hv
  obtain ⟨b, hb, hnb⟩ := hw
  simp only [mayCount, mayCount.other, Bool.and_eq_true, List.any_eq_true, bne_iff_ne]
  exact ⟨⟨a, ha, by rw [hna.sort]; exact ⟨h1, h3⟩⟩, ⟨b, hb, by rw [hnb.sort]; exact ⟨h2, h4⟩⟩⟩

/-- What numbers spell are names of elements. -/
theorem number_names {w : PKind} {k : Key} (hw : maySpell w k = true) (h : w = .num ∨ w = .big ∨ w = .sym) : namesElement k = true := by
  rcases h with h | h | h <;> subst h <;> simpa [maySpell] using hw

/-- What is kept under a name that nobody knows is among what the object has under each, and an array under each index. -/
theorem any_there {a : AVal} {o v : Value} {w : PKind} {k : Key} {S : List AVal} (hn : Names c a o)
    (hb : a.sort.bag = true ∨ a.sort.isArr = true ∧ (w = .num ∨ w = .big ∨ w = .sym)) (hw : maySpell w k = true) (hl : Followed k)
    (hv : In c S v) (h : sub S (c.looseOf a (decide (w = .num ∨ w = .big ∨ w = .sym))) = true) : Covered p c (field o k v) := by
  have hk : Keeps o.sort k := by
    rw [← hn.sort]
    exact hb.imp id fun h => Or.inl ⟨h.1, names_kept (number_names hw h.2)⟩
  refine ⟨hk, ?_⟩
  rw [← hn.name (keeps_ne_prim hk)]
  refine in_loose (fun ha => ?_) (fun _ => hl) ?_
  · exact names_keeps (number_names hw (hb.resolve_left (fun h => by cases hs : a.sort <;> rw [hs] at ha h <;> simp [VSort.isArr, VSort.bag] at ha h)).2)
  obtain ⟨b, hbm, hbn⟩ := hv.sub h
  refine ⟨b, ?_, hbn⟩
  by_cases hq : w = .num ∨ w = .big ∨ w = .sym
  · rwa [number_names hw hq, ← decide_eq_true hq]
  · have ha : a.sort.isArr = false := by
      rcases hb with hb | hb
      · cases hs : a.sort <;> rw [hs] at hb <;> simp [VSort.bag, VSort.isArr] at hb ⊢
      · exact absurd hb.2 hq
    simp only [Cert.looseOf, ha, Bool.false_eq_true, ite_false, cat_eq, List.mem_append, hq, decide_false, List.not_mem_nil, or_false] at hbm ⊢
    exact Or.inl hbm

/-- An object of properties takes one under every name that does not lead to a prototype. -/
theorem bag_defines {a : AVal} {k : Key} (hb : definesAny p a = true) (hk : leadsToPrototype k = false) :
    definesOn p a.sort k = true := by
  have hp : k ≠ "__proto__" := by intro hc; subst hc; simp [leadsToPrototype] at hk
  have hq : k ≠ "prototype" := by intro hc; subst hc; simp [leadsToPrototype] at hk
  cases a <;> simp [definesAny, AVal.sort, VSort.bag] at hb <;>
    simp [AVal.sort, definesOn, hk, hp, hq, hb]

/-- And an accessor, where it is no function. -/
theorem bag_accessor {a : AVal} {k : Key} (ha : accessorsAny p a = true) (hk : leadsToPrototype k = false) :
    accessorOn p a.sort k = true := by
  have hp : k ≠ "__proto__" := by intro hc; subst hc; simp [leadsToPrototype] at hk
  cases a <;> simp [accessorsAny, definesAny, AVal.sort, VSort.bag, isFn] at ha <;>
    simp [AVal.sort, accessorOn, hk, hp, ha]

/-- An accessor under a name that is worked out stands among those under the names that the value may spell. -/
theorem accessorIndex_in {j : AVal} {x : Value} {k : Key} {g : FnId} {e : Act} {S : List AVal} {l : List (Key × List AVal)}
    {on : Key → Bool} {any : Bool}
    (h : (match keysOf j with
      | some ks => ks.all fun k => on k && sub (S.filter isFn) (Cert.under l k)
      | none => any && sub (S.filter isFn) (Cert.loose l (kindOf j = .num ∨ kindOf j = .big ∨ kindOf j = .sym))) = true)
    (hn : Names c j x) (hsp : x.spells k = true) (hs : In c S (.fn g e)) :
    Fits c e ∧ AVal.fn g (c.ctx e) ∈ Cert.under l k := by
  obtain ⟨f, hf, hnf⟩ := hs
  obtain ⟨hf', hfe⟩ := names_fn hnf
  subst hf'
  have hf : In c (S.filter isFn) (.fn g e) := ⟨_, List.mem_filter.mpr ⟨hf, rfl⟩, hnf⟩
  refine ⟨hfe, ?_⟩
  split at h
  · rename_i ks hks
    simp only [List.all_eq_true, Bool.and_eq_true] at h
    obtain ⟨f, hf, hnf⟩ := hf.sub (h _ (keys_spell hn hks hsp)).2
    rwa [(names_fn hnf).1] at hf
  · rename_i hks
    simp only [Bool.and_eq_true] at h
    obtain ⟨f, hf, hnf⟩ := hf.sub h.2
    rw [(names_fn hnf).1] at hf
    exact under_loose (any_spells hn hks hsp).1 hf

theorem definesAny_bag {a : AVal} (h : definesAny p a = true) : a.sort.bag = true := by
  simp only [definesAny, Bool.and_eq_true] at h
  exact h.1

theorem storeAny_call {x : Ctx} {n : Nat} {a : AVal} {o : Value} {w : PKind} {k : Key} {s : PlaceId} {but : List Key}
    {g : FnId} {e : Act} (hn : Names c a o) (hk : maySpell w k = true) (hg : Covered p c (setter o k g e))
    (h : storeAnyOk p c x n a w s but = true) :
    Fits c e ∧ ∃ b, Names c b o ∧ callOk p c x (some n) g (c.ctx e) b ⟨[s], none⟩ none = true := by
  have hb : a.sort.bag = true := by rw [hn.sort]; exact hg.1
  have hf := hg.2.2
  rw [← hn.name (keeps_ne_prim (k := k) (Or.inl hg.1))] at hf
  obtain ⟨b, hm, hf⟩ := List.mem_flatMap.mp hf
  simp only [storeAnyOk, hb, ite_true, Bool.and_eq_true] at h
  obtain ⟨T, hT, h⟩ := callsAny_call hk (fun hm => (calls_other hm).2) hf (List.all_eq_true.mp h.1.2 b hm)
  exact ⟨hg.2.1, a, hn, callsOk_call h hT⟩

theorem storeAny_flat {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {w : PKind} {k : Key} {s : PlaceId} {but : List Key}
    (hn : Names c a o) (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .flat)
    (h : storeAnyOk p c x n a w s but = true) : v.flat = true := by
  rw [← hn.sort] at hf
  cases hs : a.sort <;> rw [hs] at hf <;> simp only [storeOf] at hf <;> try (first | (cases hf; done) | (split at hf <;> cases hf; done) | (split at hf <;> first | cases hf | (split at hf <;> cases hf); done))
  simp only [storeAnyOk, hs, VSort.bag, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
  exact flat_in (hv.sub h.1)

/-- And only an array's length becomes a number. -/
theorem store_length {s : VSort} {k : Key} (h : storeOf p s k = .length) : s.isArr = true := by
  cases s <;> simp only [storeOf] at h <;> try (first | (cases h; done) | (split at h <;> cases h; done) |
    (split at h <;> first | cases h | (split at h <;> first | cases h | (split at h <;> cases h))))
  all_goals rfl

theorem storeAny_out {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {w : PKind} {k : Key} {s : PlaceId} {but : List Key} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .out ∨ storeOf p o.sort k = .typedStore)
    (h : storeAnyOk p c x n a w s but = true) : In c (c.outsAt p (takenBy p o.sort)) v := by
  rcases hf with hf | hf
  · have ho := store_out hf
    rw [ho]
    rw [← hn.sort] at ho
    simp only [storeAnyOk, ho, VSort.bag, Bool.false_eq_true, ite_false] at h
    exact at_outs (hv.sub h)
  · have ht := store_typed hf
    rw [takenBy, ht]
    rw [← hn.sort] at ht
    cases hs : a.sort <;> rw [hs] at ht <;> simp only [VSort.isTyped, Bool.false_eq_true] at ht
    simp only [storeAnyOk, hs, VSort.bag, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
    exact hv.sub h.1

theorem storeAny_typedField {x : Ctx} {n : Nat} {a : AVal} {o v : Value} {w : PKind} {k : Key} {s : PlaceId} {but : List Key} 
    (hbut : k ∉ but) (hn : Names c a o) (hw : maySpell w k = true)
    (hl : Followed k) (hv : In c (c.seen p x s) v) (hf : storeOf p o.sort k = .typedStore)
    (h : storeAnyOk p c x n a w s but = true) : Covered p c (field o k v) := by
  have ht := store_typed hf
  have hk : Keeps o.sort k := Or.inr (Or.inr (Or.inr ht))
  refine ⟨hk, ?_⟩
  rw [← hn.name (keeps_ne_prim hk)]
  rw [← hn.sort] at ht
  cases hs : a.sort <;> rw [hs] at ht <;> simp only [VSort.isTyped, Bool.false_eq_true] at ht
  simp only [storeAnyOk, hs, VSort.bag, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
  exact underAny_in (by rw [hs]; rfl) hbut hw hl hv h.2

theorem storeAny_known {x : Ctx} {n : Nat} {a : AVal} {o : Value} {w : PKind} {k : Key} {s : PlaceId} {but : List Key} (hn : Names c a o)
    (hk : maySpell w k = true) (hf : Followed k) (h : storeAnyOk p c x n a w s but = true) :
    storeOf p o.sort k ≠ .unknown := by
  have hl := hf.1
  by_cases hb : a.sort.bag = true
  · by_cases hm : k ∈ namesOf p c a
    · intro hu
      rw [← hn.sort] at hu
      exact storeAny_names h hb hk hm hu
    · obtain ⟨ho, hf, _⟩ := not_named hm
      have hp : k ≠ "__proto__" := by intro hc; rw [hc] at ho; simp [objectMembers] at ho
      have hq : k ≠ "prototype" := by intro hc; rw [hc] at hf; simp [functionMembers] at hf
      rw [← hn.sort]
      cases hs : a.sort <;> rw [hs] at hb <;> simp only [VSort.bag, Bool.false_eq_true] at hb
      · rename_i f
        have ha : ∃ x, a = .fn f x := by cases a <;> simp_all [AVal.sort]
        have : p.makes f ≠ .library := by
          obtain ⟨x, ha⟩ := ha
          subst ha
          simp only [storeAnyOk, AVal.sort, VSort.bag, ite_true, Bool.and_eq_true, bne_iff_ne] at h
          exact h.1.1.1
        simp [storeOf, hp, hq, this]
      · rename_i q
        have ha : a = .cls q := by cases a <;> simp_all [AVal.sort]
        have : p.fromOutside q = false ∧ p.isLibrary q = false := by
          subst ha
          simp only [storeAnyOk, AVal.sort, VSort.bag, ite_true, Bool.and_eq_true, Bool.not_eq_true'] at h
          exact h.1.1.1
        simp [storeOf, leadsToPrototype, hp, hq, this.1, this.2]
      · simp only [storeOf, hp, ite_false]; split <;> simp
      · rename_i q
        have ha : a = .proto q := by cases a <;> simp_all [AVal.sort]
        have : p.isLibrary q = false := by
          subst ha
          simp only [storeAnyOk, AVal.sort, VSort.bag, ite_true, Bool.and_eq_true, Bool.not_eq_true'] at h
          exact h.1.1.1
        simp only [storeOf, hp, this, decide_false, Bool.false_or, Bool.false_eq_true, ite_false]; split <;> simp
      · simp [storeOf, hp]
  · rw [← hn.sort]
    simp only [storeAnyOk, hb, Bool.false_eq_true, ite_false] at h
    have hp : k ≠ "__proto__" := by intro hc; subst hc; simp [leadsToPrototype] at hl
    cases hs : a.sort <;> rw [hs] at h <;> simp only [Bool.false_eq_true] at h <;> simp only [storeOf, hl, hp] <;>
      (repeat' split) <;> simp_all [arrayTakes, hf.2]

/-- An object can have a property of any name. -/
theorem obj_any {a : AVal} {o : Value} {k : Key} (hn : Names c a o) (hv : o.sort.isObj = true) :
    a.sort.isArr = true → namesElement k = true := by
  intro h; rw [hn.sort] at h; cases hs : o.sort <;> rw [hs] at h hv <;> simp [VSort.isArr, VSort.isObj] at h hv

theorem obj_all {a : AVal} {o : Value} {k : Key} (hn : Names c a o) (hv : o.sort.isObj = true) :
    a.sort.isObj = false → Followed k :=
  fun h => by rw [hn.sort, hv] at h; cases h

theorem into_obj {a : AVal} {o v : Value} {k : Key} (hn : Names c a o) (ho : o.sort.isObj = true)
    (h : In c (c.fieldOf a k) v) : Covered p c (field o k v) := by
  have hb : Keeps o.sort k := Or.inl (by cases hs : o.sort <;> rw [hs] at ho <;> cases ho; rfl)
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)]
  exact h

/-- What is kept where an entry says it is kept under the entry's name, or under any. -/
theorem kept_in {t : AVal} {j k : Key} {v : Value} (ht : t.sort.isObj = true)
    (hj : j = k ∨ j = Cert.anyName ∨ j = Cert.numbered ∧ namesElement k = true) (h : In c (keptAt c t j) v) :
    In c (c.fieldOf t k) v := by
  have hne : t.sort.isArr = false := by cases hs : t.sort <;> rw [hs] at ht <;> simp [VSort.isObj, VSort.isArr] at ht ⊢
  have hno : t.sort.isObj = false → Followed k := fun h => by rw [ht] at h; cases h
  unfold keptAt at h
  split at h
  · exact in_elems (fun ha => by rw [hne] at ha; cases ha) hno h
  · rename_i ha
    have number (hk : j = Cert.numbered → namesElement k = true) (hz : j = Cert.numbered) (h : In c (cat (c.elemsOf t) (c.numberedOf t)) v) :
        In c (c.fieldOf t k) v := by
      obtain ⟨b, hb, hn⟩ := h
      rw [cat_eq, List.mem_append] at hb
      rcases hb with hb | hb
      · exact in_elems (fun h => by rw [hne] at h; cases h) hno ⟨b, hb, hn⟩
      · exact in_numbered hne (hk hz) ⟨b, hb, hn⟩
    split at h
    · rename_i hz
      rcases hj with hj | hj | ⟨_, hk⟩
      · obtain ⟨b, hb, hn⟩ := h
        rw [cat_eq, List.mem_append] at hb
        rcases hb with hb | hb
        · exact in_elems (fun h => by rw [hne] at h; cases h) hno ⟨b, hb, hn⟩
        · refine ⟨b, ?_, hn⟩
          rw [← hj, hz]
          simp only [Cert.fieldOf, cat_eq, List.mem_append]
          exact Or.inl (Or.inl hb)
      · exact absurd (Or.inl hj) ha
      · exact number (fun _ => hk) hz h
    · rcases hj with hj | hj | ⟨hj, _⟩
      · rwa [hj] at h
      · exact absurd (Or.inl hj) ha
      · contradiction

omit [Numbers] in
theorem subsRun_iff {l : List (List AVal × List AVal)} {been : Been} : (subsRun l been).1 = true ↔ ∀ e ∈ l, sub e.1 e.2 = true := by
  induction l generalizing been with
  | nil => simp [subsRun]
  | cons e l ih =>
    have h := (subAgain e.1 e.2 been).1.2
    simp only [subsRun, h, List.mem_cons, forall_eq_or_imp]
    split
    · rename_i hs; simp [hs, ih]
    · rename_i hs; simp [hs]

omit [Numbers] in
theorem subsEach_iff {α : Type} {f : α → List (List AVal × List AVal)} {l : List α} {been : Been} :
    subsEach f l been = true ↔ ∀ a ∈ l, ∀ e ∈ f a, sub e.1 e.2 = true := by
  induction l generalizing been with
  | nil => simp [subsEach]
  | cons a l ih =>
    simp only [subsEach, List.mem_cons, forall_eq_or_imp]
    split
    · rename_i hs; rw [ih]; exact ⟨fun h => ⟨subsRun_iff.mp hs, h⟩, (·.2)⟩
    · rename_i hs; simp only [Bool.false_eq_true, false_iff, not_and]
      exact fun h => absurd (subsRun_iff.mpr h) hs

/-- The object `t` has been given what `u` has itself, but for these names. -/
def Assigned (p : Program) (c : Cert) (x : Ctx) (n : Nat) (t u : AVal) (but : List Key) : Prop :=
  copiedOk p c x n t u but = true ∧ othersOk c t (c.othersOf u) (c.apartOf u ++ but) = true ∧
    ∀ tid, u.sort = .typed tid → typedInto p c t u tid but = true

/-- What is looked at at once for many things and all that they get holds of each two. -/
theorem assign_each {x : Ctx} {n : Nat} {o s : PlaceId} {but : List Key} (h : instrOk p c x n (.assign o s but) = true) :
    ∀ t ∈ c.seen p x o, t.sort.isObj = true ∧ ∀ u ∈ c.seen p x s, Assigned p c x n t u but := by
  intro t ht
  have h := List.all_eq_true.mp (show assignAll p c x n (c.seen p x o) (c.seen p x s) but = true from h) t ht
  simp only [Bool.and_eq_true] at h
  obtain ⟨⟨hobj, hsubs⟩, hrest⟩ := h
  refine ⟨hobj, fun u hu => ?_⟩
  have hin : ∀ e ∈ copied c t (keptOf c t (c.seen p x s)) but u, sub e.1 e.2 = true := subsEach_iff.mp hsubs u hu
  have hr := List.all_eq_true.mp hrest u hu
  simp only [assignRest, Bool.and_eq_true] at hr
  have hfields : (c.fieldsOf u).all (fun e => but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered && e.1 != Cert.taken ||
      sub e.2 (keptAt c t e.1)) = true := by
    refine List.all_eq_true.mpr fun e he => ?_
    cases hb : (but.contains e.1 && e.1 != Cert.anyName && e.1 != Cert.numbered && e.1 != Cert.taken) with
    | true => rfl
    | false =>
      have := hin (e.2, ((keptOf c t (c.seen p x s)).at e.1).1) (List.mem_cons_of_mem _ (List.mem_filterMap.mpr ⟨e, he, by rw [hb]; rfl⟩))
      rw [((keptOf c t (c.seen p x s)).at e.1).2] at this
      simpa using this
  have helems : sub (c.elemsOf u) (c.elemsOf t) = true := hin (c.elemsOf u, c.elemsOf t) (List.mem_cons_self ..)
  refine ⟨?_, hr.1.2, fun tid ht => by simpa [ht] using hr.2⟩
  simp only [copiedOk, Bool.and_eq_true]
  exact ⟨⟨helems, hfields⟩, hr.1.1⟩

theorem values_each {x : Ctx} {n : Nat} {d o : PlaceId} (h : instrOk p c x n (.values d o) = true) :
    ∀ a ∈ c.seen p x o, (everyValue c a (sub · (c.seen p x d)) = true ∧ sub (protoMethods p c a none) (c.seen p x d) = true) ∧
      (a.sort != .shared || sub sharedVals (c.seen p x d)) = true := by
  intro a ha
  simp only [instrOk, Bool.and_eq_true, valuesIn] at h
  have hin : ∀ e ∈ (c.elemsOf a, c.seen p x d) :: (c.fieldsOf a).map fun e => (e.2, c.seen p x d), sub e.1 e.2 = true := subsEach_iff.mp h.1 a ha
  have hr := List.all_eq_true.mp h.2 a ha
  rw [Bool.and_eq_true] at hr
  refine ⟨⟨?_, hr.1⟩, hr.2⟩
  have helems : sub (c.elemsOf a) (c.seen p x d) = true := hin (c.elemsOf a, c.seen p x d) (List.mem_cons_self ..)
  have hfields : (c.fieldsOf a).all (fun e => sub e.2 (c.seen p x d)) = true := List.all_eq_true.mpr fun e he =>
    hin (e.2, c.seen p x d) (List.mem_cons_of_mem _ (List.mem_map.mpr ⟨e, he, rfl⟩))
  simp only [everyValue, Bool.and_eq_true]
  exact ⟨helems, hfields⟩

/-- What an object has itself comes with it, where that is accepted. -/
theorem assigned_field {x : Ctx} {n : Nat} {t u : AVal} {but : List Key} {k : Key} {v : Value} (ht : t.sort.isObj = true)
    (h : Assigned p c x n t u but) (hk : k ∉ but) (hv : In c (c.fieldOf u k) v) : In c (c.fieldOf t k) v := by
  have hne : t.sort.isArr = false := by cases hs : t.sort <;> rw [hs] at ht <;> simp [VSort.isObj, VSort.isArr] at ht ⊢
  have hno : t.sort.isObj = false → Followed k := fun h => by rw [ht] at h; cases h
  obtain ⟨h, ho, _⟩ := h
  simp only [copiedOk, copiedRest, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, List.contains_iff_mem, bne_iff_ne] at h
  obtain ⟨b, hb, hn⟩ := hv
  rcases field_entry hb with ⟨S, hS, hb⟩ | hb | ⟨_, hkn, S, hS, hb⟩ | ⟨_, _, j, S, hj, hS, hb⟩ | ⟨_, hka, hb⟩
  rotate_left 4
  · exact othersOk_in hne hno ho (by simp [hka, hk]) ⟨b, hb, hn⟩
  · exact kept_in ht (Or.inl rfl) (In.sub ⟨b, hb, hn⟩ ((h.1.2 _ hS).resolve_left (fun h => hk h.1.1.1)))
  · exact in_elems (fun h => by rw [hne] at h; cases h) hno (In.sub ⟨b, hb, hn⟩ h.1.1)
  · exact kept_in ht (Or.inr (Or.inr ⟨rfl, hkn⟩)) (In.sub ⟨b, hb, hn⟩ ((h.1.2 _ hS).resolve_left (fun h => h.1.2 rfl)))
  · have h := In.sub ⟨b, hb, hn⟩ ((h.1.2 _ hS).resolve_left (fun h => hj.elim h.1.1.2 h.2))
    rw [keptAt, ite_eq_left hj] at h
    exact in_elems (fun h => by rw [hne] at h; cases h) hno h

/-- And its own accessors have been called for what they give. -/
theorem assigned_getter {x : Ctx} {n : Nat} {t u : AVal} {but : List Key} {k : Key} {g : FnId} {e : Ctx}
    (h : Assigned p c x n t u but) (hk : k ∉ but) (hg : AVal.fn g e ∈ c.getterAt u k) :
    callOk p c x (some n) g e u ⟨[], none⟩ none = true ∧ ∀ fn v, p.fns[g]? = some fn → t.sort.isObj = true →
      In c (c.seen p (c.enterAt x (some n) g e u.whole) fn.ret) v → In c (c.fieldOf t k) v := by
  have h := h.1
  simp only [copiedOk, copiedRest, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, List.contains_iff_mem, bne_iff_ne] at h
  obtain ⟨j, S, hS, hg, hj⟩ := under_entry hg
  have := (h.2.1.1.1.1 _ hS).resolve_left
    (fun hb => hj.elim (fun hj => hk (hj ▸ hb.1.1)) (·.elim hb.1.2 (hb.2 ·.1))) _ hg
  simp only [Bool.and_eq_true] at this
  refine ⟨this.1, fun fn v hfn ht hv => ?_⟩
  have h := this.2
  rw [hfn] at h
  exact kept_in ht hj (hv.sub h)

/-- And where it has a setter of its own there is a property. -/
theorem assigned_setter {x : Ctx} {n : Nat} {t u : AVal} {but : List Key} {k : Key} {g : AVal} (ht : t.sort.isObj = true)
    (h : Assigned p c x n t u but) (hk : k ∉ but) (hg : g ∈ c.setterAt u k) (hd : c.isDeleted u k = true) :
    In c (c.fieldOf t k) .undef := by
  have h := h.1
  simp only [copiedOk, copiedRest, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, List.contains_iff_mem, bne_iff_ne] at h
  obtain ⟨j, S, hS, _, hj⟩ := under_entry hg
  have hl : c.mayLackGetter u j = true := by
    have hne : (!(c.deletedOf u).isEmpty) = true := by
      simp only [Cert.isDeleted, Bool.or_eq_true, List.contains_iff_mem] at hd
      rcases hd with hd | hd <;> exact by simpa using List.ne_nil_of_mem hd
    unfold Cert.mayLackGetter
    split
    · exact hne
    · rename_i hn
      rcases hj with rfl | hj | hj
      · exact hd
      · exact absurd (Or.inl hj) hn
      · exact absurd (Or.inr hj.1) hn
  exact kept_in ht hj ⟨_, ((h.2.1.1.1.2 _ hS).resolve_left (fun hb => hb.elim
    (fun hb => hj.elim (fun hj => hk (hj ▸ hb.1.1)) (·.elim hb.1.2 (hb.2 ·.1))) (fun hb => by simp [hl] at hb))), names_undef⟩

/-- The activation that an accepted call makes runs in the context that the call enters. -/
theorem called {a e : Act} {n : Option Nat} {f : FnId} {v : Value} {args : Args} {d : Option PlaceId}
    (h : Covered p c (Fact.call a n f e v args d)) : Fits c (.call a n f e v) ∧ ∃ b, Names c b v ∧
      c.enterAt (c.ctx a) n f (c.ctx e) b.whole = c.ctx (.call a n f e v) ∧
      callOk p c (c.ctx a) n f (c.ctx e) b args d = true := by
  obtain ⟨_, hfe, b, hnb, hok⟩ := h
  obtain ⟨_, _, hx, hlt, _⟩ := callOk_parts hok
  have hy : c.enterAt (c.ctx a) n f (c.ctx e) b.whole = c.ctx (.call a n f e v) := by rw [hnb.whole, Cert.ctx]
  rw [hy] at hx hlt
  exact ⟨⟨hx, hlt, hfe⟩, b, hnb, hy, hok⟩

/-- And it has there what the call hands over, and gives what the call receives. -/
theorem called_fn {a e : Act} {n : Option Nat} {f : FnId} {v : Value} {args : Args} {d : Option PlaceId} {fn : Fn}
    (h : Covered p c (Fact.call a n f e v args d)) (hf : p.fns[f]? = some fn) :
    Fits c a ∧ Fits c (.call a n f e v) ∧ argsOk p c (c.ctx a) (c.ctx (.call a n f e v)) fn args = true ∧
      In c (c.seen p (c.ctx (.call a n f e v)) fn.self) v ∧
      gives p c (c.ctx a) (c.seen p (c.ctx (.call a n f e v)) fn.ret) d = true := by
  obtain ⟨hy, b, hnb, he, hok⟩ := called h
  obtain ⟨_, hfn, _, _, hs, ha, hr⟩ := callOk_parts hok
  rw [hf] at hfn
  cases hfn
  rw [he] at hs ha hr
  exact ⟨h.1, hy, ha, In.sub ⟨b, List.mem_singleton_self b, hnb⟩ hs, hr⟩

theorem names_obj {sh : ShapeId} {a : Act} {n j : Nat} : Names c (.obj sh (c.siteAt (c.ctx a) n)) (.obj sh a n j) :=
  ⟨Or.inl ⟨by simp [Cert.name], rfl⟩, trivial⟩

/-- Where one of the things that are called is no function of the program's, the call hands over what has been accepted. -/
theorem handed_in {a : Act} {S : List AVal} {b g : AVal} {s w : Value} {args : Args} {d : Option PlaceId} (hf : Fits c a)
    (hnb : Names c b s) (h : outsideOk p c (c.ctx a) S b args d = true) (hg : g ∈ S) (hng : Names c g w)
    (hl : callsLibrary p w.sort = true) : Covered p c (handed w a s args d) := by
  rw [← hng.sort] at hl
  obtain ⟨hs, hh⟩ := outsideOk_handed h hg hl
  refine ⟨fun hw => hs ?_, hf, b, hnb, g, hng, hh⟩
  have hw := hng.sort.trans hw
  cases g <;> simp [AVal.sort] at hw ⊢

/-- An accepted `new` of a function. -/
theorem new_fn {x : Ctx} {n : Nat} {d g : PlaceId} {args : Args} {h : FnId} {e : Act}
    (hok : instrOk p c x n (.new d g args) = true) (hg : In c (c.seen p x g) (.fn h e)) :
    newOk p c x n d h (c.ctx e) args = true ∧ Fits c e := by
  obtain ⟨b, hb, hnb⟩ := hg
  obtain ⟨hb', hf⟩ := names_fn hnb
  subst hb'
  simp only [instrOk, List.all_eq_true] at hok
  exact ⟨hok _ hb, hf⟩

/-- And that, taken apart. -/
theorem newOk_parts {x : Ctx} {n : Nat} {d : PlaceId} {h : FnId} {e : Ctx} {args : Args} (hok : newOk p c x n d h e args = true)
    (hm : p.makes h = .objects) : (c.seen p x d).contains (.obj 0 (c.siteAt x n)) = true ∧
      callOk p c x (some n) h e (.obj 0 (c.siteAt x n)) args none = true ∧
      (∀ w ∈ c.fieldOf (.fn h e) "prototype", (match relinkOf p (.obj 0) w.sort with
        | .links => (c.linksOf (.obj 0 (c.siteAt x n))).contains w
        | .nothing => true
        | .unknown => false) = true) ∧
      ∀ fn, p.fns[h]? = some fn → sub ((c.seen p (c.enterAt x (some n) h e (.obj 0 (c.siteAt x n))) fn.ret).filter
        (!·.sort.noThing)) (c.seen p x d) = true := by
  simp only [newOk, hm, Bool.and_eq_true, List.all_eq_true] at hok
  refine ⟨hok.1.1.1, hok.1.1.2, hok.1.2, fun fn hfn => ?_⟩
  have h := hok.2
  rwa [hfn] at h

/-- What an accepted certificate has at a place is what the code of the activation finds there. -/
theorem see {a : Act} {q : PlaceId} {v : Value} (hf : Fits c a) (h : Covered p c (p.holds a q v)) :
    In c (c.seen p (c.ctx a) q) v := by
  have := h.2
  rwa [ctx_at q a hf] at this

theorem put (h0 : 0 < c.ctxs.size) {a : Act} {q : PlaceId} {v : Value} (hf : Fits c a)
    (h : In c (c.seen p (c.ctx a) q) v) : Covered p c (p.holds a q v) := by
  refine ⟨ctx_at_lt h0 q a hf, ?_⟩
  rw [ctx_at q a hf]
  exact h

end

theorem all_mono {α : Type} {l : List α} {f g : α → Bool} (h : ∀ x, f x = true → g x = true) (hl : l.all f = true) : l.all g = true :=
  List.all_eq_true.mpr fun x hx => h x (List.all_eq_true.mp hl x hx)
theorem any_mono {α : Type} {l : List α} {f g : α → Bool} (h : ∀ x, f x = true → g x = true) (hl : l.any f = true) : l.any g = true :=
  let ⟨x, hx, hf⟩ := List.any_eq_true.mp hl
  List.any_eq_true.mpr ⟨x, hx, h x hf⟩
theorem and_mono {a b c d : Bool} (h : a = true → c = true) (k : b = true → d = true) (hs : (a && b) = true) : (c && d) = true := by
  cases a <;> cases b <;> simp_all
theorem or_mono {a b c d : Bool} (h : a = true → c = true) (k : b = true → d = true) (hs : (a || b) = true) : (c || d) = true := by
  cases a <;> cases b <;> simp_all

theorem opt_mono {α : Type} {o : Option α} {f g : α → Bool} (h : ∀ x, f x = true → g x = true) (hs : o.all f = true) : o.all g = true := by
  cases o with
  | none => rfl
  | some x => exact h x hs

/-- The more of the types that they name are below each other, the more is below. -/
theorem belowStep_mono {p : Program} {R Q : TypeId → TypeId → Bool} (h : ∀ x y, R x y = true → Q x y = true) {a b : TypeId}
    (hs : belowStep p R a b = true) : belowStep p Q a b = true := by
  unfold belowStep at hs ⊢
  generalize p.tyOf a = ta at hs ⊢
  generalize p.tyOf b = tb at hs ⊢
  cases ta <;> cases tb <;> try exact hs
  all_goals
    first
    | exact all_mono (fun _ => h _ _) hs
    | exact any_mono (fun _ => h _ _) hs
    | exact h _ _ hs
    | skip
  case cls.obj cs sh ps ix =>
    cases sh with
    | none => exact hs
    | some sh => exact h _ _ hs
  case tuple.arr => exact and_mono (all_mono fun _ => h _ _) (opt_mono fun _ => h _ _) hs
  case tuple.tuple es1 r1 es2 r2 =>
    refine and_mono (and_mono id (all_mono fun x hx => ?_)) (fun hx => ?_) hs
    · revert hx
      dsimp only
      split
      · exact h _ _
      · exact id
    · split at hx
      · exact and_mono (all_mono fun _ => h _ _) (opt_mono fun _ => h _ _) hx
      · exact hx
  case obj.obj ps1 i1 ps2 i2 =>
    refine and_mono (all_mono fun x hx => ?_) (or_mono id fun hx => ?_) hs
    · revert hx
      dsimp only
      split
      · exact and_mono id (h _ _)
      · refine or_mono id fun hx => ?_
        split at hx
        · exact and_mono id (h _ _) hx
        · exact hx
    · split at hx
      · exact and_mono (h _ _) (all_mono fun _ => h _ _) hx
      · exact hx
  case fn.fn th1 ps1 r1 ret1 to1 th2 ps2 r2 ret2 to2 =>
    refine and_mono (and_mono (and_mono (h _ _) (h _ _)) (all_mono fun x hx => ?_)) (fun hx => ?_) hs
    · revert hx
      dsimp only
      split
      · exact h _ _
      · split
        · exact h _ _
        · exact id
    · split at hx
      · rfl
      · refine and_mono (all_mono fun _ => h _ _) (fun hx => ?_) hx
        split at hx
        · rfl
        · exact h _ _ hx

theorem isBelow_below {p : Program} {c : Cert} (ht : typesOk p c = true) {a b : TypeId} (h : c.isBelow a b = true) : p.Below a b := by
  simp only [typesOk, Bool.and_eq_true, List.all_eq_true] at ht
  refine ⟨c.isBelow, h, fun x y hxy => ?_⟩
  simp only [Cert.isBelow, Bool.or_eq_true, beq_iff_eq] at hxy
  exact hxy.imp id fun hm => ht.1 (x, y) (Std.HashSet.mem_toList.mpr (Std.HashSet.contains_iff_mem.mp hm))

theorem apart_not_below {p : Program} {c : Cert} (ht : typesOk p c = true) {a b : TypeId} (h : c.apartTypes.contains (a, b) = true) :
    ¬ p.Below a b := by
  simp only [typesOk, Bool.and_eq_true, List.all_eq_true] at ht
  rintro ⟨R, hR, hc⟩
  have no : ∀ n x y m, m < n → c.apartTypes[(x, y)]? = some m → R x y = false := by
    intro n
    induction n with
    | zero => intro _ _ _ h; cases h
    | succ n ih =>
      intro x y m hm hg
      have hs := ht.2 ((x, y), m) (Std.HashMap.mem_toList_iff_getElem?_eq_some.mpr hg)
      simp only [bne_iff_ne, Bool.not_eq_true'] at hs
      rw [Bool.eq_false_iff]
      intro hr
      rcases hc x y hr with h | h
      · exact hs.1 h
      · refine Bool.noConfusion (hs.2.symm.trans (belowStep_mono (fun u w huw => ?_) h))
        unfold Cert.mayBelow
        split
        · rename_i m' hm'
          rcases Nat.lt_or_ge m' m with hl | hl
          · rw [ih u w m' (Nat.lt_of_lt_of_le hl (Nat.le_of_lt_succ hm)) hm'] at huw; cases huw
          · exact decide_eq_true hl
        · rfl
  obtain ⟨m, hm⟩ := Option.isSome_iff_exists.mp ((Std.HashMap.contains_eq_isSome_getElem? (m := c.apartTypes) (a := (a, b))).symm.trans h)
  rw [no (m + 1) a b m (Nat.lt_succ_self m) hm] at hR
  cases hR

theorem made_passes {p : Program} {c : Cert} {x : Ctx} (ht : typesOk p c = true) {a : AVal} {m : Made} {b : Bool}
    (h : p.MadeSo a.sort m b) : mayPass p c x b a (.made m) = true := by
  cases m
  case isa t =>
    cases a <;> simp only [AVal.sort, Program.MadeSo, isMade] at h <;> try (subst h; rfl)
    rename_i tid
    cases b
    · simp only [mayPass, Bool.false_eq_true, ite_false, Bool.not_eq_true']
      exact Bool.eq_false_iff.mpr fun hb => Bool.false_ne_true (h.mp (isBelow_below ht hb))
    · simp only [mayPass, ite_true, Bool.not_eq_true']
      exact Bool.eq_false_iff.mpr fun hb => apart_not_below ht hb (h.mpr rfl)
  all_goals simpa [mayPass, Program.MadeSo] using h

/-- Whatever may come to be is in a certificate the kernel accepts. -/
theorem covered {p : Program} {c : Cert} (hc : check p c = true) {φ : Fact} (h : May p φ) : Covered p c φ := by
  simp only [check, checkWith, Bool.and_eq_true, List.all_eq_true, List.mem_range, decide_eq_true_eq] at hc
  obtain ⟨⟨⟨⟨⟨⟨hm, hco⟩, hlk⟩, hak⟩, hty⟩, hdel⟩, hctx⟩ := hc
  obtain ⟨⟨f0, e0⟩, h00, hf0⟩ : ∃ m, c.ctxs[0]? = some m ∧ m.1 = 0 := by simpa using hm
  simp only at hf0
  subst hf0
  have h0 : 0 < c.ctxs.size := (Array.getElem?_eq_some_iff.mp h00).1
  -- what the kernel has found of each instruction of a function that runs
  have hi : ∀ {a : Act} {n i}, Fits c a → p.instr a.fn n = some i → instrOk p c (c.ctx a) n i = true := by
    intro a n i hf hin
    have hx : ∃ e, c.ctxs[c.ctx a]? = some (a.fn, e) := by
      cases a with
      | main => exact ⟨e0, by simpa [Cert.ctx, Act.fn] using h00⟩
      | call a n f env self => exact ⟨_, hf.1⟩
    obtain ⟨e, hx⟩ := hx
    unfold Program.instr at hin
    split at hin
    · rename_i fn hfe
      obtain ⟨hn, _⟩ := Array.getElem?_eq_some_iff.mp hin
      have := hctx (c.ctx a) (Array.getElem?_eq_some_iff.mp hx).1
      simp only [ctxOk, hx, hfe, codeOk, List.all_eq_true, List.mem_range] at this
      have := this n hn
      simpa [hin] using this
    · simp at hin
  have put : ∀ {a : Act} {q v}, Fits c a → In c (c.seen p (c.ctx a) q) v → Covered p c (p.holds a q v) := put h0
  -- and what goes out to code from outside stands where that has it
  have out : ∀ {v}, In c (c.gone p) v → Covered p c (.stands .main p.out v) := fun h => ⟨by simpa [Cert.ctx] using h0, by
    simpa [Cert.ctx, Cert.gone] using h⟩
  induction h with
  | main => trivial
  | prim _ hin hk ihr => exact put ihr (contains_in (hi ihr hin) (names_kind hk))
  | const _ hin ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.or_eq_true, Bool.and_eq_true] at this
    rcases this with h | h
    · exact put ihr (contains_in h ⟨Or.inr (Or.inl ⟨_, rfl, rfl⟩), trivial⟩)
    · exact put ihr (contains_in h.2 (names_prim h.1))
  | undef _ hin ihr => exact put ihr (contains_in (hi ihr hin) names_undef)
  | null _ hin ihr => exact put ihr (contains_in (hi ihr hin) names_null)
  | opNum _ hin hl _ hb hk ihr ihv =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    rw [counts_other hl (fun s hs => see ihr (ihv s hs)) hb] at this
    exact put ihr (contains_in (by simpa using this.1.1) (names_kind hk))
  | opAdd _ hin _ _ hv hw hv' hw' hk ihr ihv ihw =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    rw [counts_two (see ihr ihv) (see ihr ihw) hv hw hv' hw'] at this
    exact put ihr (contains_in (by simpa using this.1.1) (names_kind hk))
  | opBig _ hin _ hb hk ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    have h := this.1.2
    rw [List.all_eq_true.mpr fun x hx => by
      obtain ⟨b, hbm, hnb⟩ := see ihr (iha x hx)
      exact List.any_eq_true.mpr ⟨b, hbm, by rw [hnb.sort]; exact hb x hx⟩] at h
    exact put ihr (contains_in (a := .prim .big) (by simpa using h) (names_kind hk))
  | opStr _ hin hx _ hb hk ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨b, hbm, hnb⟩ := see ihr iha
    have h := this.2 _ hx b hbm
    rw [hnb.sort, hb] at h
    exact put ihr (contains_in (a := .prim .str) (by simpa using h) (names_kind hk))
  | bitwise _ hin _ _ hq ihr ihv ihw => exact put ihr (bitsOk_in (hi ihr hin) (see ihr ihv) (see ihr ihw) hq)
  | updateGives _ hin _ _ _ hq ihr iho ihread ihw =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    split at h
    · rename_i S hS
      simp only [Bool.and_eq_true] at h
      exact put ihr (bitsOk_in h.1 (ihread b hnb S hS) (see ihr ihw) hq)
    · cases h
  | updateField _ hin _ _ _ hq hf ihr iho ihread ihw =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    have hk := hf.elim (fun hf => storeOf_keeps (Or.inl hf)) storeOf_typed_keeps
    split at h
    · rename_i S hS
      rcases hf with hf | hf <;> rw [hnb.sort, hf] at h <;>
      · simp only [Bool.and_eq_true] at h
        refine ⟨hk, ?_⟩
        rw [← hnb.name (keeps_ne_prim hk)]
        exact bitsOk_in h.2 (ihread b hnb S hS) (see ihr ihw) hq
    · cases h
  | @updateUnknown _ _ _ _ k _ _ _ _ hin _ h1 h2 h3 h4 ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    rw [← hnb.sort] at h1 h2 h3 h4
    cases hr : readAll p c b k with
    | none => simp [hr] at h
    | some S => cases hs : storeOf p b.sort k <;> simp [hr, hs] at h <;> first | exact h1 hs | exact h2 hs | exact h3 hs | exact h4 hs
  | updateUnread _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    rw [← hnb.sort] at hu
    simp [readAll_unknown hu] at h
  | updateGetter _ hin _ _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1)), List.isEmpty_iff.mp (this b hb).1.1] at hg
    cases hg
  | updateSetter _ hin _ _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1)), List.isEmpty_iff.mp (this b hb).1.2] at hg
    cases hg
  | fn _ hin ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr (contains_in this.1 (names_made ihr))
  | fnProto _ hin hg ihr =>
    have := hi ihr hin
    simp only [instrOk, hg, Bool.not_true, Bool.false_or, Bool.and_eq_true] at this
    exact ⟨Or.inl rfl, by simpa only [Cert.name] using contains_in this.2.1 names_obj⟩
  | fnMade _ hin hg ihr =>
    have := hi ihr hin
    simp only [instrOk, hg, Bool.not_true, Bool.false_or, Bool.and_eq_true] at this
    exact ⟨Or.inl rfl, by simpa only [Cert.name] using contains_in this.2.2 (names_made ihr)⟩
  | cls _ hin _ ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr (contains_in this.1.1 names_cls)
  | clsMade _ hin ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.contains_iff_mem] at this
    exact ⟨ihr, this.1.2⟩
  | clsUnknown _ hin _ hne ihr ihs =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨b, hb, hn⟩ := see ihr ihs
    have h := this.2 b hb
    split at h
    · rename_i r
      rename_i v _ _ _
      obtain ⟨⟨hn, _⟩ | ⟨_, _, hn⟩ | ⟨_, _, _, hn, _⟩, _⟩ := hn
      · cases v <;> simp only [Cert.name, AVal.cls.injEq, reduceCtorEq] at hn
        subst hn
        exact hne _ _ (by simpa using h) rfl
      · cases hn
      · cases hn
    · simp at h
  | obj _ hin ihr => exact put ihr (contains_in (hi ihr hin) ⟨Or.inl (by simp [Cert.name, Value.fine]), trivial⟩)
  | arr _ hin ihr => exact put ihr (contains_in (hi ihr hin) ⟨Or.inl (by simp [Cert.name, Value.fine]), trivial⟩)
  | nums _ hin ihr => exact put ihr (contains_in (hi ihr hin) names_nums)
  | outside _ hin hv ihr => exact put ihr (((in_foreign hv).left _).sub (hi ihr hin))
  | @outsideBack _ _ _ v _ hin _ ihr ihv =>
    have : In c (c.gone p) v := by simpa [Cert.ctx, Cert.gone] using ihv.2
    exact put ihr ((this.right _).sub (hi ihr hin))
  | typedVal _ hin hm hmv ihr => exact put ihr ((inhabit_val hm hmv).sub (hi ihr hin))
  | typedAny _ hin ha _ ihr ihc => exact put ihr ((inhabit_any ha ihc).sub (hi ihr hin))
  | lib _ hin _ ihr ihc =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr (ihc.sub this.2)
  | libHands _ hin hx _ hw ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    exact goneOut_in (this.1 _ hx).1 (see ihr iha) hw
  | libHandsNumsBuf _ hin hx _ hvn hkf _ hw ihr iha ihf =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    exact goneOut_nums_buf (this.1 _ hx).1 (see ihr iha) hvn hkf ihf.2 hw
  | libShared _ hin hx _ hw ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iha
    have hs := hnb.sort.trans hw
    refine put ihr (in_shared (List.contains_iff_mem.mp ((this.1 _ hx).2.resolve_left fun h => ?_)) hw)
    have he : b = .shared := by cases b <;> simp [AVal.sort] at hs ⊢
    subst he
    rw [List.contains_iff_mem.mpr hb] at h
    cases h
  | comesNew hv => exact comes_own hv
  | comesBack _ ihv => exact comes_gone (by simpa [Cert.ctx, Cert.gone] using ihv.2)
  | comesKept _ ihv => exact comes_kept (by simpa [Cert.ctx] using ihv.2)
  | goneHas _ hv ihv => exact out (given_has (by rwa [outs_at]) (.inl hv))
  | givenHas _ hv ihv => exact ⟨by simpa [Cert.ctx] using h0, by simpa [Cert.ctx] using given_has ihv hv⟩
  | handedSelf _ ihh =>
    obtain ⟨_, _, b, hnb, _, hng, hok⟩ := ihh
    rw [← hng.sort]
    exact (In.sub ⟨b, List.mem_singleton_self b, hnb⟩ (handedFor_parts hok).1)
  | handedArg _ hx _ ihh iha =>
    obtain ⟨_, hfa, _, _, _, hng, hok⟩ := ihh
    rw [← hng.sort]
    exact ((see hfa iha).sub ((handedFor_parts hok).2.1 _ _ hx))
  | handedNone _ hi hl ihh =>
    obtain ⟨_, _, _, _, _, hng, hok⟩ := ihh
    rw [← hng.sort] at hl ⊢
    exact In.sub ⟨.undef, List.mem_singleton_self _, names_undef⟩ ((handedFor_parts hok).2.2.1 _ hi hl)
  | handedMore _ hm _ _ hi ihh ihu ihw =>
    obtain ⟨_, hfa, _, _, _, hng, hok⟩ := ihh
    rw [← hng.sort]
    obtain ⟨u, hu, hnu⟩ := see hfa ihu
    have hw := ihw.2
    rw [← hnu.name (keeps_ne_prim ihw.1)] at hw
    obtain ⟨S, hS, hv⟩ := every_in ((handedFor_parts hok).2.2.2.1 _ hm u hu _ hi) hw
    exact (hv.sub hS)
  | @handedGives g _ _ _ _ _ _ hno _ ihh ihc =>
    obtain ⟨_, hfa, _, _, g', hng, hok⟩ := ihh
    have hr := (handedFor_parts hok).2.2.2.2
    cases g' with
    | typed tid =>
      have hs := hng.sort
      have hnone : callRet p tid = none := by
        cases g <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
        cases hs
        exact hno _ _ rfl
      simp only [typedCallVals, hnone] at hr
      exact put hfa (ihc.sub hr)
    | _ => exact put hfa (ihc.sub hr)
  | @handedTypedVal tid _ _ _ _ _ _ _ _ _ hcr hm hmv ihh =>
    obtain ⟨_, hfa, _, _, g', hng, hok⟩ := ihh
    have hr := (handedFor_parts hok).2.2.2.2
    have hg' : g' = .typed tid := by
      have hs := hng.sort
      cases g' <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
      cases hs; rfl
    subst hg'
    simp only [typedCallVals, hcr] at hr
    exact put hfa ((inhabit_val hm hmv).sub hr)
  | @handedTypedAny tid _ _ _ _ _ _ _ _ hcr ha _ ihh ihc =>
    obtain ⟨_, hfa, _, _, g', hng, hok⟩ := ihh
    have hr := (handedFor_parts hok).2.2.2.2
    have hg' : g' = .typed tid := by
      have hs := hng.sort
      cases g' <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
      cases hs; rfl
    subst hg'
    simp only [typedCallVals, hcr] at hr
    exact put hfa ((inhabit_any ha ihc).sub hr)
  | handedShared _ hg ihh => exact ihh.1 hg
  | copy _ hin _ ihr ihs => exact put ihr ((see ihr ihs).sub (hi ihr hin))
  | assumeInst _ hin _ _ hm ihr ihs ihq =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    exact List.any_eq_true.mpr ⟨e, he, by rw [hnb.sort, hne.sort, hm, Bool.true_or, Bool.true_or]⟩
  | assumeTag _ hin _ _ _ hm hs ihr ihs ihread ihq =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    exact Or.inr (List.any_eq_true.mpr ⟨w, hw, List.any_eq_true.mpr ⟨e, he, maySame_names hnw hne hm hs⟩⟩)
  | assumeInstOut _ hin _ _ hv _ ihr ihs ihq ihe =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨g, hg, hng⟩ := ihe.2
    refine put ihr (pass_in (hi ihr hin) hb (List.any_eq_true.mpr ⟨e, he, ?_⟩) hnb)
    have hg : g ∈ c.gone p := by simpa [Cert.ctx, Cert.gone] using hg
    simp only [Bool.or_eq_true, Bool.and_eq_true, decide_eq_true_eq, List.any_eq_true]
    exact Or.inr ⟨by rw [hnb.sort, hv], g, hg, by rw [hng.sort, hne.sort]⟩
  | assumeSame _ hin _ _ hm hs ihr ihs ihq =>
    have h := hi ihr hin
    obtain ⟨a, ha, hna⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    simp only [instrOk, passed, Bool.and_eq_true] at h
    refine put ihr (In.sub ⟨_, List.mem_flatMap.mpr ⟨a, ha, List.mem_map.mpr ⟨e, List.mem_filter.mpr ⟨he, maySame_names hna hne hm hs⟩, rfl⟩⟩, ?_⟩ h.2)
    split
    · rename_i hb; subst hb; exact meet_names hna hne hm
    · rename_i hb; simp only [Bool.not_eq_true] at hb; subst hb; exact unlike_names hna hne hm
  | assumeValue _ hin _ hm ihr ihs =>
    have h := hi ihr hin
    obtain ⟨a, ha, hna⟩ := see ihr ihs
    simp only [instrOk, passed, Bool.and_eq_true] at h
    exact put ihr (In.sub ⟨_, List.mem_map.mpr ⟨a, List.mem_filter.mpr ⟨ha, mayNumber_names hna hm⟩, rfl⟩, asked_names hna hm⟩ h.2)
  | assumeThere _ hin _ _ ihr ihs ihq =>
    obtain ⟨a, ha, hna⟩ := see ihr ihs
    obtain ⟨e, he, _⟩ := see ihr ihq
    exact put ihr (pass_in (hi ihr hin) ha (by simp [mayPass, List.ne_nil_of_mem he]) hna)
  | assumeTagGetter _ hin _ _ ihr ihs ihg =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hg]
  | assumeTagUnknown _ hin _ hu ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have h := rule_there (hi ihr hin) hb
    rw [← hnb.sort] at hu
    simp [hasRule, readAll_unknown hu] at h
  | assumeNumber _ hin _ _ hm ihr ihs ihread =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    exact Or.inr (List.any_eq_true.mpr ⟨w, hw, mayNumber_names hnw hm⟩)
  | assumeNumberGetter _ hin _ _ ihr ihs ihg =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hg]
  | assumeNumberUnknown _ hin _ hu ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have h := rule_there (hi ihr hin) hb
    rw [← hnb.sort] at hu
    simp [hasRule, readAll_unknown hu] at h
  | assumeHas _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, hnb.sort, hm]
  | assumeHasDeleted _ hin _ _ hk hr ihr ihs ihd =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hdel := deleted_isDeleted ihd hk
    rw [← hnb.name (told_ne_prim ihd.1)] at hdel
    rw [← hnb.sort] at hr
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, hr, hdel]
  | @assumeHasShrunk _ _ _ _ k _ _ hin _ _ hr ihr ihs ihsh =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    rw [← hnb.sort] at hr
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    rcases ihsh.2 with hsh | hdel
    · rw [← hnb.name (arr_ne_prim ihsh.1)] at hsh
      simp [mayPass, hr, hsh]
    · rw [← hnb.name (arr_ne_prim ihsh.1)] at hdel
      have hdel : c.isDeleted b k = true := by simp only [Cert.isDeleted, hdel, Bool.true_or]
      simp [mayPass, hr, hdel]
  | assumeHasOwn _ hin _ _ ihr ihs ihf =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨d, hd, _⟩ := hf
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hd]
  | assumeHasGetter _ hin _ _ ihr ihs ihg =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    obtain ⟨d, hd, hf⟩ := List.mem_flatMap.mp hg
    have hf : _ ∈ gettersOf p c d _ := hf
    rcases List.mem_cons.mp hd with hd | hd
    · subst hd; simp [mayPass, List.ne_nil_of_mem hf]
    · simp [mayPass, List.ne_nil_of_mem hd]
  | assumeHasSetter _ hin _ _ ihr ihs ihg =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    obtain ⟨d, hd, hf⟩ := List.mem_flatMap.mp hg
    have hf : _ ∈ settersOf p c d _ := hf
    rcases List.mem_cons.mp hd with hd | hd
    · subst hd; simp [mayPass, List.ne_nil_of_mem hf]
    · simp [mayPass, List.ne_nil_of_mem hd]
  | assumeHasInherited _ hin _ ho hr _ ihr ihs ihf =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hb' := hnb.name (by intro q hq; subst hq; simp [Value.chainOf] at ho)
    obtain ⟨d, hd, _⟩ := held_inherited (p := p) ho hr ihf.2
    rw [← hb'] at hd
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hd]
  | assumeInstFound _ hin _ _ _ hm ihr ihs ihq ihf =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨d, hd, hnd⟩ := finds_name hnb ihf
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    refine List.any_eq_true.mpr ⟨e, he, ?_⟩
    rw [← hnd.sort, ← hne.sort] at hm
    simp only [Bool.or_eq_true]
    exact Or.inl (Or.inr (List.any_eq_true.mpr ⟨d, hd, hm⟩))
  | assumeHasFound _ hin _ _ ihr ihs ihf =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨d, hd, _⟩ := finds_name hnb ihf
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hd]
  | assumeArr _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp only [mayPass, hnb.sort, hm]
  | assumeSparse _ hin _ ha _ ihr ihs ihd =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hne : c.deletedOf b ≠ [] := by
      rw [hnb.name (told_ne_prim ihd.1)]
      intro hemp
      rcases ihd.2 with hd | hd <;> simp [hemp] at hd
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, hnb.sort, ha, hne]
  | assumeDense _ hin _ ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass]
  | assumeTypeof _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp only [mayPass, hnb.sort, hm]
  | assumeTruthy _ hin _ hm ihr ihs =>
    have h := hi ihr hin
    obtain ⟨a, ha, hna⟩ := see ihr ihs
    simp only [instrOk, passed, Bool.and_eq_true] at h
    exact put ihr (In.sub ⟨_, List.mem_map.mpr ⟨a, List.mem_filter.mpr ⟨ha, mayTruthy_names hna hm⟩, rfl⟩, settled_names hna hm⟩ h.2)
  | assumePropTruthy _ hin _ _ hm ihr ihs ihread =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    exact Or.inr (List.any_eq_true.mpr ⟨w, hw, mayTruthy_names hnw hm⟩)
  | assumePropTypeof _ hin _ _ hm ihr ihs ihread =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    exact Or.inr (List.any_eq_true.mpr ⟨w, hw, by rw [hnw.sort, hm]⟩)
  | assumePropArr _ hin _ _ hm ihr ihs ihread =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    exact Or.inr (List.any_eq_true.mpr ⟨w, hw, by rw [hnw.sort, hm]⟩)
  | assumePropInst _ hin _ _ _ hm ihr ihs ihread ihq =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    exact Or.inr (List.any_eq_true.mpr ⟨w, hw, List.any_eq_true.mpr ⟨e, he, by rw [hnw.sort, hne.sort, hm, Bool.true_or, Bool.true_or]⟩⟩)
  | assumePropInstOut _ hin _ _ _ hw _ ihr ihs ihread ihq ihe =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨g, hg, hng⟩ := ihe.2
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hwm, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    have hg : g ∈ c.gone p := by simpa [Cert.ctx, Cert.gone] using hg
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    refine Or.inr (List.any_eq_true.mpr ⟨w, hwm, List.any_eq_true.mpr ⟨e, he, ?_⟩⟩)
    simp only [Bool.or_eq_true, Bool.and_eq_true, decide_eq_true_eq, List.any_eq_true]
    exact Or.inr ⟨by rw [hnw.sort, hw], g, hg, by rw [hng.sort, hne.sort]⟩
  | assumePropInstFound _ hin _ _ _ _ hm ihr ihs ihread ihq ihf =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    obtain ⟨d, hd, hnd⟩ := finds_name hnw ihf
    refine put ihr (pass_in h hb ?_ hnb)
    rw [← hnd.sort, ← hne.sort] at hm
    simp only [mayPass, hS, Option.getD_some, Bool.or_eq_true]
    refine Or.inr (List.any_eq_true.mpr ⟨w, hw, List.any_eq_true.mpr ⟨e, he, ?_⟩⟩)
    simp only [Bool.or_eq_true]
    exact Or.inl (Or.inr (List.any_eq_true.mpr ⟨d, hd, hm⟩))
  | assumePropUnknown _ hin _ hu ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have h := rule_there (hi ihr hin) hb
    rw [← hnb.sort] at hu
    simp [hasRule, readAll_unknown hu] at h
  | assumePropGetter _ hin _ _ ihr ihs ihg =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hg]
  | assumeMade _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    exact put ihr (pass_in (hi ihr hin) hb (made_passes hty (hnb.sort ▸ hm)) hnb)
  | readFound _ hk _ ihf ihread =>
    intro a hn
    obtain ⟨b, hb, hnb⟩ := finds_name hn ihf
    exact read_found hlk hb (by simp [mayInherit, hn.sort, hk]) (ihread b hnb)
  | readLost hs _ hk ihf =>
    intro a hn
    obtain ⟨b, hb, _⟩ := finds_name hn ihf
    exact read_lost hs hb (by simp [mayInherit, hn.sort, hk])
  | readOwn hp _ ihf => exact fun a hn => read_lift fun S hS => read_own hn hp ihf.1 ihf.2 hS
  | @readMethod k' _ _ _ _ _ _ g e hm _ ihe =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, readOf, method_member hm, Option.some.injEq] at hS
    subst hS
    refine ⟨.fn g (c.ctx e), ?_, Or.inl (by simp [Cert.name, Value.fine]), ihe.1⟩
    cases memberDeleted p c _ _ <;> simp [method_mem hm ihe.2]
  | @readMethodProto _ _ _ _ g e hm _ ihe =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, readOf, method_member hm, Option.some.injEq] at hS
    subst hS
    refine ⟨.fn g (c.ctx e), ?_, Or.inl (by simp [Cert.name, Value.fine]), ihe.1⟩
    cases memberDeleted p c _ _ <;> simp [method_mem_proto hm ihe.2]
  | readMadeProto hr =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, classVals, Option.some.injEq] at hS
    subst hS
    exact ⟨.cls _, by simp, names_cls⟩
  | readProto hr =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, protoVals, Option.some.injEq] at hS
    subst hS
    exact ⟨.proto _, by simp, names_proto⟩
  | readAbsent hs hr =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, absent, hs, Bool.false_eq_true, ite_false, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_append_left _ List.mem_cons_self, names_undef⟩
  | @readLibrary _ _ v hr hv =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    rcases hv with hv | hv
    · cases v <;> simp only [Value.sort, reduceCtorEq] at hv
      exact ⟨.outside, by simp, names_outside⟩
    · subst hv; exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | readMade hr =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, classVals, Option.some.injEq] at hS
    subst hS
    exact ⟨.cls _, by simp, names_cls⟩
  | @readNum _ _ v hr hv =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.prim .num, by simp, names_prim hv⟩
  | @readSize _ _ v hr hv =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    rcases hv with hv | hv
    · exact ⟨.prim .num, by simp, names_prim hv⟩
    · subst hv
      exact ⟨.undef, by simp, names_undef⟩
  | readNone hr =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, by simp, names_undef⟩
  | readPlain hr hv =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ((answer_own (in_foreign hv)).left _).left _
  | readOut hr hv _ ihc =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr hv
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    rcases hv with hv | hv
    · exact ((answer_comes hv ihc).left _).left _
    · obtain ⟨b, hb, hbn⟩ := ihc
      exact ⟨b, List.mem_append_right _ (by simpa [givenTo, hv] using hb), hbn⟩
  | readTypedOpt hr hp ho =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, ho, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, by simp, names_undef⟩
  | readTypedVal hr hp hm hmv =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, Option.some.injEq] at hS
    subst hS
    exact ((((inhabit_val hm hmv).right _).left _).left _).left _
  | readTypedKnownAny hr hp ha _ ihc =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha' := hn.name (by simp)
    simp only [Cert.name] at ha'
    subst ha'
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, Option.some.injEq] at hS
    subst hS
    exact ((((inhabit_any ha ihc).right _).left _).left _).left _
  | readTypedNum hr hp hv =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, Option.some.injEq] at hS
    subst hS
    exact ⟨.prim .num, by simp, names_prim hv⟩
  | readTypedSize hr hp hv =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, Option.some.injEq] at hS
    subst hS
    rcases hv with hv | hv
    · exact ⟨.prim .num, by simp, names_prim hv⟩
    · subst hv; exact ⟨.undef, by simp, names_undef⟩
  | readTypedAbsent hr hp =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, by simp, names_undef⟩
  | readTypedAny hr hp _ ihc =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, typedReadVals, hp, Option.some.injEq] at hS
    subst hS
    exact ((ihc.left _).left _).left _
  | readShared hs hv =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hs
    exact in_shared (shared_read hs hS) hv
  | readStatic hr hv =>
    refine fun a hn => read_lift fun S hS => ?_
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    obtain ⟨b, hb, hbn⟩ := in_foreign hv
    exact ⟨b, List.mem_append_left _ hb, hbn⟩
  | @readAbove q _ _ _ k _ hp hc _ ihf =>
    refine fun a hn => read_lift fun S hS => ?_
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    obtain ⟨b, hb, hbn⟩ := held_above (p := p) hc ihf.2
    have hr : readOf p (.cls q) k = .unknown ∨ readOf p (.cls q) k = .static ∨ readOf p (.cls q) k = .own ∨
        readOf p (.cls q) k = .born ∨ readOf p (.cls q) k = .member := by
      have hr : readOf p (.cls q) k = .unknown ∨ readOf p (.cls q) k = .static ∨ readOf p (.cls q) k = .own ∨
          readOf p (.cls q) k = .born ∨ readOf p (.cls q) k = .member ∨ readOf p (.cls q) k = .proto := by
        simp only [readOf]
        (repeat' split) <;> simp
      simpa [hp] using hr
    unfold readSet at hS
    rcases hr with hr | hr | hr | hr | hr <;> rw [AVal.sort, hr] at hS <;> simp only [Option.some.injEq, reduceCtorEq] at hS <;>
      (subst hS; refine ⟨b, ?_, hbn⟩; first | (simp [hb]; done) | (split <;> simp [hb]))
  | @readInherited o q r j k v ho hr hk _ ihf =>
    refine fun a hn => read_lift fun S hS => ?_
    have hb := held_inherited (p := p) ho hr ihf.2
    cases o <;> simp only [Value.chainOf, reduceCtorEq, Option.some.injEq] at ho <;> subst ho <;>
    · have ha := hn.name (by simp)
      obtain ⟨b, hb, hbn⟩ := hb
      rw [← ha] at hb
      simp only [inheritsAt, Value.sort] at hk
      unfold readSet at hS
      rw [hn.sort] at hS
      simp only [Value.sort] at hS
      split at hk <;> rename_i hro <;> simp only [hro, Option.some.injEq, Bool.false_eq_true] at hS hk <;>
        (subst hS; refine ⟨b, ?_, hbn⟩; first | (simp [hb]; done) | (by_cases hmd : memberDeleted p c a k = true <;> simp [hmd, hb]))
  | deleteOwn _ hin _ hbag ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).1
    rw [hnb.sort, hnb.name (told_ne_prim hbag)] at h
    rcases h with (h | h) | h
    · rw [hbag] at h; cases h
    · exact ⟨hbag, Or.inl h⟩
    · exact ⟨hbag, Or.inr h⟩
  | deleteSetter _ hin _ hbag ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact bag_not_outside hbag
    simp only [hno, Bool.false_eq_true, ite_false, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true', false_or] at h
    have h1 := h.1.1
    rw [hnb.sort, hbag, hnb.name (bag_ne_prim hbag)] at h1
    rcases h1 with (h1 | h1) | h1
    · cases h1
    · exact ⟨bag_told hbag, Or.inl h1⟩
    · exact ⟨bag_told hbag, Or.inr h1⟩
  | deleteAccessorIndex _ hin _ hbag ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).1.2
    rw [hnb.sort, hbag, hnb.name (bag_ne_prim hbag)] at h
    rcases h with (h | h) | h
    · cases h
    · cases h
    · exact ⟨bag_told hbag, Or.inr h⟩
  | deleteGone _ hbag ihv =>
    obtain ⟨b, hb, hnb⟩ := ihv.2
    have hb : b ∈ c.gone p := by simpa [Cert.ctx, Cert.gone] using hb
    have h := hdel b hb
    simp only [Bool.or_eq_true, Bool.and_eq_true, Bool.not_eq_true'] at h
    rw [hnb.sort, hnb.name (hbag.elim bag_ne_prim arr_ne_prim)] at h
    rcases h with ⟨hb1, hb2⟩ | h
    · rcases hbag with hbag | harr
      · rw [hbag] at hb1; cases hb1
      · rw [harr] at hb2; cases hb2
    · exact ⟨hbag.elim bag_told arr_told, Or.inr h⟩
  | shrinkArr _ hin _ ha ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    have hbs : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    rcases h with (h | h) | h
    · rw [hbs] at h; cases h
    · exact ⟨ha, Or.inl h⟩
    · exact ⟨ha, Or.inr h⟩
  | setArrLengthShrink _ hin _ _ ha ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨w, hw, _⟩ := see ihr ihs
    have h := this b hb
    have hbs : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    simp only [storeOk, keepsOk, Bool.and_eq_true] at h
    have h2 := h.2
    have hst : storeOf p b.sort "length" = .length := by
      cases hs : b.sort <;> rw [hs] at hbs <;> simp [VSort.isArr] at hbs; rfl
    rw [hst] at h2
    simp only [Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at h2
    have hall := h2.2.resolve_left (by simp [hbs])
    have hw' := List.all_eq_true.mp hall w hw
    split at hw'
    · exact ⟨ha, by simpa [Bool.or_eq_true] using hw'⟩
    · exact ⟨ha, Or.inr hw'⟩
  | deleteArrSetLength _ hin _ _ ha hne0 ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨w, hw, hnw⟩ := see ihr ihs
    have h := this b hb
    have hbs : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    simp only [storeOk, keepsOk, Bool.and_eq_true] at h
    have h2 := h.2
    have hst : storeOf p b.sort "length" = .length := by
      cases hs : b.sort <;> rw [hs] at hbs <;> simp [VSort.isArr] at hbs; rfl
    rw [hst] at h2
    simp only [Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at h2
    have hall := h2.2.resolve_left (by simp [hbs])
    have hw' := List.all_eq_true.mp hall w hw
    have hwn0 : (w == AVal.const ⟨.num, "0"⟩) = false := by
      rw [beq_eq_false_iff_ne]
      intro heq
      subst heq
      rcases hnw.1 with ⟨he, _⟩ | ⟨q', hvq, hq⟩ | ⟨_, _, _, hq, _, _⟩
      · cases ‹Value› <;> simp [Cert.name] at he
      · cases hq; exact hne0 hvq
      · cases hq
    simp only [hwn0, Bool.false_eq_true, ite_false] at hw'
    exact ⟨arr_told ha, Or.inr hw'⟩
  | @deleteArrSet _ _ _ k _ _ _ hin _ ha hne ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    have hbs : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    simp only [storeOk, keepsOk, Bool.and_eq_true] at h
    have h2 := h.2
    have hst : storeOf p b.sort k = .field := by
      cases hs : b.sort <;> rw [hs] at hbs <;> simp [VSort.isArr] at hbs
      simp [storeOf, names_kept hne]
    rw [hst] at h2
    simp only [Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at h2
    exact ⟨arr_told ha, Or.inr (h2.2.resolve_left (by simp [hbs, hne]))⟩
  | deleteArrSetIndexElem _ hin _ _ ha hel hneed hno ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    rw [hnb.sort, hnj.sort, hel] at h
    simp only [Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq] at h
    have hd : (c.deletedOf b).contains (some holes) = true ∨ (c.deletedOf b).contains none = true := by
      rcases h.1 with (⟨hib, hjs⟩ | ⟨hit | hh, _⟩) | hd
      · rcases hneed with hnf | hne
        · rw [hnf] at hib; cases hib
        · exact absurd hjs hne
      · obtain ⟨k, hk⟩ := Option.isSome_iff_exists.mp hit
        rw [arrHit_some hnb hnj hk] at hno; cases hno
      · exact Or.inl hh
      · exact Or.inr hd
    exact ⟨arr_told ha, hd⟩
  | deleteArrSetIndexShrunk _ hin _ _ ha hel hneed _ ihr iho ihi ihsh =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    have hsh := ihsh.2
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)] at hsh ⊢
    rw [hnb.sort, hnj.sort, hel] at h
    simp only [Bool.and_eq_true, Bool.or_eq_true, beq_iff_eq, Bool.not_eq_true'] at h
    have hd : (c.deletedOf b).contains none = true := by
      rcases h.1 with (⟨hib, hjs⟩ | ⟨_, hns⟩) | hd
      · rcases hneed with hnf | hne
        · rw [hnf] at hib; cases hib
        · exact absurd hjs hne
      · rcases hsh with hsh | hsh
        · rw [hns] at hsh; cases hsh
        · exact hsh
      · exact hd
    exact ⟨arr_told ha, Or.inr hd⟩
  | @deleteArrSetIndexKey _ _ _ _ _ _ _ _ _ k _ hin _ _ ha hkey hsp hk ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    have hbs : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    rw [hnb.sort, hnj.sort, hkey] at h
    simp only [Bool.and_eq_true] at h
    have h2 := h.2
    split at h2
    · rename_i ks hks
      simp only [List.all_eq_true] at h2
      have hst := h2 _ (keys_spell hnj hks hsp)
      simp only [Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at hst
      have h3 := hst.2
      rcases h3 with (h3 | h3) | h3
      · rw [ha] at h3; cases h3
      · rcases hk with hk | hk <;> simp [hk] at h3
      · exact ⟨arr_told ha, Or.inr h3⟩
    · cases hs : b.sort <;> rw [hs] at hbs <;> simp [VSort.isArr] at hbs
      simp only [storeAnyOk, hs, VSort.bag, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h2
      exact ⟨arr_told ha, Or.inr h2.2⟩
  | @deleteArrDefine _ _ _ k _ v len sh _ hin _ ha hne hnbel ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    have hbs : b.sort = .arr len sh := hnb.sort.trans ha
    have hno : b.sort.isOutside = false := by rw [hbs]; rfl
    simp only [hno, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
    have h2 := h.2
    rw [hbs] at h2
    simp only [hne, hnbel, Bool.not_true, Bool.false_or] at h2
    dsimp only [Covered]
    have ha' : v.sort.isArr = true := by rw [ha]; rfl
    rw [← hnb.name (arr_ne_prim ha')]
    exact ⟨arr_told ha', Or.inr h2⟩
  | deleteArrDefineIndex _ hin _ _ ha ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).1
    have hbs : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    dsimp only [Covered]
    rw [← hnb.name (arr_ne_prim ha)]
    simp only [Bool.or_eq_true, Bool.not_eq_true'] at h
    exact ⟨arr_told ha, Or.inr (h.2.resolve_left (by simp [hbs]))⟩
  | readDeleted hs _ hk hr ihd =>
    refine fun a hn => read_lift fun S hS => ?_
    have hdel := deleted_isDeleted ihd hk
    rw [← hn.name (told_ne_prim ihd.1)] at hdel
    rw [← hn.sort] at hr
    simp only [readSet, hr, hs, hdel, Bool.not_false, Bool.true_and, Bool.true_or, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | readTypedLost hs _ hk hr hp ihd =>
    refine fun a hn => read_lift fun S hS => ?_
    have hdel := deleted_isDeleted ihd hk
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha hdel
    subst ha
    simp only [readSet, AVal.sort, hr, typedLost, hp, hs, hdel, Bool.not_false, Bool.and_self, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, by simp, names_undef⟩
  | @readShrunk _ k hs _ hr ihsh =>
    refine fun a hn => read_lift fun S hS => ?_
    have hcond : (c.isDeleted a k || c.isShrunk a) = true := by
      rcases ihsh.2 with hsh | hdel
      · rw [← hn.name (arr_ne_prim ihsh.1)] at hsh
        simp [hsh]
      · rw [← hn.name (arr_ne_prim ihsh.1)] at hdel
        simp only [Cert.isDeleted, hdel, Bool.true_or]
    rw [← hn.sort] at hr
    simp only [readSet, hr, hs, hcond, Bool.not_false, Bool.true_and, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | @readDeletedMember _ _ k hs _ hk hr ihd =>
    refine fun a hn => read_lift fun S hS => ?_
    have hdel := deleted_isDeleted ihd hk
    rw [← hn.name (told_ne_prim ihd.1)] at hdel
    have hmd : memberDeleted p c a k = true := by simp [memberDeleted, hs, hdel]
    rw [← hn.sort] at hr
    simp only [readSet, hr, hmd, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | @readDeletedProtoMember o d q r j k hs ho hr _ hk hro ihd =>
    refine fun a hn => read_lift fun S hS => ?_
    have hdel := deleted_isDeleted ihd hk
    simp only [Cert.name] at hdel
    have hmd : memberDeleted p c a k = true := by
      cases o <;> simp only [Value.chainOf, reduceCtorEq, Option.some.injEq] at ho <;> subst ho <;>
      · have ha := hn.name (by simp)
        simp only [Cert.name] at ha
        subst ha
        simp only [memberDeleted, hs, Bool.not_false, Bool.true_and, protosAbove, Bool.or_eq_true, List.any_eq_true, List.mem_map]
        exact Or.inl (Or.inr ⟨.proto r, ⟨r, hr, rfl⟩, hdel⟩)
    rw [← hn.sort] at hro
    simp only [readSet, hro, hmd, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | @readDeletedStatic q _ r _ _ k hs hr _ hk hro ihd =>
    refine fun a hn => read_lift fun S hS => ?_
    have hdel := deleted_isDeleted ihd hk
    simp only [Cert.name] at hdel
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    have hmd : memberDeleted p c (.cls q) k = true := by
      simp only [memberDeleted, hs, Bool.not_false, Bool.true_and, classesUp, Bool.or_eq_true, List.any_eq_true, List.mem_cons, List.mem_map]
      exact Or.inr ⟨.cls r, Or.inr ⟨r, hr, rfl⟩, hdel⟩
    simp only [readSet, AVal.sort, hro, hmd, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | @readDeletedInherited o d q r j k v hs _ hk ho hr hro _ ihd ihf =>
    refine fun a hn => read_lift fun S hS => ?_
    have hdel := deleted_isDeleted ihd hk
    rw [← hn.name (told_ne_prim ihd.1)] at hdel
    have hb := held_inherited (p := p) ho hr ihf.2
    rw [← hn.name (told_ne_prim ihd.1)] at hb
    rw [← hn.sort] at hro
    simp only [readSet, hro, hs, hdel, Bool.not_false, Bool.true_and, Bool.true_or, ite_true, Option.some.injEq] at hS
    subst hS
    obtain ⟨b, hb, hbn⟩ := hb
    exact ⟨b, by simp [hb], hbn⟩
  | readDeletedFound _ _ hk _ hr _ ihd ihf ihread =>
    intro a hn
    have hdel := deleted_isDeleted ihd hk
    rw [← hn.name (told_ne_prim ihd.1)] at hdel
    obtain ⟨b, hb, hnb⟩ := finds_name hn ihf
    exact read_found hlk hb (by simp [mayInherit, hn.sort, hr, hdel]) (ihread b hnb)
  -- accessors
  | getterOf hm _ ihe =>
    refine ⟨rfl, ihe.1, ?_⟩
    apply getters_own
    simp only [Cert.name, gettersOf, hm]
    exact List.mem_append_left _ (List.mem_append_left _ (made_mem ihe.2))
  | setterOf hm _ ihe =>
    refine ⟨rfl, ihe.1, ?_⟩
    apply setters_own
    simp only [Cert.name, settersOf, hm]
    exact List.mem_append_left _ (List.mem_append_left _ (made_mem ihe.2))
  | getterOfProto hm _ ihe =>
    refine ⟨rfl, ihe.1, ?_⟩
    apply getters_own
    simp only [Cert.name, gettersOf, hm]
    exact List.mem_append_left _ (List.mem_append_left _ (made_mem ihe.2))
  | setterOfProto hm _ ihe =>
    refine ⟨rfl, ihe.1, ?_⟩
    apply setters_own
    simp only [Cert.name, settersOf, hm]
    exact List.mem_append_left _ (List.mem_append_left _ (made_mem ihe.2))
  | @getterInherited o q r j k g e ho hr _ ihg =>
    cases o <;> simp only [Value.chainOf, reduceCtorEq, Option.some.injEq] at ho <;> subst ho <;>
    · refine ⟨rfl, ihg.2.1, ?_⟩
      apply getters_own
      simp only [Cert.name, gettersOf, protosAbove]
      exact List.mem_append_right _ (List.mem_flatMap.mpr ⟨_, List.mem_map_of_mem hr, ihg.2.2⟩)
  | @setterInherited o q r j k g e ho hr _ ihg =>
    cases o <;> simp only [Value.chainOf, reduceCtorEq, Option.some.injEq] at ho <;> subst ho <;>
    · refine ⟨rfl, ihg.2.1, ?_⟩
      apply setters_own
      simp only [Cert.name, settersOf, protosAbove]
      exact List.mem_append_right _ (List.mem_flatMap.mpr ⟨_, List.mem_map_of_mem hr, ihg.2.2⟩)
  | getterMade _ hin _ ha _ ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨f, hf, hnf⟩ := see ihr ihs
    obtain ⟨hf', hfe⟩ := names_fn hnf
    subst hf'
    have h := this b hb
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact bag_not_outside (accessorOn_bag ha)
    simp only [hno, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
    have hs : In c (c.getterAt b _) _ := In.sub ⟨_, List.mem_filter.mpr ⟨hf, rfl⟩, hnf⟩ h.2
    obtain ⟨f, hf, hnf⟩ := hs
    rw [(names_fn hnf).1, hnb.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ha)))] at hf
    exact ⟨ha, hfe, hf⟩
  | getterOut _ hin _ _ ho ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    simp only [hnb.sort, ho, ite_true] at h
    exact ((see ihr ihs).sub h)
  | getterUnknown _ hin _ ha ho ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    simp only [hnb.sort, ho, Bool.false_eq_true, ite_false, Bool.and_eq_true, ha] at h
    cases h.1
  | setterMade _ hin _ ha _ ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨f, hf, hnf⟩ := see ihr ihs
    obtain ⟨hf', hfe⟩ := names_fn hnf
    subst hf'
    have h := this b hb
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact bag_not_outside (accessorOn_bag ha)
    simp only [hno, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
    have hs : In c (c.setterAt b _) _ := In.sub ⟨_, List.mem_filter.mpr ⟨hf, rfl⟩, hnf⟩ h.2
    obtain ⟨f, hf, hnf⟩ := hs
    rw [(names_fn hnf).1, hnb.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ha)))] at hf
    exact ⟨ha, hfe, hf⟩
  | setterOut _ hin _ _ ho ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    simp only [hnb.sort, ho, ite_true] at h
    exact ((see ihr ihs).sub h)
  | setterUnknown _ hin _ ha ho ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    simp only [hnb.sort, ho, Bool.false_eq_true, ite_false, Bool.and_eq_true, ha] at h
    cases h.1.2
  | getterOwn _ ihg => exact ⟨accessorOn_bag ihg.1, ihg.2.1, getters_own (getter_own ihg.1 ihg.2.2)⟩
  | setterOwn _ ihg => exact ⟨accessorOn_bag ihg.1, ihg.2.1, setters_own (setter_own ihg.1 ihg.2.2)⟩
  | getterFound _ _ ihf ihg =>
    obtain ⟨hs, b, hb, hnb⟩ := ihf
    rw [hnb.name (bag_ne_prim ihg.1)] at hb
    exact ⟨hs, ihg.2.1, getters_found hlk hb ihg.2.2⟩
  | setterFound _ _ ihf ihg =>
    obtain ⟨hs, b, hb, hnb⟩ := ihf
    rw [hnb.name (bag_ne_prim ihg.1)] at hb
    exact ⟨hs, ihg.2.1, setters_found hlk hb ihg.2.2⟩
  -- prototypes that the program changes
  | relink _ hin _ _ hr ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := this b hb u hu
    rw [hnb.sort, hnu.sort, hr] at h
    rw [hnb.name (bag_ne_prim (relinkOf_bag hr))] at h
    exact ⟨relinkOf_bag hr, contains_in h hnu⟩
  | relinkUnknown _ hin _ _ hr ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := this b hb u hu
    rw [hnb.sort, hnu.sort, hr] at h
    cases h
  | findsOwn _ ihl =>
    obtain ⟨b, hb, hnb⟩ := ihl.2
    exact ⟨ihl.1, b, found_iff.mpr ⟨_, List.mem_cons_self, link_found hlk hb⟩, hnb⟩
  | findsAbove ho hr _ ihl =>
    obtain ⟨b, hb, hnb⟩ := ihl.2
    exact ⟨chainOf_bag ho, b, found_iff.mpr ⟨_, List.mem_cons_of_mem _ (proto_above ho hr), link_found hlk hb⟩, hnb⟩
  | aboveFound _ ihf => exact ihf
  | aboveMore _ _ iha ihf =>
    obtain ⟨b, hb, hnb⟩ := iha.2
    obtain ⟨d, hd, hnd⟩ := finds_name hnb ihf
    exact ⟨iha.1, d, (found_ok hlk hb).2.2 d hd, hnd⟩
  | home _ hin ihr => exact put ihr (contains_in (hi ihr hin) names_proto)
  | target _ hin _ ihr iho =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hn := hnb.name (by simp)
    simp only [Cert.name] at hn
    subst hn
    exact put ihr (contains_in (this.1 _ hb) names_cls)
  | @targetFn a n d o _ _ _ _ _ _ hin hat hg ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    have hx := ctx_at (p := p) o a ihr
    have hf := fits_at (p := p) o a ihr
    rw [hat] at hx hf
    have h := this.2
    rw [← hx, hf.1] at h
    simp only [hg, bne_self_eq_false, Bool.false_or] at h
    exact put ihr (contains_in h (names_made hf.2.2))
  | getterAbove hc _ ihg =>
    refine ⟨rfl, ihg.2.1, ?_⟩
    have h := ihg.2.2
    simp only [Cert.name] at h ⊢
    exact getters_own (List.mem_flatMap.mpr ⟨_, class_up hc, h⟩)
  | setterAbove hc _ ihg =>
    refine ⟨rfl, ihg.2.1, ?_⟩
    have h := ihg.2.2
    simp only [Cert.name] at h ⊢
    exact setters_own (List.mem_flatMap.mpr ⟨_, class_up hc, h⟩)
  | get _ hin _ _ ihr iho ihread =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr (readOk_in hnb ihread (getOk_read (getEach_one this hb)))
  | getCalls _ hin _ _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ⟨ihr, getOk_call hnb ihg (getEach_one this hb)⟩
  | getUnknown _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact readOk_known hnb (getOk_read (getEach_one this hb)) hu
  | set _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_field hnb (see ihr ihs) hf (this b hb)
  | setOwn _ hin _ _ hf _ ihr iho ihs ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_own hnb (see ihr ihs) hf ihu (this b hb)
  | setFound _ hin _ _ hf _ ihr iho ihs ihq =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_found hnb (see ihr ihs) hf ihq (this b hb)
  | setInherited _ hin _ _ hf hq hr _ ihr iho ihs ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_inherited hnb (see ihr ihs) hf hq hr ihu (this b hb)
  | setCalls _ hin _ _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ⟨ihr, storeOk_call hnb ihg (this b hb)⟩
  | accessorGet _ hin _ hk _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true, Bool.false_eq_true, ite_false] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hf := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ihg.1)))] at hf
    exact put ihr (In.sub ⟨_, List.mem_append_left _ (own_accessor (get := true) (by simp) hk hf), Or.inl (by simp [Cert.name, Value.fine]), ihg.2.1⟩ (this b hb).1)
  | accessorSet _ hin _ hk _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true, Bool.false_eq_true, ite_false] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hf := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ihg.1)))] at hf
    exact put ihr (In.sub ⟨_, List.mem_append_left _ (own_accessor (get := false) (by simp) hk hf), Or.inl (by simp [Cert.name, Value.fine]), ihg.2.1⟩ (this b hb).1)
  | accessorUp _ hin _ hk _ ihr iho ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true, ite_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hf := ihg.2.2
    rw [← hnb.name (bag_ne_prim ihg.1)] at hf
    exact put ihr (In.sub ⟨_, List.mem_append_left _ (seen_any hk hf), Or.inl (by simp [Cert.name, Value.fine]), ihg.2.1⟩ (this b hb).1)
  | seesGetter _ ihg => exact ⟨accessorOn_bag ihg.1, ihg.2.1, seen_own (get := true) ihg.2.2⟩
  | seesSetter _ ihg => exact ⟨accessorOn_bag ihg.1, ihg.2.1, seen_own (get := false) ihg.2.2⟩
  | seesGetterAbove ho hr _ ihg => exact ⟨chainOf_bag ho, ihg.2.1, seen_up (get := true) (looked_proto ho hr) ihg.2.2⟩
  | seesSetterAbove ho hr _ ihg => exact ⟨chainOf_bag ho, ihg.2.1, seen_up (get := false) (looked_proto ho hr) ihg.2.2⟩
  | seesGetterStatic hr _ ihg => exact ⟨rfl, ihg.2.1, seen_up (get := true) (class_up hr) ihg.2.2⟩
  | seesSetterStatic hr _ ihg => exact ⟨rfl, ihg.2.1, seen_up (get := false) (class_up hr) ihg.2.2⟩
  | seesFound _ _ ihf ihs =>
    obtain ⟨b, hb, hnb⟩ := ihf.2
    have hs := ihs.2.2
    rw [← hnb.name (bag_ne_prim ihs.1)] at hs
    exact ⟨ihf.1, ihs.2.1, seen_found hlk hb hs⟩
  | deleteProto _ hin _ hv ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    rw [hnb.sort, hv] at h
    rw [hnb.name (bag_ne_prim (lossOf_bag hv))] at h
    exact ⟨lossOf_bag hv, contains_in h names_proto⟩
  | deleteTop _ hin _ hv ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    rw [hnb.sort, hv] at h
    rw [hnb.name (bag_ne_prim (lossOf_bag hv))] at h
    exact ⟨lossOf_bag hv, contains_in h names_null⟩
  | deleteUnknown _ hin _ hv ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).2
    rw [hnb.sort, hv] at h
    cases h
  | protoOf _ hin _ hg ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr ((proto_in hnb hg).sub (this b hb).1.1.2)
  | protoOfFound _ hin _ _ ihr iho ihl =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hl := ihl.2
    rw [← hnb.name (bag_ne_prim ihl.1)] at hl
    exact put ihr (hl.sub (this b hb).1.2)
  | protoOfOut _ hin _ ho _ ihr iho ihc =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr (ihc.sub (by simpa [hnb.sort, ho] using (this b hb).2))
  | protoOfHidden _ hin _ hl hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hn := hnb.name (by simp)
    simp only [Cert.name] at hn
    subst hn
    exact put ihr (in_shared (by simpa [hl] using (this _ hb).1.1.1) hw)
  | @ownProto a n d o k cl i q g e _ hin _ hm _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have ha := hnb.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    have hmem : AVal.fn g (c.ctx e) ∈ protoMethods p c (.proto cl) (some k) := by
      simp only [protoMethods, hm]
      exact made_mem ihe.2
    exact put ihr (In.sub ⟨_, List.mem_append_right _ hmem, Or.inl (by simp [Cert.name, Value.fine]), ihe.1⟩ (this _ hb).1)
  | @valuesProto a n d o k cl i q g e _ hin _ hm _ ihr iho ihe =>
    have := hi ihr hin
    replace this := values_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have ha := hnb.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    have hmem : AVal.fn g (c.ctx e) ∈ protoMethods p c (.proto cl) none := by
      simp only [protoMethods, List.mem_flatMap]
      exact ⟨_, member_names (method_some hm), by simp only [hm]; exact made_mem ihe.2⟩
    exact put ihr (In.sub ⟨_, hmem, Or.inl (by simp [Cert.name, Value.fine]), ihe.1⟩ (this _ hb).1.2)
  | accessorGetProto _ hin _ hk hg _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have ha := hnb.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    have hmem := proto_accessor (c := c) (get := true) hk (by simpa using hg) ihe.2
    exact put ihr (In.sub ⟨_, List.mem_append_right _ hmem, Or.inl (by simp [Cert.name, Value.fine]), ihe.1⟩ (this _ hb).1)
  | accessorSetProto _ hin _ hk hg _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have ha := hnb.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    have hmem := proto_accessor (c := c) (get := false) hk (by simpa using hg) ihe.2
    exact put ihr (In.sub ⟨_, List.mem_append_right _ hmem, Or.inl (by simp [Cert.name, Value.fine]), ihe.1⟩ (this _ hb).1)
  | own _ hin _ _ ihr iho ihf =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    exact put ihr ((hf.left _).sub (this b hb).1)
  | ownShared _ hin _ hv hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr ((in_sharedVals hw).sub (by simpa [hnb.sort, hv] using (this b hb).2))
  | accessorShared _ hin _ hv hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr (in_shared (by simpa [hnb.sort, hv] using (this b hb).2) hw)
  | valuesShared _ hin _ hv hw ihr iho =>
    have := hi ihr hin
    replace this := values_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr ((in_sharedVals hw).sub (by simpa [hnb.sort, hv] using (this b hb).2))
  | define _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact definesOn_not_outside hf
    simp only [hno, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
    refine ⟨definesOn_keeps hf, ?_⟩
    rw [← hnb.name (keeps_ne_prim (definesOn_keeps hf))]
    exact (see ihr ihs).sub h.1.2
  | defineOut _ hin _ _ ho ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    simp only [hnb.sort, ho, ite_true, Bool.and_eq_true] at h
    exact ((see ihr ihs).sub h.1)
  | @defineTypedField _ _ _ k _ v _ _ hin _ _ ht ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    have ho : v.sort.isOutside = true := typed_isOutside ht
    simp only [hnb.sort, ho, ht, ite_true, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
    have hk : Keeps v.sort k := Or.inr (Or.inr (Or.inr ht))
    refine ⟨hk, ?_⟩
    rw [← hnb.name (keeps_ne_prim hk)]
    exact (see ihr ihs).sub h.2
  | defineUnknown _ hin _ hf ho ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    simp only [hnb.sort, ho, Bool.false_eq_true, ite_false, Bool.and_eq_true, hf] at h
    cases h.1.1
  | preset _ hin _ _ hg ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    refine ⟨Or.inl hg, ?_⟩
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl hg))]
    exact (see ihr ihs).sub (this b hb).2
  | presetUnknown _ hin _ hg ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).1
    rw [hnb.sort, hg] at h
    cases h
  | superGives _ hin _ _ _ ihr iho ihu ihread =>
    have := hi ihr hin
    simp only [instrOk, superOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, _⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihu
    exact put ihr (readOk_in hnu ihread ((this u hu).2 b hb).1)
  | superCalls _ hin _ _ _ ihr iho ihu ihg =>
    have := hi ihr hin
    simp only [instrOk, superOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihu
    have hg := ihg.2.2
    rw [← hnu.name (bag_ne_prim ihg.1)] at hg
    exact ⟨ihr, ihg.2.1, b, hnb, callsOk_call ((this u hu).2 b hb).2 hg⟩
  | superUnknown _ hin _ _ hu ihr iho ihu =>
    have := hi ihr hin
    simp only [instrOk, superOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, _⟩ := see ihr iho
    obtain ⟨u, hum, hnu⟩ := see ihr ihu
    exact readOk_known hnu ((this u hum).2 b hb).1 hu
  | superOther _ hin _ hu ihr ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨u, hum, hnu⟩ := see ihr ihu
    have h := (this u hum).1
    rw [hnu.sort, hu] at h
    cases h
  | setLength _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_length hnb (see ihr ihs) hf (this b hb)
  | setFlat _ hin _ _ hf hw ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    rw [storeOk_flat hnb (see ihr ihs) hf (this b hb)] at hw
    cases hw
  | setOut _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact (storeOk_out hnb (see ihr ihs) hf (this b hb))
  | setTypedField _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact (storeOk_typedField hnb (see ihr ihs) hf (this b hb))
  | setUnknown _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_known hnb (this b hb) hu
  | index _ hin _ _ hx hsp hk _ ihr iho ihi ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have he := ihe.2
    rw [← hnb.name (arr_ne_prim (indexOf_elem hx))] at he
    have h := h.2
    split at h
    · have hk := const_spells hnj (elem_kind hx hnj.sort) hsp
      subst hk
      exact put ihr (he.sub h)
    · obtain ⟨S, hS, hv⟩ := elem_in h (by rw [hnb.sort]; exact indexOf_elem hx) hk he
      exact put ihr (hv.sub hS)
  | indexKey _ hin _ _ hx hsp _ ihr iho ihi ihread =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      have h := h _ (keys_spell hnj hks hsp)
      exact put ihr (readOk_in hnb ihread (getOk_read h))
    · rename_i hks
      exact put ihr (getAny_in hlk hak hnb (any_spells hnj hks hsp) ihread (anyKinds_one hb (by rw [hnb.sort]; exact h)))
  | indexCalls _ hin _ _ hx hsp _ ihr iho ihi ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      have h := h _ (keys_spell hnj hks hsp)
      exact ⟨ihr, getOk_call hnb ihg h⟩
    · rename_i hks
      exact ⟨ihr, getAny_call hnb (any_spells hnj hks hsp).1 ihg (anyKinds_one hb (by rw [hnb.sort]; exact h))⟩
  | indexKeyUnknown _ hin _ _ hx hsp hu ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      have h := h _ (keys_spell hnj hks hsp)
      exact readOk_known hnb (getOk_read h) hu
    · rename_i hks
      exact getAny_known hlk hak hnb (any_spells hnj hks hsp) (anyKinds_one hb (by rw [hnb.sort]; exact h)) hu
  | indexChar _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact put ihr (contains_in h.2 (names_prim hw))
  | indexNumber _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact put ihr (contains_in h.2 (names_prim hw))
  | indexAbsent _ hin _ _ hno hx hkey ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort] at h
    split at h
    · have hhit : b.arrHit j = none := by
        cases hh : b.arrHit j with
        | none => rfl
        | some k => exact absurd (arrHit_some hnb hnj hh) (by simp [hno])
      simp only [hhit, Bool.false_eq_true, ite_false, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
      exact put ihr (contains_in h.1 names_undef)
    · rename_i ht; exact absurd ht hkey
    · simp only [Bool.false_or, Bool.and_eq_true] at h; exact put ihr (contains_in h.1 names_undef)
    · simp only [Bool.and_eq_true] at h; exact put ihr (contains_in h.1 names_undef)
    · exact put ihr ((comes_own (v := .undef) rfl).sub h)
    · exact put ihr ((answer_own (in_foreign (v := .undef) rfl)).sub h)
    · rename_i ht; exact absurd ht hx
  | @indexDeleted _ _ _ _ _ ib v x k dk _ hin _ _ hhit _ hk ihr iho ihi ihd =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    have hel : indexOf b.sort j.sort = .elem := by rw [hnb.sort, hnj.sort]; exact arrHit_elem hhit
    rw [hel] at h
    dsimp only at h
    have hdel := deleted_isDeleted ihd hk
    rw [← hnb.name (told_ne_prim ihd.1)] at hdel
    have hne : (c.deletedOf b).isEmpty = false := by
      rw [List.isEmpty_eq_false_iff]
      intro hemp
      simp [Cert.isDeleted, hemp] at hdel
    simp only [Bool.and_eq_true] at h
    cases ib with
    | false =>
      simp only [Bool.false_eq_true, ite_false, Bool.or_eq_true, Bool.not_eq_true'] at h
      cases hh : b.arrHit j with
      | none =>
        simp only [hh, Bool.true_eq_false, false_or] at h
        exact put ihr (contains_in h.1 names_undef)
      | some k' =>
        have hk' := arrHit_some hnb hnj hh
        rw [hhit, Option.some.injEq] at hk'
        subst hk'
        simp only [hh, hdel, Bool.true_or, Bool.true_eq_false, false_or] at h
        exact put ihr (contains_in h.1 names_undef)
    | true =>
      cases hh : b.arrHit j with
      | none =>
        simp only [ite_true, hh, hne, Bool.not_false, Bool.or_true, Bool.not_true, Bool.false_or] at h
        exact put ihr (contains_in h.1 names_undef)
      | some k' =>
        have hk' := arrHit_some hnb hnj hh
        rw [hhit, Option.some.injEq] at hk'
        subst hk'
        simp only [ite_true, hh, hdel, Bool.true_or, Bool.or_true, Bool.not_true, Bool.false_or] at h
        exact put ihr (contains_in h.1 names_undef)
  | @indexShrunk _ _ _ _ _ v x k _ hin _ _ hhit _ ihr iho ihi ihsh =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    have hel : indexOf b.sort j.sort = .elem := by rw [hnb.sort, hnj.sort]; exact arrHit_elem hhit
    rw [hel] at h
    dsimp only at h
    simp only [Bool.false_eq_true, ite_false, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at h
    cases hh : b.arrHit j with
    | none =>
      simp only [hh, Bool.true_eq_false, false_or] at h
      exact put ihr (contains_in h.1 names_undef)
    | some k' =>
      rcases ihsh.2 with hsh | hdel
      · rw [← hnb.name (arr_ne_prim ihsh.1)] at hsh
        simp only [hh, hsh, Bool.or_true, Bool.true_eq_false, false_or] at h
        exact put ihr (contains_in h.1 names_undef)
      · rw [← hnb.name (arr_ne_prim ihsh.1)] at hdel
        have hcd : c.isDeleted b k' = true := by simp only [Cert.isDeleted, hdel, Bool.true_or]
        simp only [hh, hcd, Bool.true_or, Bool.true_eq_false, false_or] at h
        exact put ihr (contains_in h.1 names_undef)
  | @indexBoundOther _ _ _ _ _ v x _ hin _ _ hoth hx hkey hch ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort] at h
    split at h
    · rename_i hel
      have hne : (x.sort != .prim .num) = true := by
        rw [bne_iff_ne]
        rcases hoth with ha | hn
        · rw [indexOf_elem hel] at ha; cases ha
        · exact hn
      simp only [ite_true, hne, Bool.true_or, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
      exact put ihr (contains_in h.1 names_undef)
    · rename_i ht; exact absurd ht hkey
    · rename_i ht; exact absurd ht hch
    · simp only [Bool.and_eq_true] at h; exact put ihr (contains_in h.1 names_undef)
    · exact put ihr ((comes_own (v := .undef) rfl).sub h)
    · exact put ihr ((answer_own (in_foreign (v := .undef) rfl)).sub h)
    · rename_i ht; exact absurd ht hx
  | @indexHole _ _ _ _ _ v _ _ _ hin _ _ ha hnum hno _ ihr iho ihi ihd =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    have hel : indexOf b.sort j.sort = .elem := by
      rw [hnb.sort, hnj.sort, hnum]
      cases hs : v.sort <;> rw [hs] at ha <;> simp [VSort.isArr] at ha; rfl
    rw [hel] at h
    have hne : (c.deletedOf b).isEmpty = false := by
      rw [List.isEmpty_eq_false_iff, hnb.name (told_ne_prim ihd.1)]
      intro hemp
      rcases ihd.2 with hd | hd <;> simp [hemp] at hd
    dsimp only at h
    cases hh : b.arrHit j with
    | none =>
      simp only [ite_true, hh, hne, Bool.not_false, Bool.or_true, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
      exact put ihr (contains_in h.1 names_undef)
    | some k' => rw [arrHit_some hnb hnj hh] at hno; cases hno
  | @indexHoleMoved _ _ _ _ _ v x k _ _ hin _ _ hhit _ _ ihr iho ihi ihsh ihd =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    have hel : indexOf b.sort j.sort = .elem := by rw [hnb.sort, hnj.sort]; exact arrHit_elem hhit
    rw [hel] at h
    have hne : (c.deletedOf b).isEmpty = false := by
      rw [List.isEmpty_eq_false_iff, hnb.name (told_ne_prim ihd.1)]
      intro hemp
      rcases ihd.2 with hd | hd <;> simp [hemp] at hd
    dsimp only at h
    cases hh : b.arrHit j with
    | none =>
      simp only [ite_true, hh, hne, Bool.not_false, Bool.or_true, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
      exact put ihr (contains_in h.1 names_undef)
    | some k' =>
      rcases ihsh.2 with hsh | hdel
      · rw [← hnb.name (arr_ne_prim ihsh.1)] at hsh
        simp only [ite_true, hh, hsh, hne, Bool.not_false, Bool.and_true, Bool.or_true, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
        exact put ihr (contains_in h.1 names_undef)
      · rw [← hnb.name (arr_ne_prim ihsh.1)] at hdel
        have hcd : c.isDeleted b k' = true := by simp only [Cert.isDeleted, hdel, Bool.true_or]
        simp only [ite_true, hh, hcd, Bool.true_or, Bool.or_true, Bool.not_true, Bool.false_or, Bool.and_eq_true] at h
        exact put ihr (contains_in h.1 names_undef)
  | indexFlat _ hin _ _ hx _ ihr iho ihi ihc =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    exact put ihr (ihc.sub h)
  | indexPlain _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    exact put ihr ((answer_own (in_foreign hw)).sub h)
  | indexOut _ hin _ _ hx ho _ ihr iho ihi ihc =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    exact put ihr ((answer_comes (by rw [hnb.sort]; exact ho) ihc).sub h)
  | indexAsks _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact coercible_in h.1 ⟨j, List.mem_singleton_self _, hnj⟩
  | setIndex _ hin _ _ _ hx hsp hk ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    have hs := indexOf_elem hx
    refine ⟨Or.inr (Or.inl ⟨hs, names_kept hk⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hs)]
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · have hk := const_spells hnj (elem_kind hx hnj.sort) hsp
      subst hk
      exact (see ihr ihs).sub h
    · exact in_elems (fun _ => hk) (fun _ => names_followed hk) ((see ihr ihs).sub h)
  | setIndexKey _ hin _ _ _ hx hsp hbut hf ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      have h := (h _ (keys_spell hnj hks hsp)).1
      exact storeOk_field hnb (see ihr ihs) hf h
    · rename_i hks
      exact storeAny_there hbut hnb (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 (see ihr ihs) (Or.inl hf) h
  | setIndexOwn _ hin _ _ _ hx hsp hbut hf _ ihr iho ihi ihs ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      have h := (h _ (keys_spell hnj hks hsp)).1
      exact storeOk_own hnb (see ihr ihs) hf ihu h
    · rename_i hks
      exact storeAny_there hbut hnb (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 (see ihr ihs) (Or.inr hf) h
  | setIndexFound _ hin _ _ _ hx hsp hbut hf _ ihr iho ihi ihs ihq =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      have h := (h _ (keys_spell hnj hks hsp)).1
      exact storeOk_found hnb (see ihr ihs) hf ihq h
    · rename_i hks
      exact storeAny_there hbut hnb (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 (see ihr ihs) (Or.inr hf) h
  | setIndexInherited _ hin _ _ _ hx hsp hbut hf hq hr _ ihr iho ihi ihs ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      have h := (h _ (keys_spell hnj hks hsp)).1
      exact storeOk_inherited hnb (see ihr ihs) hf hq hr ihu h
    · rename_i hks
      exact storeAny_there hbut hnb (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 (see ihr ihs) (Or.inr hf) h
  | setIndexCalls _ hin _ _ hx hsp _ ihr iho ihi ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      have h := (h _ (keys_spell hnj hks hsp)).1
      exact ⟨ihr, storeOk_call hnb ihg h⟩
    · rename_i hks
      exact ⟨ihr, storeAny_call hnb (any_spells hnj hks hsp).1 ihg h⟩
  | setIndexLength _ hin _ _ _ hx hsp hf ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      exact storeOk_length hnb (see ihr ihs) hf (h _ (keys_spell hnj hks hsp)).1
    · have ha := store_length hf
      rw [← hnb.sort] at ha
      cases hs : b.sort <;> rw [hs] at ha <;> simp [VSort.isArr] at ha
      simp only [storeAnyOk, hs, VSort.bag, Bool.false_eq_true, ite_false, Bool.and_eq_true] at h
      exact takesAny_length h.1 (see ihr ihs)
  | setIndexKeyUnknown _ hin _ _ hx hsp hu ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      have h := (h _ (keys_spell hnj hks hsp)).1
      exact storeOk_known hnb h hu
    · rename_i hks
      exact storeAny_known hnb (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 h hu
  | setIndexOut _ hin _ _ _ hx hsp hf ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      exact (storeOk_out hnb (see ihr ihs) hf (h _ (keys_spell hnj hks hsp)).1)
    · exact (storeAny_out hnb (see ihr ihs) hf h)
  | setIndexTypedField _ hin _ _ _ hx hsp hbut hf ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      exact (storeOk_typedField hnb (see ihr ihs) hf (h _ (keys_spell hnj hks hsp)).1)
    · rename_i hks
      exact (storeAny_typedField hbut hnb (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 (see ihr ihs) hf h)
  | setIndexFlat _ hin _ _ _ hx hsp hf hw ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      rw [storeOk_flat hnb (see ihr ihs) hf (h _ (keys_spell hnj hks hsp)).1] at hw
      cases hw
    · rw [storeAny_flat hnb (see ihr ihs) hf h] at hw
      cases hw
  | setIndexNumber _ hin _ _ _ hx ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    exact coercible_in h (see ihr ihs)
  | setIndexOther _ hin _ _ _ hx hw ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    rw [flat_in ((see ihr ihs).sub h)] at hw
    cases hw
  | setIndexPlain _ hin _ _ _ hx ho ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx, ho] at h
    exact ((see ihr ihs).sub (by simpa using h))
  | setIndexAsks _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact coercible_in h.1 ⟨j, List.mem_singleton_self _, hnj⟩
  | defineIndex _ hin _ _ _ hsp hd ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact definesOn_not_outside hd
    have hnt : b.sort.isTyped = false := by rw [hnb.sort]; exact definesOn_not_typed hd
    simp only [hnt, hno, Bool.false_eq_true, ite_false, Bool.false_or] at h
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      have h := h _ (keys_spell hnj hks hsp)
      rw [ite_eq_right (fun hc => by rw [← hnb.sort, hc.2] at hd; cases hs : b.sort <;> rw [hs] at hd hc <;> simp [VSort.isArr, definesOn, arrayTakes] at hd hc), Bool.and_eq_true] at h
      refine ⟨definesOn_keeps hd, ?_⟩
      rw [← hnb.name (keeps_ne_prim (definesOn_keeps hd))]
      exact (see ihr ihs).sub h.2
    · rename_i hks
      split at h
      · refine ⟨definesOn_keeps hd, ?_⟩
        rw [← hnb.name (keeps_ne_prim (definesOn_keeps hd))]
        exact takesAny_in (any_spells hnj hks hsp).2 h (see ihr ihs)
      simp only [Bool.and_eq_true, Bool.or_eq_true, decide_eq_true_eq] at h
      exact any_there hnb (h.1.imp definesAny_bag id) (any_spells hnj hks hsp).1 (any_spells hnj hks hsp).2 (see ihr ihs) h.2
  | defineIndexOut _ hin _ _ ho ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ((see ihr ihs).sub (by simpa [hnb.sort, ho] using (this b hb).1))
  | @defineIndexTypedField _ _ _ _ _ v _ k _ _ hin _ _ _ hsp ht ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    simp only [hnb.sort, ht, ite_true] at h
    have hk : Keeps v.sort k := Or.inr (Or.inr (Or.inr ht))
    refine ⟨hk, ?_⟩
    rw [← hnb.name (keeps_ne_prim hk)]
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      exact (see ihr ihs).sub (h _ (keys_spell hnj hks hsp))
    · rename_i hks
      have hne : b.sort.isArr = false := by cases hs : b.sort <;> rw [hnb.sort] at hs <;> rw [hs] at ht <;> simp [VSort.isTyped, VSort.isArr] at ht ⊢
      exact in_elems (fun ha => by rw [hne] at ha; cases ha) (fun _ => (any_spells hnj hks hsp).2) ((see ihr ihs).sub h)
  | defineIndexLength _ hin _ _ _ ha hsp ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    have hb : b.sort.isArr = true := by rw [hnb.sort]; exact ha
    have hnt : b.sort.isTyped = false := by cases hs : b.sort <;> rw [hs] at hb <;> simp [VSort.isArr] at hb; rfl
    have hno : b.sort.isOutside = false := by cases hs : b.sort <;> rw [hs] at hb <;> simp [VSort.isArr] at hb; rfl
    simp only [hnt, hno, Bool.false_eq_true, ite_false, Bool.false_or] at h
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      have h := h _ (keys_spell hnj hks hsp)
      rw [ite_eq_left ⟨hb, rfl⟩] at h
      exact coercible_in h (see ihr ihs)
    · rename_i hks
      split at h
      · exact takesAny_length h (see ihr ihs)
      · rename_i hq
        have hq := number_names (any_spells hnj hks hsp).1 (Classical.byContradiction fun hn => hq ⟨hb, decide_eq_false hn⟩)
        simp [namesElement] at hq
  | @defineIndexUnknown _ _ _ _ _ v _ _ _ hin _ _ hsp hd ho hl ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    have hnt : v.sort.isTyped = false := not_outside_not_typed ho
    simp only [hnb.sort, hnt, ho, Bool.false_eq_true, ite_false, Bool.false_or] at h
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true] at h
      have h := h _ (keys_spell hnj hks hsp)
      rw [ite_eq_right (fun hc => hl hc.1 hc.2), hd] at h
      cases h
    · rename_i hks
      split at h
      · rename_i ha
        have hp := (any_spells hnj hks hsp).2
        cases hs : v.sort <;> rw [hs] at ha hd <;> simp [VSort.isArr] at ha
        have hd : arrayTakes _ = false := hd
        simp only [arrayTakes, hl (by rw [hs]; rfl), followed_proto hp, hp.2] at hd
        cases hd
      simp only [Bool.and_eq_true, Bool.or_eq_true, decide_eq_true_eq] at h
      rcases h.1 with h | ⟨ha, hq⟩
      · have h := bag_defines (p := p) h (any_spells hnj hks hsp).2.1
        rw [hnb.sort, hd] at h
        cases h
      · cases hs : v.sort <;> rw [hs] at ha hd <;> simp [VSort.isArr] at ha
        rw [definesOn, names_kept (number_names (any_spells hnj hks hsp).1 hq)] at hd
        cases hd
  | defineIndexAsks _ hin _ _ ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    exact coercible_in ((this b hb).2 j hj).1.1 ⟨j, List.mem_singleton_self _, hnj⟩
  | getterIndex _ hin _ _ hsp ha _ ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    simp only [Bool.or_eq_true] at h
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact bag_not_outside (accessorOn_bag ha)
    have hs := accessorIndex_in (h.resolve_left (by simp [hno])) hnj hsp (see ihr ihs)
    rw [hnb.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ha)))] at hs
    exact ⟨ha, hs⟩
  | setterIndex _ hin _ _ hsp ha _ ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    simp only [Bool.or_eq_true] at h
    have hno : b.sort.isOutside = false := by rw [hnb.sort]; exact bag_not_outside (accessorOn_bag ha)
    have hs := accessorIndex_in (h.resolve_left (by simp [hno])) hnj hsp (see ihr ihs)
    rw [hnb.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ha)))] at hs
    exact ⟨ha, hs⟩
  | accessorIndexOut _ hin _ _ ho ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ((see ihr ihs).sub (by simpa [hnb.sort, ho] using (this b hb).1.1))
  | accessorIndexUnknown _ hin _ _ hsp ha ho ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := ((this b hb).2 j hj).2
    simp only [Bool.or_eq_true] at h
    have h := h.resolve_left (by rw [hnb.sort, ho]; simp)
    rw [← hnb.sort] at ha
    split at h
    · rename_i ks hks
      simp only [List.all_eq_true, Bool.and_eq_true] at h
      rw [(h _ (keys_spell hnj hks hsp)).1] at ha
      cases ha
    · rename_i hks
      simp only [Bool.and_eq_true] at h
      rw [bag_accessor h.1 (any_spells hnj hks hsp).2.1] at ha
      cases ha
  | accessorIndexAsks _ hin _ _ ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    exact coercible_in ((this b hb).2 j hj).1 ⟨j, List.mem_singleton_self _, hnj⟩
  | elem _ hin _ hx hk _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have he := ihe.2
    rw [← hnb.name (arr_ne_prim (iterOf_elems hx))] at he
    obtain ⟨S, hS, hv⟩ := elem_in h.2 (by rw [hnb.sort]; exact iterOf_elems hx) (isIndex_names hk) he
    exact put ihr (hv.sub hS)
  | elemHole _ hin _ hx _ ihr iho ihd =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    simp only [Bool.and_eq_true, Bool.or_eq_true, List.isEmpty_iff] at h
    have hne : c.deletedOf b ≠ [] := by
      rw [hnb.name (told_ne_prim ihd.1)]
      intro hemp
      rcases ihd.2 with hd | hd <;> simp [hemp] at hd
    exact put ihr (contains_in (h.1.resolve_left hne) names_undef)
  | elemChar _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    exact put ihr (contains_in h (names_prim hw))
  | elemNumber _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    exact put ihr (contains_in h (names_prim hw))
  | elemPlain _ hin _ hx _ ihr iho ihc =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    exact put ihr (ihc.sub h)
  | elemTypedVal _ hin _ he ht hm hmv ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hb' := hnb.name (by simp)
    simp only [Cert.name] at hb'
    subst hb'
    have h := this _ hb
    simp only [AVal.sort, iterOf, typedIterVals, he, Bool.and_eq_true] at h
    obtain ⟨a', ha', hna'⟩ := inhabit_val hm hmv
    exact put ihr (In.sub ⟨a', List.mem_flatMap.mpr ⟨_, ht, ha'⟩, hna'⟩ h.1)
  | elemTypedKnownAny _ hin _ he ht ha _ ihr iho ihc =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hb' := hnb.name (by simp)
    simp only [Cert.name] at hb'
    subst hb'
    have h := this _ hb
    simp only [AVal.sort, iterOf, typedIterVals, he, Bool.and_eq_true] at h
    obtain ⟨a', ha', hna'⟩ := inhabit_any ha ihc
    exact put ihr (In.sub ⟨a', List.mem_flatMap.mpr ⟨_, ht, ha'⟩, hna'⟩ h.1)
  | elemTypedAny _ hin _ he _ ihr iho ihc =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hb' := hnb.name (by simp)
    simp only [Cert.name] at hb'
    subst hb'
    have h := this _ hb
    simp only [AVal.sort, iterOf, typedIterVals, he, Bool.and_eq_true] at h
    exact put ihr (ihc.sub h.1)
  | elemTypedField _ hin _ hk _ ihr iho ihf =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hb' := hnb.name (by simp)
    simp only [Cert.name] at hb'
    subst hb'
    have h := this _ hb
    simp only [AVal.sort, iterOf, Bool.and_eq_true] at h
    obtain ⟨S, hS, hv⟩ := index_in h.2 (isIndex_names hk) ihf.2
    exact put ihr (hv.sub hS)
  | elemShared _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    exact put ihr ((in_sharedVals hw).sub h)
  | putElem _ hin _ _ hx hk ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    have hs := iterOf_elems hx
    refine ⟨Or.inr (Or.inl ⟨hs, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hs)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) ((see ihr ihs).sub h)
  | putElemPlain _ hin _ _ hx ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rcases hx with hx | hx <;> rw [hnb.sort, hx] at h
    · rw [takenBy, iter_plain hx]
      exact (at_outs ((see ihr ihs).sub h))
    · simp only [Bool.and_eq_true] at h
      rw [takenBy, iter_typed hx]
      exact ((see ihr ihs).sub h.1)
  | @putElemTypedField _ _ _ _ v k _ _ hin _ _ hx hk ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have ht : v.sort.isTyped = true := by
      cases hs : v.sort with
      | typed _ => rfl
      | prim pk => rw [hs] at hx; cases pk <;> simp [iterOf] at hx
      | _ => rw [hs] at hx; simp [iterOf] at hx
    have hk' : Keeps v.sort k := Or.inr (Or.inr (Or.inr ht))
    refine ⟨hk', ?_⟩
    rw [← hnb.name (keeps_ne_prim hk')]
    have hne : b.sort.isArr = false := by cases hs : b.sort <;> rw [hnb.sort] at hs <;> rw [hs] at ht <;> simp [VSort.isTyped, VSort.isArr] at ht ⊢
    obtain ⟨e, he, hn⟩ := (see ihr ihs).sub h.2
    rcases List.mem_append.mp he with he | he
    · exact in_elems (fun ha => by rw [hne] at ha; cases ha) (fun _ => names_followed (isIndex_names hk)) ⟨e, he, hn⟩
    · exact in_numbered hne (isIndex_names hk) ⟨e, he, hn⟩
  | putNamed _ hin _ _ hv hk hne hs ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).resolve_left (by simp [hnb.sort, hv])
    refine ⟨Or.inr (Or.inl ⟨hv, keeps_takes hk⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    refine in_loose (fun _ => hk) (fun _ => by simpa [maySpell, Followed] using hs) ?_
    rw [hne]
    exact (see ihr ihs).sub h
  | putElemUnknown _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rcases hx with hx | hx <;> rw [hnb.sort, hx] at h <;> cases h
  | spread _ hin _ _ hx _ hv ihr iho ihs ihw =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have hw := ihw.2
    rw [← hnu.name (keeps_ne_prim ihw.1)] at hw
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (names_index _)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact moved_in (iterOf_elems (by rw [hnu.sort]; exact hx)) h.2 (by omega) (by omega) hw
  | spreadHole _ hin _ _ hx _ hdk hv ihr iho ihs ihd =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    simp only [Bool.and_eq_true, Bool.or_eq_true] at h
    have hne : (c.deletedOf u).all (· == some holes) ≠ true := by
      rw [hnu.name (told_ne_prim ihd.1)]
      intro hall
      simp only [List.all_eq_true, beq_iff_eq] at hall
      rcases ihd.2 with hd | hd
      · exact hdk (hall _ (List.contains_iff_mem.mp hd))
      · cases hall _ (List.contains_iff_mem.mp hd)
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (names_index _)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => names_index _) (fun _ => names_followed (names_index _)) (contains_in (h.1.resolve_left (fun h => hne h.1)) names_undef)
  | spreadHoles _ hin _ _ hx _ _ hv ihr iho ihs ihd ihw =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    simp only [Bool.and_eq_true, Bool.or_eq_true, List.isEmpty_iff] at h
    have hne : c.deletedOf u ≠ [] := by
      rw [hnu.name (told_ne_prim ihd.1)]
      intro hemp
      rcases ihd.2 with hd | hd <;> simp [hemp] at hd
    have hw := ihw.2
    rw [← hnu.name (keeps_ne_prim ihw.1)] at hw
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (names_index _)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    refine in_elems (fun _ => names_index _) (fun _ => names_followed (names_index _)) (contains_in (h.1.resolve_left ?_) names_undef)
    rintro ⟨_, h' | h'⟩
    · exact hne h'
    · exact nothing_from (iterOf_elems (by rw [hnu.sort]; exact hx)) h' (by omega) hw
  | spreadChar _ hin _ _ hx hv hk hw ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) (contains_in h (names_prim hw))
  | spreadNumber _ hin _ _ hx hv hk hw ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) (contains_in h (names_prim hw))
  | spreadPlain _ hin _ _ hx hv hk _ ihr iho ihs ihc =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) (ihc.sub h)
  | spreadTypedVal _ hin _ _ he ht hm hmv hv hk ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hu' := hnu.name (by simp)
    simp only [Cert.name] at hu'
    subst hu'
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h _ hu
    simp only [AVal.sort, iterOf, typedIterVals, he, Bool.and_eq_true] at h
    obtain ⟨a', ha', hna'⟩ := inhabit_val hm hmv
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk))
      (In.sub ⟨a', List.mem_flatMap.mpr ⟨_, ht, ha'⟩, hna'⟩ h.1)
  | spreadTypedKnownAny _ hin _ _ he ht ha _ hv hk ihr iho ihs ihc =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hu' := hnu.name (by simp)
    simp only [Cert.name] at hu'
    subst hu'
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h _ hu
    simp only [AVal.sort, iterOf, typedIterVals, he, Bool.and_eq_true] at h
    obtain ⟨a', ha', hna'⟩ := inhabit_any ha ihc
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk))
      (In.sub ⟨a', List.mem_flatMap.mpr ⟨_, ht, ha'⟩, hna'⟩ h.1)
  | spreadTypedAny _ hin _ _ he _ hv hk ihr iho ihs ihc =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hu' := hnu.name (by simp)
    simp only [Cert.name] at hu'
    subst hu'
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h _ hu
    simp only [AVal.sort, iterOf, typedIterVals, he, Bool.and_eq_true] at h
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) (ihc.sub h.1)
  | spreadTypedField _ hin _ _ hk' _ hv hk ihr iho ihs ihf =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hu' := hnu.name (by simp)
    simp only [Cert.name] at hu'
    subst hu'
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h _ hu
    simp only [AVal.sort, iterOf, Bool.and_eq_true] at h
    obtain ⟨S, hS, hvv⟩ := index_in h.2 (isIndex_names hk') ihf.2
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) (hvv.sub hS)
  | spreadShared _ hin _ _ hx hv hk hw ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := (arrays_all this hb).2
    simp only [List.all_eq_true] at h
    have h := h u hu
    rw [hnu.sort, hx] at h
    refine ⟨Or.inr (Or.inl ⟨hv, names_kept (isIndex_names hk)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hv)]
    exact in_elems (fun _ => isIndex_names hk) (fun _ => names_followed (isIndex_names hk)) ((in_sharedVals hw).sub h)
  | spreadInto _ hin _ hv ihr iho =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have ha : _ := (arrays_all this hb).1
    rw [hnb.sort] at ha
    rw [ha] at hv; cases hv
  | assign _ hin _ _ _ hk hv ihr iho ihs ihw =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hw := ihw.2
    rw [← hnu.name (keeps_ne_prim ihw.1)] at hw
    exact into_obj hnb hv (assigned_field (by rw [hnb.sort]; exact hv) ((this b hb).2 u hu) hk hw)
  | assignCalls _ hin _ _ _ hk ihr iho ihs ihg =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, _⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnu.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ihg.1)))] at hg
    exact ⟨ihr, ihg.2.1, u, hnu, (assigned_getter ((this b hb).2 u hu) hk hg).1⟩
  | assignGets _ hin _ _ _ hk hfe _ hv ihr iho ihs ihg ihw =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnu.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ihg.1)))] at hg
    obtain ⟨hok, hr⟩ := assigned_getter ((this b hb).2 u hu) hk hg
    obtain ⟨hy, _⟩ := called ⟨ihr, ihg.2.1, u, hnu, hok⟩
    have hw := see hy ihw
    rw [Cert.ctx, ← hnu.whole] at hw
    exact into_obj hnb hv (hr _ _ hfe (by rw [hnb.sort]; exact hv) hw)
  | assignSetter _ hin _ _ _ _ hd hk hv ihr iho ihs ihg ihd =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have hg := ihg.2.2
    rw [← hnu.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ihg.1)))] at hg
    have hdel := deleted_isDeleted ihd hd
    rw [← hnu.name (keeps_ne_prim (k := "") (Or.inl (accessorOn_bag ihg.1)))] at hdel
    exact into_obj hnb hv (assigned_setter (by rw [hnb.sort]; exact hv) ((this b hb).2 u hu) hk hg hdel)
  | assignChar _ hin _ _ hs _ hw hv ihr iho ihs =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).1
    simp only [copiedOk, copiedRest, Bool.and_eq_true, hnu.sort, hs] at h
    exact into_obj hnb hv (in_elems (obj_any hnb hv) (obj_all hnb hv) (contains_in (by simpa using h.2.1.1.2) (names_prim hw)))
  | assignNumber _ hin _ _ hs _ hv ihr iho ihs ihc =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).1
    simp only [copiedOk, copiedRest, Bool.and_eq_true, hnu.sort, hs] at h
    exact into_obj hnb hv (in_elems (obj_any hnb hv) (obj_all hnb hv) (ihc.sub (by simpa using h.2.2)))
  | assignPlain _ hin _ _ hs _ hv ihr iho ihs ihc =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).1
    simp only [copiedOk, copiedRest, Bool.and_eq_true, hnu.sort, hs] at h
    exact into_obj hnb hv (in_elems (obj_any hnb hv) (obj_all hnb hv) (ihc.sub (by simpa [answer, hnu.sort, hs] using h.2.1.2)))
  | assignKnown _ hin _ _ hs hk hd _ hv ihr iho ihs ihw =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).2.2 _ (hnu.sort.trans hs)
    simp only [typedInto, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, List.contains_iff_mem] at h
    have h := (h.2 _ hd).resolve_left hk
    split at h
    · rename_i S hS
      exact into_obj hnb hv ((ihw u hnu S hS).sub h)
    · cases h
  | assignOther _ hin _ _ hs hk hd ht _ hv ihr iho ihs ihc =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).2.2 _ (hnu.sort.trans hs)
    simp only [typedInto, Bool.and_eq_true, ht] at h
    exact into_obj hnb hv (othersOk_obj (by rw [hnb.sort]; exact hv) h.1 (by simp [hd, hk]) ihc)
  | assignIndexed _ hin _ _ hs hk hd ht hm hmv hv ihr iho ihs =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).2.2 _ (hnu.sort.trans hs)
    simp only [typedInto, Bool.and_eq_true, ht] at h
    exact into_obj hnb hv (othersOk_obj (by rw [hnb.sort]; exact hv) h.1 (by simp [hd, hk]) (inhabit_val hm hmv))
  | assignIndexedAny _ hin _ _ hs hk hd ht ha _ hv ihr iho ihs ihc =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).2.2 _ (hnu.sort.trans hs)
    simp only [typedInto, Bool.and_eq_true, ht] at h
    exact into_obj hnb hv (othersOk_obj (by rw [hnb.sort]; exact hv) h.1 (by simp [hd, hk]) (inhabit_any ha ihc))
  | assignShared _ hin _ _ hs hw hv ihr iho ihs =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihs
    have h := ((this b hb).2 u hu).1
    simp only [copiedOk, copiedRest, Bool.and_eq_true, hnu.sort, hs] at h
    exact into_obj hnb hv (in_elems (obj_any hnb hv) (obj_all hnb hv) ((in_sharedVals hw).sub (by simpa [answer, hnu.sort, hs] using h.2.1.2)))
  | assignInto _ hin _ hv ihr iho =>
    have := hi ihr hin
    replace this := assign_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := (this b hb).1
    rw [hnb.sort, hv] at h
    cases h
  | values _ hin _ _ ihr iho ihf =>
    have := hi ihr hin
    replace this := values_each this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨S, hS, hv⟩ := every_in (this b hb).1.1 hf
    exact put ihr (hv.sub hS)
  | coerce _ hin _ ihr ihs => exact coercible_in (hi ihr hin) (see ihr ihs)
  | @coerceElem v _ _ _ hs hk _ ihc ihe =>
    rcases ihc with h | ⟨b, hb, hnb⟩
    · cases v <;> simp [Value.plain, Value.sort, VSort.isArr, VSort.plain, VSort.foreign] at h hs
    · replace hco := fun b (hb : b ∈ c.coerced) => coercedOk_one hco hb
      simp only [List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at hco
      have he := ihe.2
      rw [← hnb.name (arr_ne_prim hs)] at he
      rcases (hco b hb).1 with h | h
      · rw [hnb.sort, hs] at h; cases h
      · obtain ⟨S, hS, hw⟩ := elem_in h.1 (by rw [hnb.sort]; exact hs) (isIndex_names hk) he
        exact coercible_in hS hw
  | @coerceArr v _ _ _ _ hs hk _ ihc ihf =>
    rcases ihc with h | ⟨b, hb, hnb⟩
    · cases v <;> simp [Value.plain, Value.sort, VSort.isArr, VSort.plain, VSort.foreign] at h hs
    · replace hco := fun b (hb : b ∈ c.coerced) => coercedOk_one hco hb
      simp only [List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at hco
      have hf := ihf.2
      rw [← hnb.name (arr_ne_prim hs)] at hf
      rcases (hco b hb).1 with h | h
      · rw [hnb.sort, hs] at h; cases h
      · obtain ⟨g, hg, hng⟩ := hf
        obtain ⟨hg', hfe⟩ := names_fn hng
        subst hg'
        exact ⟨trivial, hfe, b, hnb, by simpa [Cert.ctx] using callsOk_call (h.2 _ hk).2 hg⟩
  | @coerceArrOutside v _ _ _ hs hk _ hl ihc ihf =>
    rcases ihc with h | ⟨b, hb, hnb⟩
    · cases v <;> simp [Value.plain, Value.sort, VSort.isArr, VSort.plain, VSort.foreign] at h hs
    · replace hco := fun b (hb : b ∈ c.coerced) => coercedOk_one hco hb
      simp only [List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true, Bool.not_eq_true'] at hco
      have hf := ihf.2
      rw [← hnb.name (arr_ne_prim hs)] at hf
      rcases (hco b hb).1 with h | h
      · rw [hnb.sort, hs] at h; cases h
      · obtain ⟨g, hg, hng⟩ := hf
        exact handed_in trivial hnb (by simpa [Cert.ctx] using (h.2 _ hk).1) hg hng hl
  | coerceBag _ hb hk ihc =>
    rcases ihc with h | ⟨b, hbm, hnb⟩
    · rename_i v _ _
      cases v <;> simp [Value.plain, Value.sort, VSort.plain, VSort.foreign, VSort.bag] at h hb
    · replace hco := fun b (hb : b ∈ c.coerced) => coercedOk_one hco hb
      simp only [List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true] at hco
      rcases (hco b hbm).2 with h | h
      · rw [hnb.sort, hb] at h; simp at h
      · exact ⟨trivial, b, hnb, b, hnb, by simpa [Cert.ctx] using h _ hk⟩
  | callm _ hin _ ihr iho =>
    have := hi ihr hin
    simp only [instrOk] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ⟨ihr, b, hnb, b, hnb, invokeEach_one this hb⟩
  | callSuper _ hin _ _ ihr iho ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨u, hu, hnu⟩ := see ihr ihu
    exact ⟨ihr, u, hnu, b, hnb, (this u hu).2 b hb⟩
  | callSuperOther _ hin _ hu ihr ihu =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨u, hum, hnu⟩ := see ihr ihu
    have h := (this u hum).1
    rw [hnu.sort, hu] at h
    cases h
  | invokeFound _ _ ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    obtain ⟨u, hu, hnu⟩ := finds_name hnb ihf
    exact ⟨hfa, u, hnu, r, hnr, List.all_eq_true.mpr fun d hd => List.all_eq_true.mp hok d (all_found hlk hu hd)⟩
  | invokeOwn _ _ ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨g, hg, hng⟩ := held_own (p := p) hf
    obtain ⟨hg', hfe⟩ := names_fn hng
    subst hg'
    exact ⟨hfa, hfe, r, hnr, (invokeOk_parts (invokeAll_own hok)).1 _ _ (List.mem_append_left _ hg)⟩
  | invokeOwnOutside _ _ hl ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨g, hg, hng⟩ := held_own (p := p) hf
    exact handed_in hfa hnr (invokeOk_parts (invokeAll_own hok)).2.1 (List.mem_append_left _ hg) hng hl
  | invokeGetter _ _ ihi ihg =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    exact ⟨hfa, ihg.2.1, r, hnr, (invokeAll_gets hok hg).1⟩
  | invokeGets _ _ hfn _ ihi ihg ihh =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    obtain ⟨hcall, hr⟩ := invokeAll_gets hok hg
    obtain ⟨hy, _⟩ := called ⟨hfa, ihg.2.1, r, hnr, hcall⟩
    have hh := see hy ihh
    rw [Cert.ctx, ← hnr.whole] at hh
    obtain ⟨u, hu, hnu⟩ := hh
    obtain ⟨hu', hfi⟩ := names_fn hnu
    subst hu'
    exact ⟨hfa, hfi, r, hnr, callsOk_call (hr _ hfn).2 hu⟩
  | invokeGetsOutside _ _ hfn _ hl ihi ihg ihh =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hg := ihg.2.2
    rw [← hnb.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    obtain ⟨hcall, hr⟩ := invokeAll_gets hok hg
    obtain ⟨hy, _⟩ := called ⟨hfa, ihg.2.1, r, hnr, hcall⟩
    have hh := see hy ihh
    rw [Cert.ctx, ← hnr.whole] at hh
    obtain ⟨u, hu, hnu⟩ := hh
    exact handed_in hfa hnr (hr _ hfn).1 hu hnu hl
  | invokeTag _ _ ihi ihg =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hg := ihg.2.2
    rw [← hnr.name (keeps_ne_prim (k := "") (Or.inl ihg.1))] at hg
    exact ⟨hfa, ihg.2.1, r, hnr, callsOk_call ((invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.2.2.2.2 rfl) hg⟩
  | invokeAbove _ hc _ ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    obtain ⟨g, hg, hng⟩ := held_above (p := p) hc ihf.2
    obtain ⟨hg', hfe⟩ := names_fn hng
    subst hg'
    exact ⟨hfa, hfe, r, hnr, (invokeOk_parts (invokeAll_own hok)).1 _ _ (List.mem_append_left _ hg)⟩
  | invokeAboveOutside _ hc _ hl ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    obtain ⟨g, hg, hng⟩ := held_above (p := p) hc ihf.2
    exact handed_in hfa hnr (invokeOk_parts (invokeAll_own hok)).2.1 (List.mem_append_left _ hg) hng hl
  | invokeInherited _ ho hr _ ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by intro q hq; subst hq; simp [Value.chainOf] at ho)
    subst hb
    obtain ⟨g', hg, hng⟩ := held_inherited (p := p) ho hr ihf.2
    obtain ⟨hg', hfe⟩ := names_fn hng
    subst hg'
    exact ⟨hfa, hfe, r, hnr, (invokeOk_parts (invokeAll_own hok)).1 _ _ (List.mem_append_right _ hg)⟩
  | invokeInheritedOutside _ ho hr _ hl ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by intro q hq; subst hq; simp [Value.chainOf] at ho)
    subst hb
    obtain ⟨g, hg, hng⟩ := held_inherited (p := p) ho hr ihf.2
    exact handed_in hfa hnr (invokeOk_parts (invokeAll_own hok)).2.1 (List.mem_append_right _ hg) hng hl
  | invokeMethod _ hm _ ihi ihe =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    exact ⟨hfa, ihe.1, r, hnr, (invokeOk_parts (invokeAll_own hok)).2.2.1 _ _ (method_mem hm ihe.2)⟩
  | invokeMethodProto _ hm _ ihi ihe =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    exact ⟨hfa, ihe.1, r, hnr, (invokeOk_parts (invokeAll_own hok)).2.2.1 _ _ (method_mem_proto hm ihe.2)⟩
  | invokePrim _ hk hw ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa ((in_given hw).sub ((invokeOk_parts (invokeAll_own hok)).2.2.2.2.1 hk))
  | invokeSelf _ hk ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa (In.sub ⟨r, List.mem_singleton_self r, hnr⟩ ((invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.1 hk))
  | invokeNums _ hk ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa (In.sub ⟨_, List.mem_singleton_self _, names_nums⟩ ((invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.1 hk).1)
  | invokeNumsBuf _ hk hkf _ ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have hp := (invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.1 hk
    have hf2 := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf2
    rcases hkf with rfl | rfl
    · refine ⟨Or.inr (Or.inr (Or.inl ⟨rfl, Or.inl rfl⟩)), ?_⟩
      simp only [Cert.name]
      exact hf2.sub hp.2.1
    · refine ⟨Or.inr (Or.inr (Or.inl ⟨rfl, Or.inr (Or.inl rfl)⟩)), ?_⟩
      simp only [Cert.name]
      exact hf2.sub hp.2.2.1
  | invokeNumsSlice _ hk hkf _ ihi ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have hp := (invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.1 hk
    have hf2 := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf2
    rcases hkf with rfl | rfl
    · refine ⟨Or.inr (Or.inr (Or.inl ⟨rfl, Or.inr (Or.inr (Or.inl rfl))⟩)), ?_⟩
      simp only [Cert.name]
      exact hf2.sub hp.2.2.2.1
    · refine ⟨Or.inr (Or.inr (Or.inl ⟨rfl, Or.inr (Or.inr (Or.inr rfl))⟩)), ?_⟩
      simp only [Cert.name]
      exact hf2.sub hp.2.2.2.2.1
  | invokeNumsForeign _ hk hkf hf ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have hp := (invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.1 hk
    rcases hkf with rfl | rfl
    · refine ⟨Or.inr (Or.inr (Or.inl ⟨rfl, Or.inl rfl⟩)), ?_⟩
      simp only [Cert.name]
      exact (in_foreign hf).sub hp.2.2.2.2.2.1
    · refine ⟨Or.inr (Or.inr (Or.inl ⟨rfl, Or.inr (Or.inl rfl)⟩)), ?_⟩
      simp only [Cert.name]
      exact (in_foreign hf).sub hp.2.2.2.2.2.2
  | invokePlain _ hk hw ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa ((answer_own (in_foreign hw)).sub ((invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.1 hk))
  | invokeShared _ hk ho hw ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa ((answer_shared (hnb.sort.trans ho) (Or.inr hw)).sub
      ((invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.1 hk))
  | invokeHands _ hk hx _ hw ihi iha =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have h := (invokeOk_parts (invokeAll_own hok)).2.2.2.1 hk
    simp only [argsOut, Bool.and_eq_true, List.all_eq_true] at h
    exact goneOut_in (h.1 _ hx) (see hfa iha) hw
  | invokeHandsNumsBuf _ hk hx _ hvn hkf _ hw ihi iha ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have h := (invokeOk_parts (invokeAll_own hok)).2.2.2.1 hk
    simp only [argsOut, Bool.and_eq_true, List.all_eq_true] at h
    exact goneOut_nums_buf (h.1 _ hx) (see hfa iha) hvn hkf ihf.2 hw
  | invokeHandsMore _ hk hm _ _ hw ihi ihu ihf =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have h := (invokeOk_parts (invokeAll_own hok)).2.2.2.1 hk
    simp only [argsOut, hm, Bool.and_eq_true, List.all_eq_true] at h
    obtain ⟨u, hu, hnu⟩ := see hfa ihu
    have hf := ihf.2
    rw [← hnu.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨S, hS, hv⟩ := every_in (h.2 u hu) hf
    exact goneOut_in hS hv hw
  | invokeHandsMoreNumsBuf _ hk hm _ _ hvn hkf _ hw ihi ihu ihf ihb =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    have h := (invokeOk_parts (invokeAll_own hok)).2.2.2.1 hk
    simp only [argsOut, hm, Bool.and_eq_true, List.all_eq_true] at h
    obtain ⟨u, hu, hnu⟩ := see hfa ihu
    have hf := ihf.2
    rw [← hnu.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨S, hS, hv⟩ := every_in (h.2 u hu) hf
    exact goneOut_nums_buf hS hv hvn hkf ihb.2 hw
  | invokeOut _ hk ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact ⟨by simp [Value.sort], hfa, r, hnr, .outside, names_outside,
      (invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.2.1 hk⟩
  | invokeTypedKnown _ hk hp hcr ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    have h := (invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.2.2.1 _ rfl hk
    refine ⟨by simp [Value.sort], hfa, r, hnr, .typed _, names_typed, ?_⟩
    simpa [handedFor, typedCallVals, typedMethodVals, methodRet, methodTo, hp, hcr] using h
  | @invokeTypedAny _ _ tid _ _ k _ _ _ hk hm ihi =>
    obtain ⟨hfa, b, hnb, r, hnr, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    have h := (invokeOk_parts (invokeAll_own hok)).2.2.2.2.2.2.2.2.2.1 _ rfl hk
    refine ⟨by simp [Value.sort], hfa, r, hnr, .outside, names_outside, ?_⟩
    have ht : methodTo p tid k = [] := by
      simp only [methodRet] at hm
      simp only [methodTo]
      split at hm <;> simp_all
    simpa [handedFor, handedOk, typedMethodVals, hm, ht] using h
  | invokeUnknown _ hk ihi =>
    obtain ⟨_, b, hnb, _, _, hok⟩ := ihi
    have h := invokeAll_own hok
    rw [← hnb.sort] at hk
    simp [invokeOk, invokeRest, hk] at h
  | call _ hin _ _ ihr ihg ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    obtain ⟨hg', hfe⟩ := names_fn hng
    subst hg'
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    exact ⟨ihr, hfe, b, hnb, callAll_one (this.2 _ hg) hb⟩
  | callOutside _ hin _ hl _ ihr ihg ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true, Bool.and_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    exact handed_in ihr hnb (outsideAll_one this.1 hb) hg hng hl
  | new _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_class hng] at hg
    have h := this _ hg
    simp only [Bool.and_eq_true] at h
    exact put ihr (contains_in h.1.1 ⟨Or.inl (by simp [Cert.name, Value.fine]), trivial⟩)
  | newInit _ hin _ hq hh _ ihr ihg ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_class hng] at hg
    have h := this _ hg
    simp only [Bool.and_eq_true, List.all_eq_true] at h
    have h := h.1.2 _ hq
    rw [hh] at h
    simp only [List.all_eq_true] at h
    exact ⟨ihr, ihe.1, _, ⟨Or.inl (by simp [Cert.name, Value.fine]), trivial⟩, h _ ihe.2⟩
  | newCtor _ hin _ hh _ ihr ihg ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_class hng] at hg
    have h := this _ hg
    simp only [Bool.and_eq_true] at h
    exact ⟨ihr, ihe.1, _, ⟨Or.inl (by simp [Cert.name, Value.fine]), trivial⟩, ctorOk_call h.2 hh ihe.2⟩
  | super _ hin _ hh _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ⟨ihr, ihe.1, b, hnb, ctorOk_call (this _ hb) hh ihe.2⟩
  | newObj _ hin _ hm ihr ihg => exact put ihr (contains_in (newOk_parts (new_fn (hi ihr hin) (see ihr ihg)).1 hm).1 names_obj)
  | newCalls _ hin _ hm ihr ihg =>
    have h := new_fn (hi ihr hin) (see ihr ihg)
    exact ⟨ihr, h.2, _, names_obj, (newOk_parts h.1 hm).2.1⟩
  | newLinks _ hin _ hm _ hl ihr ihg ihf =>
    obtain ⟨b, hb, hnb⟩ := ihf.2
    simp only [Cert.name] at hb
    have h := (newOk_parts (new_fn (hi ihr hin) (see ihr ihg)).1 hm).2.2.1 b hb
    rw [hnb.sort, hl] at h
    exact ⟨rfl, by simpa only [Cert.name] using contains_in h hnb⟩
  | newLinksUnknown _ hin _ hm _ hl ihr ihg ihf =>
    obtain ⟨b, hb, hnb⟩ := ihf.2
    simp only [Cert.name] at hb
    have h := (newOk_parts (new_fn (hi ihr hin) (see ihr ihg)).1 hm).2.2.1 b hb
    rw [hnb.sort, hl] at h
    cases h
  | newGives _ hin _ hm hfe _ hw ihr ihg ihv =>
    have h := new_fn (hi ihr hin) (see ihr ihg)
    have ⟨_, hok, _, hs⟩ := newOk_parts h.1 hm
    obtain ⟨hy, _⟩ := called ⟨ihr, h.2, _, names_obj, hok⟩
    obtain ⟨b, hb, hnb⟩ := see hy ihv
    simp only [Cert.ctx, Cert.name] at hb
    exact put ihr (In.sub ⟨b, List.mem_filter.mpr ⟨hb, by rw [hnb.sort, hw]; rfl⟩, hnb⟩ (hs _ hfe))
  | newUnknown _ hin _ hm ihr ihg =>
    have h := (new_fn (hi ihr hin) (see ihr ihg)).1
    rcases hm with hm | hm | hm <;> simp [newOk, hm] at h
  | newOutside _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_out hng] at hg
    exact ⟨by simp [Value.sort], ihr, .undef, names_undef, .outside, names_outside, this _ hg⟩
  | newTyped _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    have hg' := hng.name (by simp)
    simp only [Cert.name] at hg'
    subst hg'
    exact ⟨by simp [Value.sort], ihr, .undef, names_undef, .outside, names_outside, this _ hg⟩
  | newShared _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_library hng] at hg
    cases this _ hg
  | callRuns _ ihc => exact (called ihc).1
  | callSelf _ hfe ihc => obtain ⟨_, hf, _, hs, _⟩ := called_fn ihc hfe; exact put hf hs
  | callArg _ hfe hm _ ihc iha =>
    obtain ⟨hfa, hf, ha, _⟩ := called_fn ihc hfe
    exact put hf ((see hfa iha).sub (argsOk_fixed ha hm))
  | callMissing _ hfe hm ihc =>
    obtain ⟨_, hf, ha, _⟩ := called_fn ihc hfe
    exact put hf ⟨_, argsOk_missing ha hm, names_undef⟩
  | callMore _ hfe hi hm _ _ ihc ihu ihw =>
    obtain ⟨hfa, hf, ha, _⟩ := called_fn ihc hfe
    obtain ⟨b, hb, hnb⟩ := see hfa ihu
    have hw := ihw.2
    rw [← hnb.name (keeps_ne_prim ihw.1)] at hw
    exact put hf (hw.sub ((argsOk_more ha hm hb).2 _ _ hi))
  | callRest _ hfe hr hi _ _ ihc ihx iht =>
    obtain ⟨hfa, hf, ha, _⟩ := called_fn ihc hfe
    obtain ⟨b, hb, hnb⟩ := see hf iht
    obtain ⟨hs, h, _⟩ := argsOk_rest ha hr hb
    rw [hnb.sort] at hs
    refine ⟨Or.inr (Or.inl ⟨hs, names_kept (names_index _)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hs)]
    exact (see hfa ihx).sub (h _ _ hi)
  | callRestMore _ hfe hr hm _ _ hij _ ihc ihu ihw iht =>
    obtain ⟨hfa, hf, ha, _⟩ := called_fn ihc hfe
    obtain ⟨b, hb, hnb⟩ := see hf iht
    obtain ⟨u, hu, hnu⟩ := see hfa ihu
    obtain ⟨hs, _, h⟩ := argsOk_rest ha hr hb
    rw [hnb.sort] at hs
    have hw := ihw.2
    rw [← hnu.name (keeps_ne_prim ihw.1)] at hw
    refine ⟨Or.inr (Or.inl ⟨hs, names_kept (names_index _)⟩), ?_⟩
    rw [← hnb.name (arr_ne_prim hs)]
    exact moved_in (argsOk_more ha hm hu).1 (h _ _ hm hu) (by omega) (by omega) hw
  | callMoreUnknown _ hm _ hs ihc ihu =>
    obtain ⟨hfa, _, b, _, hok⟩ := ihc
    obtain ⟨_, _, _, _, _, ha, _⟩ := callOk_parts hok
    obtain ⟨u, hu, hnu⟩ := see hfa ihu
    have := (argsOk_more ha hm hu).1
    rw [hnu.sort] at this
    rw [this] at hs; cases hs
  | callRestUnknown _ hfe hr _ hs ihc iht =>
    obtain ⟨_, hf, ha, _⟩ := called_fn ihc hfe
    obtain ⟨b, hb, hnb⟩ := see hf iht
    have := (argsOk_rest ha hr hb).1
    rw [hnb.sort] at this
    rw [this] at hs; cases hs
  | callRet _ hfe _ ihc ihw =>
    obtain ⟨hfa, hf, _, _, hret⟩ := called_fn ihc hfe
    exact put hfa ((see hf ihw).sub hret)
  | throw _ hin _ ihr ihs => exact (see ihr ihs).sub (hi ihr hin)
  | «catch» _ hin _ ihr iht =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr (iht.sub this.1)
  | catchEngine _ hin hv ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr ((in_foreign hv).sub this.2)
  | norule _ hin ihr => cases hi ihr hin

/-- A program the kernel accepts never does anything the rules have no answer for. -/
theorem no_unknown {p : Program} {c : Cert} (hc : check p c = true) : ¬ May p unknown :=
  fun h => covered hc h

theorem everywhere_mem {c : Cert} {x : Ctx} {q : PlaceId} {b : AVal} (h : b ∈ c.stands x q) :
    ∃ S ∈ (everywhere c).getD q [], b ∈ S := by
  have all : ∀ (l : List ((Ctx × PlaceId) × List AVal)) (m : Std.HashMap PlaceId (List (List AVal))) (S : List AVal),
      (S ∈ m.getD q [] ∨ ((x, q), S) ∈ l) →
      S ∈ (l.foldl (fun all e => all.insert e.1.2 (e.2 :: all.getD e.1.2 [])) m).getD q [] := by
    intro l
    induction l with
    | nil => intro m S h; simpa using h
    | cons e l ih =>
      intro m S h
      apply ih
      rcases h with h | h
      · left
        rw [Std.HashMap.getD_insert]
        split
        · rename_i he; simp only [beq_iff_eq] at he; subst he; exact List.mem_cons_of_mem _ h
        · exact h
      · rcases List.mem_cons.mp h with h | h
        · left; subst h; simp
        · exact Or.inr h
  unfold Cert.stands at h
  rw [Std.HashMap.getD_eq_getD_getElem?] at h
  cases hS : c.place[(x, q)]? with
  | none => simp [hS] at h
  | some S =>
    simp only [hS, Option.getD_some] at h
    exact ⟨S, all _ _ _ (Or.inr (Std.HashMap.mem_toList_iff_getElem?_eq_some.mpr hS)), h⟩

theorem closedAllowed_sound {p : Program} {c : Cert} (hc : check p c = true) {pairs : List (AVal × TypeId)}
    (hcl : closedAllowed p c (everywhere c) pairs = true) :
    ∀ d a tid v, (a, tid) ∈ pairs → Names c a v → p.HasTyN d tid v := by
  have hty0 : typesOk p c = true := by
    simp only [check, checkWith, Bool.and_eq_true] at hc
    exact hc.1.1.2
  have proto : ∀ {o w : Value} {rs : List ClassId}, (∀ d ∈ c.linksOf (c.name o), isProtoOf rs d = true) →
      May p (relinked o w) → ∃ r ∈ rs, ∃ j, w = .proto r j := by
    intro o w rs h hr
    obtain ⟨_, d, hd, hnd⟩ := covered hc hr
    have hd := h d hd
    cases d <;> simp only [isProtoOf, Bool.false_eq_true, List.contains_iff_mem] at hd
    have hs := hnd.sort
    cases w <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
    cases hs
    exact ⟨_, hd, _, rfl⟩
  have step : ∀ a tid, (a, tid) ∈ pairs →
      allowedStep p c (everywhere c) (fun b t => (Std.HashSet.ofList pairs).contains (b, t)) tid a = true := by
    intro a tid hm
    simp only [closedAllowed, List.all_eq_true] at hcl
    exact hcl (a, tid) hm
  have mem_set : ∀ {b t}, (Std.HashSet.ofList pairs).contains (b, t) = true → (b, t) ∈ pairs := by
    intro b t h
    simpa [Std.HashSet.mem_ofList] using Std.HashSet.contains_iff_mem.mp h
  intro d
  induction d with
  | zero => intro _ _ _ _ _; trivial
  | succ d ih =>
    intro a tid v hmem hnv
    have hs := step a tid hmem
    unfold Program.HasTyN
    unfold allowedStep at hs
    cases hty : p.tyOf tid with
    | any => simp
    | never => simp [hty] at hs
    | undef =>
      simp only [hty, beq_iff_eq] at hs ⊢; subst hs
      have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs; rfl
    | null =>
      simp only [hty, beq_iff_eq] at hs ⊢; subst hs
      have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs; rfl
    | object =>
      simp only [hty] at hs ⊢; rw [← hnv.sort]; simpa using hs
    | made m =>
      simp only [hty, Bool.or_eq_true] at hs ⊢
      rcases hs with hs | hs
      · refine Or.inl ?_
        rw [← hnv.sort]
        unfold Program.MadeSo
        split
        · simp [isMade] at hs
        · exact hs
      · cases a <;> simp only [Bool.false_eq_true] at hs
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        cases hvs
        exact Or.inr ⟨_, _, rfl, isBelow_below hty0 hs⟩
    | ctor cs =>
      simp only [hty, Bool.or_eq_true] at hs ⊢
      rcases hs with hs | hs
      · exact Or.inl (by rw [← hnv.sort]; exact hs)
      · cases a <;> simp only [Bool.false_eq_true] at hs
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        cases hvs
        exact Or.inr ⟨_, _, rfl, isBelow_below hty0 hs⟩
    | prim k =>
      simp only [hty] at hs ⊢
      cases a <;> simp only [beq_iff_eq, Bool.false_eq_true] at hs
      · subst hs
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        exact ⟨_, rfl, VSort.prim.inj hvs.symm⟩
      · subst hs
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        exact ⟨_, rfl, VSort.prim.inj hvs.symm⟩
      · subst hs
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        exact ⟨_, rfl, VSort.prim.inj hvs.symm⟩
    | lit q =>
      simp only [hty] at hs ⊢
      cases a <;> simp only [Bool.and_eq_true, beq_iff_eq, bne_iff_ne, Bool.false_eq_true] at hs
      obtain ⟨rfl, hns⟩ := hs
      rcases hnv.1 with ⟨hnm, _⟩ | ⟨q', hq', hne⟩ | ⟨_, _, _, hnm, _⟩
      · cases v <;> simp [Cert.name] at hnm
      · cases hne; exact ⟨hq', hns⟩
      · cases hnm
    | like ts =>
      simp only [hty] at hs ⊢
      cases a <;> simp only [Bool.and_eq_true, beq_iff_eq, List.all_eq_true, List.any_eq_true, Bool.false_eq_true] at hs
      · rcases hnv.1 with ⟨hnm, _⟩ | ⟨q', hq', hne⟩ | ⟨_, _, _, hnm, _⟩
        · cases v <;> simp [Cert.name] at hnm
        · cases hne; exact ⟨_, hq', hs.1, fun t ht => answer_says (hs.2 t ht)⟩
        · cases hnm
      · rcases hnv.1 with ⟨hnm, _⟩ | ⟨_, _, hne⟩ | ⟨q', us, hq', hnm, hm, hu⟩
        · cases v <;> simp [Cert.name] at hnm
        · cases hne
        · cases hnm
          refine ⟨_, hq', made_kind hm, fun t ht => ?_⟩
          obtain ⟨u, hu', hi⟩ := hs t ht
          exact implies_says hi (hu u hu')
    | cls cs _ =>
      simp only [hty] at hs ⊢
      cases a <;> simp only [Bool.false_eq_true] at hs
      · rename_i r s
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        have hn := hnv.name (by simp)
        simp only [Cert.name, AVal.inst.injEq] at hn
        obtain ⟨rfl, rfl⟩ := hn
        simp only [List.any_eq_true, Bool.and_eq_true, List.all_eq_true] at hs
        obtain ⟨q, hq, ⟨hsub, h0⟩, hp⟩ := hs
        refine Or.inl ⟨_, _, _, _, _, rfl, q, hq, by simpa [Program.isSub] using hsub,
          fun w => proto (by simpa only [Cert.name] using h0), fun r' hr' i w hw => ?_⟩
        obtain ⟨q', hq', hj⟩ := proto (o := .proto r' i) (by simpa only [Cert.name] using hp r' hr') hw
        exact ⟨q', by simpa using hq', hj⟩
      · rename_i tid'
        have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        cases hvs
        exact Or.inr ⟨_, _, rfl, isBelow_below hty0 hs⟩
    | arr elem =>
      simp only [hty, Bool.and_eq_true] at hs ⊢
      have hsh := hs.1
      have hshape : (∃ len sh a n j, v = .arr len sh a n j) ∨ (∃ tid' i, v = .typed tid' i ∧ p.Below tid' tid) := by
        cases a <;> simp only [Bool.false_eq_true] at hsh
        · have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
          exact Or.inl ⟨_, _, _, _, _, rfl⟩
        · have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
          cases hvs; exact Or.inr ⟨_, _, rfl, isBelow_below hty0 hsh⟩
      refine ⟨hshape, fun k w hk hf => ?_⟩
      have hcov := covered hc hf
      have hf' := hcov.2
      rw [← hnv.name (keeps_ne_prim hcov.1)] at hf'
      obtain ⟨S, hS, b, hb, hnb⟩ := index_in hs.2 (isIndex_names hk) hf'
      exact ih b elem w (mem_set (List.all_eq_true.mp hS b hb)) hnb
    | tuple elems rest =>
      simp only [hty, Bool.and_eq_true, List.all_eq_true] at hs ⊢
      obtain ⟨⟨⟨hsh, hany⟩, hfields⟩, hgone⟩ := hs
      have hshape : (∃ len sh a n j, v = .arr len sh a n j) ∨ (∃ tid' i, v = .typed tid' i ∧ p.Below tid' tid) := by
        cases a <;> simp only [Bool.false_eq_true] at hsh
        · have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
          exact Or.inl ⟨_, _, _, _, _, rfl⟩
        · have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
          cases hvs; exact Or.inr ⟨_, _, rfl, isBelow_below hty0 hsh⟩
      have field_mem : ∀ {k w}, namesElement k = true → May p (Fact.field v k w) →
          ∃ b, Names c b w ∧ ((∃ S, (k, S) ∈ c.fieldsOf a ∧ b ∈ S) ∨
            b ∈ c.elemsOf a ++ (if a.sort.isArr then [] else c.numberedOf a) ++ c.othersOf a) := by
        intro k w hk hf
        have hcov := covered hc hf
        have hf' := hcov.2
        rw [← hnv.name (keeps_ne_prim hcov.1)] at hf'
        obtain ⟨b, hb, hnb⟩ := hf'
        refine ⟨b, hnb, ?_⟩
        unfold Cert.fieldOf at hb
        rw [cat_eq] at hb
        rcases List.mem_append.mp hb with hb | hb
        case inr => exact Or.inr (List.mem_append_right _ (others_entry hb).2.2)
        rw [cat_eq] at hb
        rcases List.mem_append.mp hb with hb | hb
        · exact Or.inl (lookup_entry hb)
        · split at hb
          · cases hb
          · split at hb
            · rename_i ha; rw [names_keeps hk] at ha; cases ha.2
            · unfold Cert.looseOf at hb
              split at hb
              · exact Or.inr (List.mem_append_left _ (List.mem_append_left _ hb))
              · rename_i hne
                rw [cat_eq] at hb
                have hbeq : a.sort.isArr = false := by simpa using hne
                exact Or.inr (List.mem_append_left _ (by simpa [hbeq] using hb))
      refine ⟨hshape, fun i t w hi hf => ?_, fun k w hk hno hf => ?_, fun harr i t hi hr => ?_⟩
      · obtain ⟨b, hnb, hmem⟩ := field_mem (names_index i) hf
        rcases hmem with ⟨S, hS, hb⟩ | hb
        · have h := hfields (toString i, S) hS
          have hzi : (t, i) ∈ elems.zipIdx := List.mem_zipIdx_iff_getElem?.mpr (by simpa using hi)
          have ht := h.1 (t, i) hzi
          simp only [bne_self_eq_false, Bool.false_or, List.all_eq_true] at ht
          exact ih b t w (mem_set (ht b hb)) hnb
        · have h := hany b hb
          exact ih b t w (mem_set (h.1 t (List.mem_of_getElem? hi))) hnb
      · obtain ⟨b, hnb, hmem⟩ := field_mem (isIndex_names hk) hf
        rcases hmem with ⟨S, hS, hb⟩ | hb
        · have h := hfields (k, S) hS
          simp only [hk, Bool.not_true, Bool.false_or] at h
          have hnone : elems.zipIdx.any (fun e => k == toString e.2) = false := by
            rw [Bool.eq_false_iff]; intro ha
            obtain ⟨⟨t, i⟩, hzi, heq⟩ := List.any_eq_true.mp ha
            have hi := List.mem_zipIdx_iff_getElem?.mp hzi
            exact hno i (Array.getElem?_eq_some_iff.mp (by simpa using hi) |>.1) (beq_iff_eq.mp heq)
          have h2 := h.2
          rw [hnone, Bool.false_or] at h2
          cases hrest : rest with
          | none =>
            rw [hrest] at h2
            rw [List.isEmpty_iff.mp h2] at hb
            cases hb
          | some r =>
            rw [hrest, List.all_eq_true] at h2
            exact ih b r w (mem_set (h2 b hb)) hnb
        · have h := hany b hb
          cases hrest : rest with
          | none => rw [hrest] at h; cases h.2
          | some r => rw [hrest] at h; exact ih b r w (mem_set h.2) hnb
      · have h := hgone (t, i) (List.mem_zipIdx_iff_getElem?.mpr (by simpa using hi))
        have hl : lacks p c a i = true := by
          unfold lacks
          rw [hnv.sort, harr, Bool.true_and]
          cases hra : readAll p c a (toString i) with
          | none => rfl
          | some S =>
            obtain ⟨b, hb, hnb⟩ := covered hc hr a hnv S hra
            have hbs := hnb.sort; cases b <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hbs
            exact List.contains_iff_mem.mpr hb
        simp only [hl, Bool.not_true, Bool.false_or] at h
        exact ih .undef t .undef (mem_set h) names_undef
    | obj props idx =>
      simp only [hty, Bool.and_eq_true, List.all_eq_true, bne_iff_ne] at hs ⊢
      obtain ⟨⟨⟨⟨hnu, hnn⟩, hsub⟩, hprops⟩, hidx⟩ := hs
      refine ⟨fun hu => ?_, fun hn => ?_, fun tid' i hv => ?_, fun k opt pt hp => ⟨fun w hr => ?_, fun g e hg fn a' w hfn hst => ?_⟩, ?_⟩
      · subst hu
        have hvs := hnv.sort; cases a <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        exact hnu rfl
      · subst hn
        have hvs := hnv.sort; cases a <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        exact hnn rfl
      · subst hv
        have hvs := hnv.sort; cases a <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        cases hvs; exact isBelow_below hty0 hsub
      · have h := hprops (k, opt, pt) hp
        cases hra : readAll p c a k with
        | none => simp [hra] at h
        | some S =>
          simp only [hra, Bool.and_eq_true, List.all_eq_true, Bool.or_eq_true, beq_iff_eq] at h
          obtain ⟨b, hb, hnb⟩ := covered hc hr a hnv S hra
          rcases h.1 b hb with ⟨hopt, hbu⟩ | hok
          · subst hbu
            have hws := hnb.sort; cases w <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hws
            exact Or.inl ⟨hopt, rfl⟩
          · exact Or.inr (ih b pt w (mem_set hok) hnb)
      · have h := hprops (k, opt, pt) hp
        cases hra : readAll p c a k with
        | none => simp [hra] at h
        | some S =>
          simp only [hra, Bool.and_eq_true, List.all_eq_true] at h
          have hcov := covered hc hg
          have hgm := hcov.2.2
          rw [← hnv.name (keeps_ne_prim (k := k) (Or.inl hcov.1))] at hgm
          have hget := h.2 _ hgm
          simp only [hfn, Bool.and_eq_true, List.all_eq_true] at hget
          obtain ⟨_, b, hb, hnb⟩ := covered hc hst
          obtain ⟨T, hT, hb⟩ := everywhere_mem hb
          have hw := hget.2 T hT b hb
          simp only [Bool.or_eq_true, Bool.and_eq_true, beq_iff_eq] at hw
          rcases hw with ⟨hopt, hbu⟩ | hok
          · subst hbu
            have hws := hnb.sort; cases w <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hws
            exact Or.inl ⟨hopt, rfl⟩
          · exact Or.inr (ih b pt w (mem_set hok) hnb)
      · cases idx with
        | none => trivial
        | some it =>
          simp only [Bool.and_eq_true, Bool.or_eq_true, decide_eq_true_eq, Bool.not_eq_true'] at hidx
          obtain ⟨⟨hthing, htold⟩, hidx⟩ := hidx
          rw [hnv.sort] at hthing htold
          refine ⟨hthing, htold, fun k w hf => ?_⟩
          have hcov := covered hc hf
          have hf' := hcov.2
          rw [← hnv.name (keeps_ne_prim hcov.1)] at hf'
          obtain ⟨S, hS, b, hb, hnb⟩ := every_in hidx hf'
          exact ih b it w (mem_set (List.all_eq_true.mp hS b hb)) hnb
    | fn _ _ _ _ =>
      simp only [hty] at hs ⊢
      cases a <;> simp only [Bool.false_eq_true] at hs
      · have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        exact Or.inl ⟨_, _, rfl⟩
      · have hvs := hnv.sort; cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hvs
        cases hvs; exact Or.inr ⟨_, _, rfl, isBelow_below hty0 hs⟩
    | union ts =>
      simp only [hty, List.any_eq_true] at hs ⊢
      obtain ⟨t, ht, hok⟩ := hs
      exact ⟨t, ht, ih a t v (mem_set hok) hnv⟩
    | inter ts =>
      simp only [hty, List.all_eq_true] at hs ⊢
      exact fun t ht => ih a t v (mem_set (hs t ht)) hnv

/-- What "proved" means: every value that may stand at the place, in any call of its function, satisfies declared type `tid`. -/
theorem proved_sound {p : Program} {c : Cert} (hc : check p c = true) {goals : List (PlaceId × TypeId)} {j : Nat} {q : PlaceId}
    {tid : TypeId} (hj : goals[j]? = some (q, tid)) (hg : (proved p c goals)[j]? = some true) :
    ∀ a v, May p (stands a q v) → p.HasTy tid v := by
  intro a v hv d
  obtain ⟨_, b, hb, hnb⟩ := covered hc hv
  obtain ⟨S, hS, hb⟩ := everywhere_mem hb
  simp only [proved, provedIn, List.getElem?_map, hj, Option.map_some, Option.some.injEq, Bool.and_eq_true, List.all_eq_true] at hg
  exact closedAllowed_sound hc hg.1 d b tid v
    (by simpa [Std.HashSet.mem_ofList] using Std.HashSet.contains_iff_mem.mp (hg.2 S hS b hb)) hnb

omit [Numbers] in
/-- What all hands have found right is right. -/
theorem ctxOkBy_iff {n : Nat} (hn : 0 < n) (p : Program) (c : Cert) (x : Ctx) :
    (∀ i, i < n → ctxOkBy n i p c x = true) ↔ ctxOk p c x = true := by
  unfold ctxOkBy ctxOk
  split
  · exact ⟨fun _ => rfl, fun _ _ _ => rfl⟩
  · split
    · simp only [codeOk, List.all_eq_true, List.mem_range, Bool.or_eq_true, bne_iff_ne]
      constructor
      · intro h k hk
        exact (h ((x + k) % n) (Nat.mod_lt _ hn) k hk).resolve_left fun h => h rfl
      · intro h _ _ k hk
        exact Or.inr (h k hk)
    · exact ⟨fun _ => rfl, fun _ _ _ => rfl⟩

omit [Numbers] in
/-- Several that go through the instructions side by side say what one says. -/
theorem checkBy_eq {n : Nat} (hn : 0 < n) (p : Program) (c : Cert) : checkBy n p c = check p c := by
  have h : (((List.range n).map fun i => Task.spawn (prio := .dedicated) fun _ =>
      (List.range c.ctxs.size).all (ctxOkBy n i p c)).all Task.get) = (List.range c.ctxs.size).all fun x => ctxOk p c x := by
    rw [Bool.eq_iff_iff]
    simp only [List.all_map, List.all_eq_true, List.mem_range, Function.comp, Task.spawn]
    constructor
    · intro h x hx
      exact (ctxOkBy_iff hn p c x).mp fun i hi => h i hi x hx
    · intro h i hi x hx
      exact (ctxOkBy_iff hn p c x).mpr (h x hx) i hi
  simp only [checkBy, check, h]

omit [Numbers] in
/-- If `p.homeOf q` is among the enclosing functions of context `x`, then `c.at p q x` genuinely lands on an activation of
`p.homeOf q` (never silently falling back to context 0 for a foreign place). -/
theorem ctx_at_home {p : Program} {c : Cert} {x : Ctx} {q : PlaceId}
    (hm : p.homeOf q ∈ ctxOwners c x) :
    (c.ctxs[c.at p q x]?.map (·.1)) = some (p.homeOf q) := by
  fun_induction Cert.at p c q x with
  | case1 =>
    unfold ctxOwners at hm
    simp only [ite_true] at hm
    cases h0 : c.ctxs[0]? with
    | none => simp [h0] at hm
    | some m =>
      simp only [h0, List.mem_singleton] at hm
      simp [hm]
  | case2 x hx e hcx =>
    simp [hcx]
  | case3 x hx f e hcx hne hlt ih =>
    unfold ctxOwners at hm
    simp only [hx, ite_false, hcx, hlt, dite_true, List.mem_cons] at hm
    rcases hm with rfl | hm'
    · exact absurd rfl hne
    · exact ih hm'
  | case4 x hx f e hcx hne hge =>
    unfold ctxOwners at hm
    simp only [hx, ite_false, hcx, hge, dite_false, List.mem_cons, List.not_mem_nil, or_false] at hm
    exact absurd hm hne
  | case5 x hx hcx =>
    unfold ctxOwners at hm
    simp only [hx, ite_false, hcx, List.not_mem_nil] at hm

end Touchstone
