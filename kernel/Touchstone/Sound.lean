import Touchstone.Kernel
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

mutual

/-- The context that stands for the activation. -/
def Cert.ctx (c : Cert) : Act → Ctx
  | .main => 0
  | .call a n f env self => c.enterAt (c.ctx a) n f (c.ctx env) (c.name self)

/-- What the certificate calls the value (a primitive by its kind alone). -/
def Cert.name (c : Cert) : Value → AVal
  | .undef => .undef
  | .prim q => .prim q.kind
  | .fn f env => .fn f (c.ctx env)
  | .cls k _ => .cls k
  | .inst k _ a n _ => .inst k (c.siteAt (c.ctx a) n)
  | .obj a n _ => .obj (c.siteAt (c.ctx a) n)
  | .arr a n _ => .arr (c.siteAt (c.ctx a) n)
  | .outside _ => .outside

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

/-- The certificate's name `a` is a name of the value. -/
def Names (c : Cert) (a : AVal) (v : Value) : Prop := (a = c.name v ∨ ∃ q, v = .prim q ∧ a = .const q) ∧ Real c v

/-- Some name in `S` names the value. -/
def In (c : Cert) (S : List AVal) (v : Value) : Prop := ∃ a ∈ S, Names c a v

section
variable {c : Cert}

theorem Names.sort {a : AVal} {v : Value} (h : Names c a v) : a.sort = v.sort := by
  obtain ⟨h | ⟨q, hv, ha⟩, _⟩ := h
  · subst h; cases v <;> simp [Cert.name, AVal.sort, Value.sort]
  · subst hv; subst ha; rfl

/-- What is no primitive has one name. -/
theorem Names.name {a : AVal} {v : Value} (h : Names c a v) (hv : ∀ q, v ≠ .prim q) : a = c.name v := by
  obtain ⟨h | ⟨q, hq, _⟩, _⟩ := h
  · exact h
  · exact absurd hq (hv q)

theorem Names.whole {a : AVal} {v : Value} (h : Names c a v) : a.whole = c.name v := by
  obtain ⟨h | ⟨q, hv, ha⟩, _⟩ := h
  · subst h; cases v <;> simp [Cert.name, AVal.whole]
  · subst hv; subst ha; simp [Cert.name, AVal.whole]

theorem name_names {v : Value} (h : Real c v) : Names c (c.name v) v := ⟨Or.inl rfl, h⟩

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

theorem names_prim {v : Value} {k : PKind} (h : v.sort = .prim k) : Names c (.prim k) v := by
  cases v <;> simp only [Value.sort, VSort.prim.injEq, reduceCtorEq] at h
  subst h
  exact ⟨Or.inl (by simp [Cert.name]), trivial⟩

theorem names_kind {q : Prim} {k : PKind} (h : q.kind = k) : Names c (.prim k) (.prim q) :=
  names_prim (by simp [Value.sort, h])

/-- What is in the first list has a name in the second: its own, or that of every primitive of its kind. -/
theorem In.sub {S T : List AVal} {v : Value} (h : In c S v) (hs : sub S T = true) : In c T v := by
  obtain ⟨a, ha, hn⟩ := h
  simp only [Touchstone.sub, Bool.or_eq_true, List.all_eq_true, List.contains_iff_mem] at hs
  rcases hs with hs | hs
  · exact ⟨a, along_mem hs a ha, hn⟩
  · by_cases hk : ofKind (kindsIn T) a = true
    · cases a <;> simp only [ofKind, Bool.false_eq_true, List.contains_iff_mem] at hk
      rename_i q
      refine ⟨.prim q.kind, ?_, names_prim ?_⟩
      · simpa [kindsIn] using (List.mem_filter.mp hk).2
      · rw [← hn.sort]; rfl
    · have hm : a ∈ S.filter (!ofKind (kindsIn T) ·) := List.mem_filter.mpr ⟨ha, by simpa using hk⟩
      exact ⟨a, hs.elim (along_mem · a hm) (· a hm), hn⟩
theorem names_undef : Names c .undef .undef := ⟨Or.inl (by simp [Cert.name]), trivial⟩
theorem names_outside {i : Nat} : Names c .outside (.outside i) := ⟨Or.inl (by simp [Cert.name]), trivial⟩
theorem names_cls {k : ClassId} {i : Nat} : Names c (.cls k) (.cls k i) := ⟨Or.inl (by simp [Cert.name]), trivial⟩

theorem in_flat {v : Value} (h : v.flat = true) : In c flatVals v := by
  cases v with
  | undef => exact ⟨.undef, by simp [flatVals], names_undef⟩
  | prim q =>
    refine ⟨.prim q.kind, ?_, names_prim rfl⟩
    cases q.kind <;> simp [flatVals]
  | _ => simp [Value.flat] at h

theorem in_plain {v : Value} (h : v.plain = true) : In c plainVals v := by
  cases v with
  | undef => exact ⟨.undef, by simp [plainVals, flatVals], names_undef⟩
  | prim q =>
    refine ⟨.prim q.kind, ?_, names_prim rfl⟩
    cases q.kind <;> simp [plainVals, flatVals]
  | outside i => exact ⟨.outside, by simp [plainVals], names_outside⟩
  | _ => simp [Value.plain, Value.sort, VSort.plain] at h

theorem plain_of_all {S : List AVal} {v : Value} (hs : allPlain S = true) (h : In c S v) : v.plain = true := by
  obtain ⟨a, ha, hn⟩ := h
  simp only [allPlain, List.all_eq_true] at hs
  have := hs a ha
  rw [hn.sort] at this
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

theorem mayEq_names {a b : AVal} {v w : Value} {t : Bool} (ha : Names c a v) (hb : Names c b w)
    (h : v.mayEq w t = true) : a.mayEq b t = true := by
  obtain ⟨ha, _⟩ := ha
  obtain ⟨hb, _⟩ := hb
  rcases ha with ha | ⟨q, hv, ha⟩ <;> rcases hb with hb | ⟨r, hw, hb⟩ <;> subst_vars
  · cases v <;> cases w <;> first
      | (simp_all [Cert.name, AVal.mayEq, Value.mayEq]; done)
      | simpa [Cert.name, AVal.mayEq] using mayEq_prims h
  · cases v with
    | prim x =>
      have := mayEq_prims h
      simp only [Cert.name, AVal.mayEq]
      by_cases hk : r.kind = x.kind
      · simp [hk]
      · rw [ite_eq_right fun e => hk e.symm] at this
        simpa [hk] using this
    | _ => simpa [Cert.name, AVal.mayEq, Value.mayEq] using h
  · cases w with
    | prim y => simpa [Cert.name, AVal.mayEq] using mayEq_prims h
    | _ => simp only [Cert.name]; exact h
  · simpa [AVal.mayEq, Value.mayEq] using h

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

/-- Something that keeps properties under this name: an object under any, an array under those of its elements. -/
def Keeps (s : VSort) (k : Key) : Prop := s.bag = true ∨ s = .arr ∧ namesElement k = true

/-- What the certificate says of a fact. -/
def Covered (p : Program) (c : Cert) : Fact → Prop
  | runs a => Fits c a
  | stands a q v => c.ctx a < c.ctxs.size ∧ In c (c.stands (c.ctx a) q) v
  | field o k v => Keeps o.sort k ∧ In c (c.fieldOf (c.name o) k) v
  | Fact.read o k v => ∀ a, Names c a o → ∀ S, readSet p c a k = some S → In c S v
  | thrown v => In c c.thrown v
  | coerced v => v.plain = true ∨ In c c.coerced v
  | evaluated q a => Fits c a ∧ c.ctx a ∈ c.evalsOf q
  | invoke a n o k args d => Fits c a ∧ ∃ b, Names c b o ∧ invokeOk p c (c.ctx a) n b k args d = true
  | Fact.call a n f e v args d => Fits c a ∧ Fits c e ∧ ∃ b, Names c b v ∧
      callOk p c (c.ctx a) n f (c.ctx e) b args d = true
  | unknown => False

theorem contains_in {S : List AVal} {a : AVal} {v : Value} (h : S.contains a = true) (hn : Names c a v) : In c S v :=
  ⟨a, List.contains_iff_mem.mp h, hn⟩

/-- A function's value that the certificate's name is a name of. -/
theorem names_fn {b : AVal} {g : FnId} {e : Act} (h : Names c b (.fn g e)) : b = .fn g (c.ctx e) ∧ Fits c e := by
  refine ⟨?_, h.2⟩
  rw [h.name (by simp)]
  simp [Cert.name]

theorem names_out {b : AVal} {i : Nat} (h : Names c b (.outside i)) : b = .outside := by
  rw [h.name (by simp)]
  simp [Cert.name]

theorem names_class {b : AVal} {q : ClassId} {i : Nat} (h : Names c b (.cls q i)) : b = .cls q := by
  rw [h.name (by simp)]
  simp [Cert.name]

/-- The function's value among what a class's method gives under the name. -/
theorem method_mem {q r : ClassId} {s : Nat} {k : Key} {g : FnId} {x : Ctx} (h : p.method q k = some (r, g))
    (hx : x ∈ c.evalsOf r) : AVal.fn g x ∈ methodVals p c (.inst q s) k := by
  simp only [methodVals, h, List.mem_map]
  exact ⟨x, hx, rfl⟩

/-- An accepted call of `f`, taken apart. -/
theorem callOk_parts {x : Ctx} {n : Option Nat} {f : FnId} {e : Ctx} {a : AVal} {args : List PlaceId}
    {d : Option PlaceId} (hc : callOk p c x n f e a args d = true) :
    ∃ fn, p.fns[f]? = some fn ∧ c.ctxs[c.enterAt x n f e a.whole]? = some (f, e) ∧ e < c.enterAt x n f e a.whole ∧
      sub [a] (c.seen p (c.enterAt x n f e a.whole) fn.self) = true ∧
      (∀ q s, (q, some s) ∈ bind fn.params args →
        sub (c.seen p x s) (c.seen p (c.enterAt x n f e a.whole) q) = true) ∧
      (∀ q, (q, none) ∈ bind fn.params args → AVal.undef ∈ c.seen p (c.enterAt x n f e a.whole) q) ∧
      gives p c x (c.seen p (c.enterAt x n f e a.whole) fn.ret) d = true := by
  unfold callOk at hc
  split at hc
  · simp at hc
  · rename_i fn hfn
    simp only [Bool.and_eq_true, List.all_eq_true, decide_eq_true_eq] at hc
    obtain ⟨⟨⟨⟨h1, h2⟩, h3⟩, h4⟩, h5⟩ := hc
    refine ⟨fn, hfn, h1, h2, h3, ?_, ?_, h5⟩
    · intro q s hm
      exact h4 (q, some s) hm
    · intro q hm
      simpa using h4 (q, none) hm

/-- An accepted call of a method, taken apart. -/
theorem invokeOk_parts {x : Ctx} {n : Option Nat} {a : AVal} {k : Key} {args : List PlaceId} {d : Option PlaceId}
    (hi : invokeOk p c x n a k args d = true) :
    (∀ g e, AVal.fn g e ∈ c.fieldOf a k → callOk p c x n g e a args d = true) ∧
    (AVal.outside ∉ c.fieldOf a k) ∧
    (∀ g e, AVal.fn g e ∈ methodVals p c a k → callOk p c x n g e a args d = true) ∧
    (invokeOf p a.sort k = .prim ∨ invokeOf p a.sort k = .plain → ∀ s ∈ args, allPlain (c.seen p x s) = true) ∧
    (invokeOf p a.sort k = .prim → gives p c x flatVals d = true) ∧
    (invokeOf p a.sort k = .self → gives p c x [a] d = true) ∧
    (invokeOf p a.sort k = .plain → gives p c x plainVals d = true) ∧
    invokeOf p a.sort k ≠ .unknown := by
  unfold invokeOk at hi
  simp only [Bool.and_eq_true, List.all_eq_true] at hi
  obtain ⟨⟨h1, h2⟩, h3⟩ := hi
  refine ⟨fun g e hg => h1 _ hg, fun ho => by simpa using h1 _ ho, fun g e hg => h2 _ hg, ?_, ?_, ?_, ?_, ?_⟩
  · intro h s hs
    rcases h with h | h <;> rw [h] at h3 <;> simp only [Bool.and_eq_true, List.all_eq_true] at h3 <;> exact h3.1 s hs
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact h3.2
  · intro h; rw [h] at h3; exact h3
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact h3.2
  · intro h; rw [h] at h3; simp at h3

theorem ctorOk_call {x : Ctx} {n : Nat} {q r : ClassId} {a : AVal} {args : List PlaceId} {h : FnId} {e : Ctx}
    (hok : ctorOk p c x n q a args = true) (hh : p.ctor q = some (r, h)) (he : e ∈ c.evalsOf r) :
    callOk p c x (some n) h e a args none = true := by
  simp only [ctorOk, hh, List.all_eq_true] at hok
  exact hok e he

theorem keeps_ne_prim {v : Value} {k : Key} (h : Keeps v.sort k) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Keeps, Value.sort, VSort.bag] at h

theorem arr_ne_prim {v : Value} (h : v.sort = .arr) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Value.sort] at h

theorem isIndex_names {k : Key} (h : isIndex k = true) : namesElement k = true := by
  simp only [isIndex, Bool.and_eq_true] at h
  exact h.1.1

/-- What may stand at any index of an array may stand at this one. -/
theorem in_elems {a : AVal} {k : Key} {v : Value} (ha : a.sort = .arr) (hk : namesElement k = true)
    (h : In c (c.elemsOf a) v) : In c (c.fieldOf a k) v := by
  obtain ⟨b, hb, hn⟩ := h
  cases a <;> simp only [AVal.sort, reduceCtorEq] at ha
  exact ⟨b, by simp only [Cert.fieldOf, hk, ite_true]; exact List.mem_append_right _ hb, hn⟩

/-- What holds of all that an array has holds of what stands at one index. -/
theorem every_in {a : AVal} {k : Key} {v : Value} {f : List AVal → Bool} (hf : everyElem c a f = true)
    (h : In c (c.fieldOf a k) v) : ∃ S, f S = true ∧ In c S v := by
  simp only [everyElem, Bool.and_eq_true, List.all_eq_true] at hf
  obtain ⟨b, hb, hn⟩ := h
  have own : b ∈ ((c.fieldsOf a).lookup k).getD [] → ∃ S, f S = true ∧ In c S v := by
    intro hb
    cases hl : (c.fieldsOf a).lookup k with
    | none => simp [hl] at hb
    | some S =>
      obtain ⟨l, r, hlr, _⟩ := List.lookup_eq_some_iff.mp hl
      exact ⟨S, hf.2 (k, S) (by simp [hlr]), b, by simpa [hl] using hb, hn⟩
  simp only [Cert.fieldOf] at hb
  split at hb
  · split at hb
    · rcases List.mem_append.mp hb with hb | hb
      · exact own hb
      · exact ⟨_, hf.1, b, hb, hn⟩
    · simp at hb
  · exact own hb

/-- A property kept on an object is one its certificate's entry names, and reading it is not a case without a rule
unless the read is refused. -/
theorem read_own {a : AVal} {o v : Value} {k : Key} (hn : Names c a o) (hb : Keeps o.sort k)
    (hv : In c (c.fieldOf (c.name o) k) v) {S : List AVal} (hS : readSet p c a k = some S) : In c S v := by
  rw [← hn.name (keeps_ne_prim hb)] at hv
  obtain ⟨b, hb', hbn⟩ := hv
  have hr : readOf p a.sort k = .own ∨ readOf p a.sort k = .library ∨ readOf p a.sort k = .made ∨
      readOf p a.sort k = .unknown := by
    rw [hn.sort]
    rcases hb with hb | ⟨hb, hk⟩
    · cases o <;> simp only [Value.sort, VSort.bag, readOf] at hb ⊢ <;> (first | contradiction | skip) <;>
        (repeat' split) <;> simp
    · rw [hb]
      simp only [readOf, hk, ite_true]
      split <;> simp
  unfold readSet at hS
  rcases hr with hr | hr | hr | hr <;> rw [hr] at hS <;> simp only [Option.some.injEq, reduceCtorEq] at hS <;>
    (subst hS; exact ⟨b, by simp [hb'], hbn⟩)

/-- An index that spells a key and is named by a constant is named by that key's text. -/
theorem const_spells {q : Prim} {x : Value} {k : Key} (hn : Names c (.const q) x) (h : x.spells k = true) :
    q.text = k := by
  obtain ⟨hn | ⟨r, hv, ha⟩, _⟩ := hn
  · cases x <;> simp [Cert.name] at hn
  · subst hv
    cases ha
    simpa [Value.spells] using h

theorem storeOf_keeps {s : VSort} {k : Key} (h : storeOf s k = .field) : Keeps s k := by
  cases s <;> simp only [storeOf, reduceCtorEq] at h
  · exact Or.inl rfl
  · exact Or.inl rfl
  · split at h
    · rename_i hk; exact Or.inr ⟨rfl, isIndex_names hk⟩
    · split at h <;> simp at h

theorem indexOf_elem {o i : VSort} (h : indexOf o i = .elem) : o = .arr := by
  unfold indexOf at h
  split at h <;> first | rfl | simp at h | (split at h <;> simp at h)

theorem iterOf_elems {o : VSort} (h : iterOf o = .elems) : o = .arr := by
  unfold iterOf at h
  split at h <;> first | rfl | simp at h

/-- A read the kernel accepted puts what it gives at its place. -/
theorem readOk_in {x : Ctx} {a : AVal} {o v : Value} {k : Key} {d : PlaceId} (hn : Names c a o)
    (hr : ∀ a, Names c a o → ∀ S, readSet p c a k = some S → In c S v) (h : readOk p c x a k d = true) :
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
  simp [readOk, readSet, hu] at h

theorem storeOk_field {x : Ctx} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf o.sort k = .field) (h : storeOk p c x a k s = true) :
    Covered p c (field o k v) := by
  have hb := storeOf_keeps hf
  refine ⟨hb, ?_⟩
  rw [← hn.name (keeps_ne_prim hb)]
  rw [← hn.sort] at hf
  simp only [storeOk, hf] at h
  exact hv.sub h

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
    (hn : Names c a v) : In c (c.seen p x d) v := by
  simp only [instrOk, Bool.and_eq_true] at h
  exact In.sub ⟨a, List.mem_filter.mpr ⟨ha, hm⟩, hn⟩ h.2

theorem rule_there {x : Ctx} {n : Nat} {d s : PlaceId} {t : Test} {b : Bool} {a : AVal}
    (h : instrOk p c x n (.assume d s t b) = true) (ha : a ∈ c.seen p x s) : hasRule p c a t = true := by
  simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at h
  exact h.1 a ha

theorem storeOk_length {x : Ctx} {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (hv : In c (c.seen p x s) v) (hf : storeOf o.sort k = .length) (h : storeOk p c x a k s = true) :
    Covered p c (coerced v) := by
  rw [← hn.sort] at hf
  simp only [storeOk, hf] at h
  exact coercible_in h hv

theorem storeOk_known {x : Ctx} {a : AVal} {o : Value} {k : Key} {s : PlaceId} (hn : Names c a o)
    (h : storeOk p c x a k s = true) : storeOf o.sort k ≠ .unknown := by
  intro hu
  rw [← hn.sort] at hu
  simp [storeOk, hu] at h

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

/-- Whatever may come to be is in a certificate the kernel accepts. -/
theorem covered {p : Program} {c : Cert} (hc : check p c = true) {φ : Fact} (h : May p φ) : Covered p c φ := by
  simp only [check, Bool.and_eq_true, List.all_eq_true, List.mem_range, decide_eq_true_eq] at hc
  obtain ⟨⟨hm, hco⟩, hctx⟩ := hc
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
  induction h with
  | main => trivial
  | prim _ hin hk ihr => exact put ihr (contains_in (hi ihr hin) (names_kind hk))
  | const _ hin ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.or_eq_true] at this
    rcases this with h | h
    · exact put ihr (contains_in h ⟨Or.inr ⟨_, rfl, rfl⟩, trivial⟩)
    · exact put ihr (contains_in h (names_prim rfl))
  | undef _ hin ihr => exact put ihr (contains_in (hi ihr hin) names_undef)
  | opNum _ hin hk ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr (contains_in this.1 (names_kind hk))
  | opBig _ hin hx _ hb hk ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨b, hbm, hnb⟩ := see ihr iha
    have h := (this.2 _ hx b hbm).1
    rw [hnb.sort, hb] at h
    exact put ihr (contains_in (a := .prim .other) (by simpa using h) (names_kind hk))
  | opStr _ hin hx _ hb hk ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨b, hbm, hnb⟩ := see ihr iha
    have h := (this.2 _ hx b hbm).2
    rw [hnb.sort, hb] at h
    exact put ihr (contains_in (a := .prim .str) (by simpa using h) (names_kind hk))
  | fn _ hin ihr => exact put ihr (contains_in (hi ihr hin) ⟨Or.inl (by simp [Cert.name]), ihr⟩)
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
      obtain ⟨hn | ⟨_, _, hn⟩, _⟩ := hn
      · cases v <;> simp only [Cert.name, AVal.cls.injEq, reduceCtorEq] at hn
        subst hn
        exact hne _ _ (by simpa using h) rfl
      · cases hn
    · simp at h
  | obj _ hin ihr => exact put ihr (contains_in (hi ihr hin) ⟨Or.inl (by simp [Cert.name]), trivial⟩)
  | arr _ hin ihr => exact put ihr (contains_in (hi ihr hin) ⟨Or.inl (by simp [Cert.name]), trivial⟩)
  | outside _ hin hv ihr => exact put ihr ((in_plain hv).sub (hi ihr hin))
  | lib _ hin hv ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr ((in_plain hv).sub this.2)
  | libEscape _ hin hx _ hw ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    rw [plain_of_all (this.1 _ hx) (see ihr iha)] at hw
    cases hw
  | copy _ hin _ ihr ihs => exact put ihr ((see ihr ihs).sub (hi ihr hin))
  | assumeInst _ hin _ _ hm ihr ihs ihq =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    exact List.any_eq_true.mpr ⟨e, he, by rw [hnb.sort, hne.sort, hm]⟩
  | assumeTag _ hin _ _ _ hm ihr ihs ihread ihq =>
    have h := hi ihr hin
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    obtain ⟨e, he, hne⟩ := see ihr ihq
    obtain ⟨S, hS⟩ := Option.isSome_iff_exists.mp (rule_there h hb)
    obtain ⟨w, hw, hnw⟩ := ihread b hnb S hS
    refine put ihr (pass_in h hb ?_ hnb)
    simp only [mayPass, hS, Option.getD_some]
    exact List.any_eq_true.mpr ⟨w, hw, List.any_eq_true.mpr ⟨e, he, mayEq_names hnw hne hm⟩⟩
  | assumeTagUnknown _ hin _ hu ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have h := rule_there (hi ihr hin) hb
    rw [← hnb.sort] at hu
    simp [hasRule, readSet, hu] at h
  | assumeHas _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, hnb.sort, hm]
  | assumeHasOwn _ hin _ _ ihr ihs ihf =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨d, hd, _⟩ := hf
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp [mayPass, List.ne_nil_of_mem hd]
  | assumeArr _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp only [mayPass, hnb.sort, hm]
  | assumeTypeof _ hin _ hm ihr ihs =>
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    refine put ihr (pass_in (hi ihr hin) hb ?_ hnb)
    simp only [mayPass, hnb.sort, hm]
  | readOwn _ ihf => exact fun a hn S hS => read_own hn ihf.1 ihf.2 hS
  | @readMethod k' _ _ _ _ _ _ _ _ hm _ ihe =>
    intro a hn S hS
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, readOf, hm, Option.isSome_some, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨_, List.mem_cons_of_mem _ (List.mem_append_left _ (method_mem hm ihe.2)), Or.inl (by simp [Cert.name]), ihe.1⟩
  | readAbsent hr =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, names_undef⟩
  | readLibrary hr =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.outside, List.mem_cons_self, names_outside⟩
  | readMade hr =>
    intro a hn S hS
    have ha := hn.name (by simp)
    simp only [Cert.name] at ha
    subst ha
    simp only [readSet, AVal.sort, hr, classVals, Option.some.injEq] at hS
    subst hS
    exact ⟨.cls _, by simp, names_cls⟩
  | @readSize _ _ v hr hv =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    rcases hv with hv | hv
    · exact ⟨.prim .num, by simp, names_prim hv⟩
    · subst hv
      exact ⟨.undef, by simp, names_undef⟩
  | readNone hr =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, by simp, names_undef⟩
  | readPlain hr hv =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact in_plain hv
  | get _ hin _ _ ihr iho ihread =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact put ihr (readOk_in hnb ihread (this b hb))
  | getUnknown _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact readOk_known hnb (this b hb) hu
  | set _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_field hnb (see ihr ihs) hf (this b hb)
  | setLength _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_length hnb (see ihr ihs) hf (this b hb)
  | setUnknown _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact storeOk_known hnb (this b hb) hu
  | index _ hin _ _ hx hsp _ ihr iho ihi ihe =>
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
    · have hk := const_spells hnj hsp
      subst hk
      exact put ihr (he.sub h)
    · obtain ⟨S, hS, hv⟩ := every_in h he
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
    cases j <;> first | (simp at h; done) | skip
    have hk := const_spells hnj hsp
    subst hk
    exact put ihr (readOk_in hnb ihread h)
  | indexKeyUnknown _ hin _ _ hx hsp hu ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    cases j <;> first | (simp at h; done) | skip
    have hk := const_spells hnj hsp
    subst hk
    exact readOk_known hnb h hu
  | indexChar _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact put ihr (contains_in h.2 (names_prim hw))
  | indexAbsent _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort] at h
    split at h
    · simp only [Bool.and_eq_true] at h; exact put ihr (contains_in h.1 names_undef)
    · simp only [Bool.and_eq_true] at h; exact put ihr (contains_in h.1 names_undef)
    · simp only [Bool.and_eq_true] at h; exact put ihr (contains_in h.1 names_undef)
    · exact put ihr ((in_plain (v := .undef) rfl).sub h)
    · rename_i ht; exact absurd ht hx
    · simp at h
  | indexPlain _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    exact put ihr ((in_plain hw).sub h)
  | indexUnknown _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    cases h
  | setIndex _ hin _ _ _ hx hsp hk ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    have hs := indexOf_elem hx
    refine ⟨Or.inr ⟨hs, hk⟩, ?_⟩
    rw [← hnb.name (arr_ne_prim hs)]
    simp only at h
    split at h
    · have hk := const_spells hnj hsp
      subst hk
      exact (see ihr ihs).sub h
    · exact in_elems (hnb.sort.trans hs) hk ((see ihr ihs).sub h)
  | setIndexKey _ hin _ _ _ hx hsp hf ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    cases j <;> first | (simp at h; done) | skip
    have hk := const_spells hnj hsp
    subst hk
    exact storeOk_field hnb (see ihr ihs) hf h
  | setIndexKeyUnknown _ hin _ _ hx hsp hu ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    cases j <;> first | (simp at h; done) | skip
    have hk := const_spells hnj hsp
    subst hk
    exact storeOk_known hnb h hu
  | setIndexPlain _ hin _ _ hx ho ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx, ho] at h
    simp at h
  | setIndexUnknown _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    obtain ⟨j, hj, hnj⟩ := see ihr ihi
    have h := this b hb j hj
    rw [hnb.sort, hnj.sort, hx] at h
    cases h
  | elem _ hin _ hx _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have he := ihe.2
    rw [← hnb.name (arr_ne_prim (iterOf_elems hx))] at he
    obtain ⟨S, hS, hv⟩ := every_in h.2 he
    exact put ihr (hv.sub hS)
  | elemHole _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact put ihr (contains_in h.1 names_undef)
  | elemChar _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    exact put ihr (contains_in h (names_prim hw))
  | elemPlain _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    exact put ihr ((in_plain hw).sub h)
  | elemUnknown _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    cases h
  | putElem _ hin _ _ hx hk ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    have hs := iterOf_elems hx
    refine ⟨Or.inr ⟨hs, isIndex_names hk⟩, ?_⟩
    rw [← hnb.name (arr_ne_prim hs)]
    exact in_elems (hnb.sort.trans hs) (isIndex_names hk) ((see ihr ihs).sub h)
  | putElemPlain _ hin _ _ hx hw ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    rw [plain_of_all h (see ihr ihs)] at hw
    cases hw
  | putElemUnknown _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have h := this b hb
    rw [hnb.sort, hx] at h
    cases h
  | values _ hin _ _ ihr iho ihf =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨S, hS, hv⟩ := every_in (this b hb) hf
    exact put ihr (hv.sub hS)
  | coerce _ hin _ ihr ihs => exact coercible_in (hi ihr hin) (see ihr ihs)
  | coerceElem _ hs _ ihc ihe =>
    rcases ihc with h | ⟨b, hb, hnb⟩
    · rw [Value.plain, hs] at h; simp [VSort.plain] at h
    · simp only [coercedOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true] at hco
      have he := ihe.2
      rw [← hnb.name (arr_ne_prim hs)] at he
      rcases (hco b hb).1 with h | h
      · rw [hnb.sort, hs] at h; simp at h
      · obtain ⟨S, hS, hw⟩ := every_in h he
        exact coercible_in hS hw
  | coerceBag _ hb hk ihc =>
    rcases ihc with h | ⟨b, hbm, hnb⟩
    · rename_i v _ _
      cases v <;> simp [Value.plain, Value.sort, VSort.plain, VSort.bag] at h hb
    · simp only [coercedOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true] at hco
      rcases (hco b hbm).2 with h | h
      · rw [hnb.sort, hb] at h; simp at h
      · rcases hk with hk | hk <;> subst hk
        · exact ⟨trivial, b, hnb, by simpa [Cert.ctx] using h.1⟩
        · exact ⟨trivial, b, hnb, by simpa [Cert.ctx] using h.2⟩
  | callm _ hin _ ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ⟨ihr, b, hnb, this b hb⟩
  | invokeOwn _ _ ihi ihf =>
    obtain ⟨hfa, b, hnb, hok⟩ := ihi
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨g, hg, hng⟩ := hf
    obtain ⟨hg', hfe⟩ := names_fn hng
    subst hg'
    exact ⟨hfa, hfe, b, hnb, (invokeOk_parts hok).1 _ _ hg⟩
  | invokeOwnOutside _ _ ihi ihf =>
    obtain ⟨_, b, hnb, hok⟩ := ihi
    have hf := ihf.2
    rw [← hnb.name (keeps_ne_prim ihf.1)] at hf
    obtain ⟨g, hg, hng⟩ := hf
    rw [names_out hng] at hg
    exact (invokeOk_parts hok).2.1 hg
  | invokeMethod _ hm _ ihi ihe =>
    obtain ⟨hfa, b, hnb, hok⟩ := ihi
    have hb := hnb.name (by simp)
    simp only [Cert.name] at hb
    subst hb
    exact ⟨hfa, ihe.1, _, hnb, (invokeOk_parts hok).2.2.1 _ _ (method_mem hm ihe.2)⟩
  | invokePrim _ hk hw ihi =>
    obtain ⟨hfa, b, hnb, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa ((in_flat hw).sub ((invokeOk_parts hok).2.2.2.2.1 hk))
  | invokeSelf _ hk ihi =>
    obtain ⟨hfa, b, hnb, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa (In.sub ⟨b, List.mem_singleton_self b, hnb⟩ ((invokeOk_parts hok).2.2.2.2.2.1 hk))
  | invokePlain _ hk hw ihi =>
    obtain ⟨hfa, b, hnb, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact put hfa ((in_plain hw).sub ((invokeOk_parts hok).2.2.2.2.2.2.1 hk))
  | invokeEscape _ hk hx _ hw ihi iha =>
    obtain ⟨hfa, b, hnb, hok⟩ := ihi
    rw [← hnb.sort] at hk
    rw [plain_of_all ((invokeOk_parts hok).2.2.2.1 hk _ hx) (see hfa iha)] at hw
    cases hw
  | invokeUnknown _ hk ihi =>
    obtain ⟨_, b, hnb, hok⟩ := ihi
    rw [← hnb.sort] at hk
    exact (invokeOk_parts hok).2.2.2.2.2.2.2 hk
  | call _ hin _ _ ihr ihg ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    obtain ⟨hg', hfe⟩ := names_fn hng
    subst hg'
    obtain ⟨b, hb, hnb⟩ := see ihr ihs
    have h := this _ hg
    simp only [List.all_eq_true] at h
    exact ⟨ihr, hfe, b, hnb, h b hb⟩
  | callOutside _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_out hng] at hg
    cases this _ hg
  | new _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_class hng] at hg
    have h := this _ hg
    simp only [Bool.and_eq_true] at h
    exact put ihr (contains_in h.1.1 ⟨Or.inl (by simp [Cert.name]), trivial⟩)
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
    exact ⟨ihr, ihe.1, _, ⟨Or.inl (by simp [Cert.name]), trivial⟩, h _ ihe.2⟩
  | newCtor _ hin _ hh _ ihr ihg ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_class hng] at hg
    have h := this _ hg
    simp only [Bool.and_eq_true] at h
    exact ⟨ihr, ihe.1, _, ⟨Or.inl (by simp [Cert.name]), trivial⟩, ctorOk_call h.2 hh ihe.2⟩
  | super _ hin _ hh _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨b, hb, hnb⟩ := see ihr iho
    exact ⟨ihr, ihe.1, b, hnb, ctorOk_call (this _ hb) hh ihe.2⟩
  | newFn _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [(names_fn hng).1] at hg
    cases this _ hg
  | newOutside _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := see ihr ihg
    rw [names_out hng] at hg
    cases this _ hg
  | callRuns _ ihc =>
    obtain ⟨_, hfe, b, hnb, hok⟩ := ihc
    obtain ⟨_, _, hx, hlt, _⟩ := callOk_parts hok
    rw [hnb.whole] at hx hlt
    exact ⟨by simpa [Cert.ctx] using hx, by simpa [Cert.ctx] using hlt, hfe⟩
  | callSelf hcall hfe' ihc =>
    obtain ⟨_, hfe, b, hnb, hok⟩ := ihc
    obtain ⟨fn, hfn, hx, hlt, hself, _⟩ := callOk_parts hok
    rw [hnb.whole] at hx hlt hself
    rw [hfe'] at hfn
    cases hfn
    exact put ⟨by simpa [Cert.ctx] using hx, by simpa [Cert.ctx] using hlt, hfe⟩
      (In.sub ⟨b, List.mem_singleton_self b, hnb⟩ (by simpa [Cert.ctx] using hself))
  | callArg _ hfe' hm _ ihc iha =>
    obtain ⟨hfa, hfe, b, hnb, hok⟩ := ihc
    obtain ⟨fn, hfn, hx, hlt, _, hargs, _⟩ := callOk_parts hok
    rw [hfe'] at hfn
    cases hfn
    have hs := hargs _ _ hm
    rw [hnb.whole] at hx hlt hs
    exact put ⟨by simpa [Cert.ctx] using hx, by simpa [Cert.ctx] using hlt, hfe⟩
      ((see hfa iha).sub (by simpa [Cert.ctx] using hs))
  | callMissing _ hfe' hm ihc =>
    obtain ⟨_, hfe, b, hnb, hok⟩ := ihc
    obtain ⟨fn, hfn, hx, hlt, _, _, hmiss, _⟩ := callOk_parts hok
    rw [hfe'] at hfn
    cases hfn
    have hs := hmiss _ hm
    rw [hnb.whole] at hx hlt hs
    exact put ⟨by simpa [Cert.ctx] using hx, by simpa [Cert.ctx] using hlt, hfe⟩
      ⟨_, by simpa [Cert.ctx] using hs, names_undef⟩
  | callRet _ hfe' _ ihc ihw =>
    obtain ⟨hfa, hfe, b, hnb, hok⟩ := ihc
    obtain ⟨fn, hfn, hx, hlt, _, _, _, hret⟩ := callOk_parts hok
    rw [hfe'] at hfn
    cases hfn
    rw [hnb.whole] at hx hlt hret
    have hw := see (by exact ⟨by simpa [Cert.ctx] using hx, by simpa [Cert.ctx] using hlt, hfe⟩) ihw
    simp only [Cert.ctx] at hw
    exact put hfa (hw.sub hret)
  | throw _ hin _ ihr ihs => exact (see ihr ihs).sub (hi ihr hin)
  | «catch» _ hin _ ihr iht =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr (iht.sub this.1)
  | catchEngine _ hin hv ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact put ihr ((in_plain hv).sub this.2)
  | norule _ hin ihr => cases hi ihr hin

/-- A program the kernel accepts never does anything the rules have no answer for. -/
theorem no_unknown {p : Program} {c : Cert} (hc : check p c = true) : ¬ May p unknown :=
  fun h => covered hc h

/-- What "proved" means: every value that may stand at the place, in any call of its function, is an instance of one of
the classes, or undefined or null. -/
theorem proved_sound {p : Program} {c : Cert} (hc : check p c = true) {q : PlaceId} {cs : List ClassId}
    (hg : proved p c q cs = true) : ∀ a v, May p (stands a q v) → v.isInstance p cs = true := by
  intro a v hv
  obtain ⟨hx, b, hb, hnb⟩ := covered hc hv
  simp only [proved, List.all_eq_true, List.mem_range] at hg
  have h := hg _ hx b hb
  have hs := hnb.sort
  cases b <;> first | (simp at h; done) | skip
  · cases v <;> simp only [AVal.sort, Value.sort, reduceCtorEq] at hs
    rfl
  · cases v <;> simp only [AVal.sort, Value.sort, VSort.inst.injEq, reduceCtorEq] at hs
    subst hs
    exact h

end Touchstone
