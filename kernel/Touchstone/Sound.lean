import Touchstone.Kernel
/-!
# The kernel leaves out nothing the rules allow

`covered`: when the kernel accepts a certificate, whatever may come to be under the rules is in it, and nothing the
rules have no answer for can happen. `proved_sound` is what a user is told: a goal the kernel calls proved holds of
every value that can stand at the place.

The proof goes through the rules one by one, so a rule the kernel forgot is a case that does not close.
-/
namespace Touchstone

open Fact

/-- The certificate's name `a` is a name of the value. -/
def Names : AVal → Value → Prop
  | .undef, .undef => True
  | .const q, .prim r => q = r
  | .prim k, .prim r => k = r.kind
  | .fn f, .fn g => f = g
  | .cls c, .cls d _ => c = d
  | .inst c, .inst d _ _ => c = d
  | .obj f n, .obj r => f = r.fn ∧ n = r.n
  | .arr f n, .arr r => f = r.fn ∧ n = r.n
  | .outside, .outside _ => True
  | _, _ => False

/-- Some name in `S` names the value. -/
def In (S : List AVal) (v : Value) : Prop := ∃ a ∈ S, Names a v

theorem Names.sort {a : AVal} {v : Value} (h : Names a v) : a.sort = v.sort := by
  cases a <;> cases v <;> simp_all [Names, AVal.sort, Value.sort]

theorem Names.unique {a b : AVal} {v : Value} (ha : Names a v) (hb : Names b v) (hv : ∀ q, v ≠ .prim q) : a = b := by
  cases a <;> cases v <;> cases b <;> simp_all [Names]

theorem sub_mem {S T : List AVal} (h : sub S T = true) {a : AVal} (ha : a ∈ S) : a ∈ T := by
  simp only [sub, List.all_eq_true, List.contains_iff_mem] at h
  exact h a ha

theorem In.sub {S T : List AVal} {v : Value} (h : In S v) (hs : sub S T = true) : In T v := by
  obtain ⟨a, ha, hn⟩ := h
  exact ⟨a, sub_mem hs ha, hn⟩

theorem in_flat {v : Value} (h : v.flat = true) : In flatVals v := by
  cases v with
  | undef => exact ⟨.undef, by simp [flatVals], trivial⟩
  | prim q =>
    refine ⟨.prim q.kind, ?_, rfl⟩
    cases q.kind <;> simp [flatVals]
  | _ => simp [Value.flat] at h

theorem in_plain {v : Value} (h : v.plain = true) : In plainVals v := by
  cases v with
  | undef => exact ⟨.undef, by simp [plainVals, flatVals], trivial⟩
  | prim q =>
    refine ⟨.prim q.kind, ?_, rfl⟩
    cases q.kind <;> simp [plainVals, flatVals]
  | outside i => exact ⟨.outside, by simp [plainVals], trivial⟩
  | _ => simp [Value.plain, Value.sort, VSort.plain] at h

theorem plain_of_all {S : List AVal} {v : Value} (hs : allPlain S = true) (h : In S v) : v.plain = true := by
  obtain ⟨a, ha, hn⟩ := h
  simp only [allPlain, List.all_eq_true] at hs
  have := hs a ha
  rw [hn.sort] at this
  exact this

theorem mayEq_names {a b : AVal} {v w : Value} {t : Bool} (ha : Names a v) (hb : Names b w)
    (h : v.mayEq w t = true) : a.mayEq b t = true := by
  cases a <;> cases v <;> simp only [Names] at ha <;> cases b <;> cases w <;> simp only [Names] at hb <;>
    simp_all [AVal.mayEq, Value.mayEq]
  all_goals
    cases t
    · exact Or.inr rfl
    · left
      rcases h with ⟨h1, h2⟩ | h
      · rw [h1, h2]
      · simp only [Bool.and_eq_true, decide_eq_true_eq] at h
        rw [h.1]


/-- What the certificate says of a fact. -/
def Covered (p : Program) (c : Cert) : Fact → Prop
  | runs f => c.isRun f = true
  | stands q v => In (c.stands q) v
  | field o k v => o.sort.bag = true ∧ ∀ a, Names a o → In (c.fieldOf a k) v
  | Fact.elem o v => o.sort = .arr ∧ ∀ a, Names a o → In (c.elemsOf a) v
  | Fact.read o k v => ∀ a, Names a o → ∀ S, readSet p c a k = some S → In S v
  | thrown v => In c.thrown v
  | coerced v => v.plain = true ∨ In c.coerced v
  | invoke o k args d => ∃ a, Names a o ∧ invokeOk p c a k args d = true
  | Fact.call h v args d => ∃ a, Names a v ∧ callOk p c h a args d = true
  | unknown => False

theorem contains_in {S : List AVal} {a : AVal} {v : Value} (h : S.contains a = true) (hn : Names a v) : In S v :=
  ⟨a, List.contains_iff_mem.mp h, hn⟩

section
variable {p : Program} {c : Cert}

/-- The function's value among what a class's method gives under the name. -/
theorem method_mem {q : ClassId} {k : Key} {g : FnId} (h : p.method q k = some g) :
    AVal.fn g ∈ methodVals p (.inst q) k := by
  simp [methodVals, h]

/-- An accepted call of `h`, taken apart. -/
theorem callOk_parts {h : FnId} {a : AVal} {args : List PlaceId} {d : Option PlaceId}
    (hc : callOk p c h a args d = true) :
    ∃ fn, p.fns[h]? = some fn ∧ c.isRun h = true ∧ a ∈ c.stands fn.self ∧
      (∀ q x, (q, some x) ∈ bind fn.params args → sub (c.stands x) (c.stands q) = true) ∧
      (∀ q, (q, none) ∈ bind fn.params args → AVal.undef ∈ c.stands q) ∧
      gives c (c.stands fn.ret) d = true := by
  unfold callOk at hc
  split at hc
  · simp at hc
  · rename_i fn hfn
    simp only [Bool.and_eq_true, List.all_eq_true, List.contains_iff_mem] at hc
    obtain ⟨⟨⟨h1, h2⟩, h3⟩, h4⟩ := hc
    refine ⟨fn, hfn, h1, h2, ?_, ?_, h4⟩
    · intro q x hm
      exact h3 (q, some x) hm
    · intro q hm
      simpa using h3 (q, none) hm

/-- An accepted call of a method, taken apart. -/
theorem invokeOk_parts {a : AVal} {k : Key} {args : List PlaceId} {d : Option PlaceId}
    (hi : invokeOk p c a k args d = true) :
    (∀ g, AVal.fn g ∈ c.fieldOf a k → callOk p c g a args d = true) ∧
    (AVal.outside ∉ c.fieldOf a k) ∧
    (∀ g, AVal.fn g ∈ methodVals p a k → callOk p c g a args d = true) ∧
    (invokeOf p a.sort k = .prim ∨ invokeOf p a.sort k = .plain → ∀ x ∈ args, allPlain (c.stands x) = true) ∧
    (invokeOf p a.sort k = .prim → gives c flatVals d = true) ∧
    (invokeOf p a.sort k = .self → gives c [a] d = true) ∧
    (invokeOf p a.sort k = .plain → gives c plainVals d = true) ∧
    invokeOf p a.sort k ≠ .unknown := by
  unfold invokeOk at hi
  simp only [Bool.and_eq_true, List.all_eq_true] at hi
  obtain ⟨⟨h1, h2⟩, h3⟩ := hi
  refine ⟨fun g hg => h1 _ hg, fun ho => by simpa using h1 _ ho, fun g hg => h2 _ hg, ?_, ?_, ?_, ?_, ?_⟩
  · intro h x hx
    rcases h with h | h <;> rw [h] at h3 <;> simp only [Bool.and_eq_true, List.all_eq_true] at h3 <;> exact h3.1 x hx
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact h3.2
  · intro h; rw [h] at h3; exact h3
  · intro h; rw [h] at h3; simp only [Bool.and_eq_true] at h3; exact h3.2
  · intro h; rw [h] at h3; simp at h3

/-- A property kept on an object is one its certificate's entry names, and reading it is not a case without a rule
unless the read is refused. -/
theorem read_own {a : AVal} {o v : Value} {k : Key} (hn : Names a o) (hb : o.sort.bag = true)
    (hv : In (c.fieldOf a k) v) {S : List AVal} (hS : readSet p c a k = some S) : In S v := by
  obtain ⟨b, hb', hbn⟩ := hv
  have hr : readOf p a.sort k = .own ∨ readOf p a.sort k = .library ∨ readOf p a.sort k = .made ∨
      readOf p a.sort k = .unknown := by
    rw [hn.sort]
    cases o <;> simp only [Value.sort, VSort.bag, readOf] at hb ⊢ <;> (first | contradiction | skip) <;>
      (repeat' split) <;> simp
  unfold readSet at hS
  rcases hr with hr | hr | hr | hr <;> rw [hr] at hS <;> simp only [Option.some.injEq, reduceCtorEq] at hS <;>
    (subst hS; exact ⟨b, by simp [hb'], hbn⟩)

theorem names_prim {v : Value} {k : PKind} (h : v.sort = .prim k) : Names (.prim k) v := by
  cases v <;> simp only [Value.sort, VSort.prim.injEq, reduceCtorEq] at h
  exact h.symm

/-- An index that spells a key and is named by a constant is named by that key's text. -/
theorem const_spells {q : Prim} {x : Value} {k : Key} (hn : Names (.const q) x) (h : x.spells = some k) :
    q.text = k := by
  cases x <;> simp only [Names] at hn
  subst hn
  simpa [Value.spells] using h

theorem bag_ne_prim {v : Value} (h : v.sort.bag = true) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Value.sort, VSort.bag] at h

theorem arr_ne_prim {v : Value} (h : v.sort = .arr) : ∀ q, v ≠ .prim q := by
  intro q hq; subst hq; simp [Value.sort] at h

theorem storeOf_bag {s : VSort} {k : Key} (h : storeOf s k = .field) : s.bag = true := by
  cases s <;> simp only [storeOf, VSort.bag] at h ⊢ <;> first | rfl | (split at h <;> simp at h) | simp at h

theorem indexOf_elem {o i : VSort} (h : indexOf o i = .elem) : o = .arr := by
  unfold indexOf at h
  split at h <;> first | rfl | simp at h | (split at h <;> simp at h)

theorem iterOf_elems {o : VSort} (h : iterOf o = .elems) : o = .arr := by
  unfold iterOf at h
  split at h <;> first | rfl | simp at h

/-- A read the kernel accepted puts what it gives at its place. -/
theorem readOk_in {a : AVal} {o v : Value} {k : Key} {d : PlaceId} (hn : Names a o)
    (hr : ∀ a, Names a o → ∀ S, readSet p c a k = some S → In S v) (h : readOk p c a k d = true) :
    In (c.stands d) v := by
  unfold readOk at h
  split at h
  · rename_i S hS
    exact (hr a hn S hS).sub h
  · simp at h

theorem readOk_known {a : AVal} {o : Value} {k : Key} {d : PlaceId} (hn : Names a o)
    (h : readOk p c a k d = true) : readOf p o.sort k ≠ .unknown := by
  intro hu
  rw [← hn.sort] at hu
  simp [readOk, readSet, hu] at h

theorem storeOk_field {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names a o)
    (hv : In (c.stands s) v) (hf : storeOf o.sort k = .field) (h : storeOk c a k s = true) :
    Covered p c (field o k v) := by
  have hb := storeOf_bag hf
  refine ⟨hb, fun a' hn' => ?_⟩
  rw [hn'.unique hn (bag_ne_prim hb)]
  rw [← hn.sort] at hf
  simp only [storeOk, hf] at h
  exact hv.sub h

theorem coerceOk_in {v : Value} {s : PlaceId} (h : coerceOk c s = true) (hv : In (c.stands s) v) :
    Covered p c (coerced v) := by
  simp only [coerceOk, List.all_eq_true, Bool.or_eq_true] at h
  obtain ⟨a, ha, hna⟩ := hv
  rcases h a ha with h | h
  · left; rw [hna.sort] at h; exact h
  · right; exact contains_in h hna

theorem storeOk_length {a : AVal} {o v : Value} {k : Key} {s : PlaceId} (hn : Names a o)
    (hv : In (c.stands s) v) (hf : storeOf o.sort k = .length) (h : storeOk c a k s = true) :
    Covered p c (coerced v) := by
  rw [← hn.sort] at hf
  simp only [storeOk, hf] at h
  exact coerceOk_in h hv

theorem storeOk_known {a : AVal} {o : Value} {k : Key} {s : PlaceId} (hn : Names a o)
    (h : storeOk c a k s = true) : storeOf o.sort k ≠ .unknown := by
  intro hu
  rw [← hn.sort] at hu
  simp [storeOk, hu] at h

end

/-- Whatever may come to be is in a certificate the kernel accepts. -/
theorem covered {p : Program} {c : Cert} (hc : check p c = true) {φ : Fact} (h : May p φ) : Covered p c φ := by
  simp only [check, Bool.and_eq_true, List.all_eq_true, List.mem_range] at hc
  obtain ⟨⟨h0, hco⟩, hfn⟩ := hc
  have hi : ∀ {f n i}, c.isRun f = true → p.instr f n = some i → instrOk p c f n i = true := by
    intro f n i hr hin
    unfold Program.instr at hin
    split at hin
    · rename_i fn hfe
      obtain ⟨hlt, _⟩ := Array.getElem?_eq_some_iff.mp hfe
      obtain ⟨hn, _⟩ := Array.getElem?_eq_some_iff.mp hin
      have := hfn f hlt
      simp only [fnOk, hr, Bool.not_true, Bool.false_or, hfe, codeOk, List.all_eq_true, List.mem_range] at this
      have := this n hn
      simpa [hin] using this
    · simp at hin
  induction h with
  | main => exact h0
  | prim _ hin hk ihr =>
    have := hi ihr hin
    exact contains_in this hk.symm
  | const _ hin ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.or_eq_true] at this
    rcases this with h | h
    · exact contains_in h rfl
    · exact contains_in h rfl
  | undef _ hin ihr => exact contains_in (hi ihr hin) trivial
  | opNum _ hin hk ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact contains_in this.1 hk.symm
  | opBig _ hin hx _ hb hk ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iha
    have h := (this.2 _ hx a ha).1
    rw [hna.sort, hb] at h
    exact contains_in (a := .prim .other) (by simpa using h) hk.symm
  | opStr _ hin hx _ hb hk ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iha
    have h := (this.2 _ hx a ha).2
    rw [hna.sort, hb] at h
    exact contains_in (a := .prim .str) (by simpa using h) hk.symm
  | fn _ hin ihr => exact contains_in (hi ihr hin) rfl
  | cls _ hin _ ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact contains_in this.1 rfl
  | clsUnknown _ hin _ hne ihr ihs =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    obtain ⟨a, ha, hn⟩ := ihs
    have h := this.2 a ha
    split at h
    · rename_i r
      rename_i v _ _ _
      cases v <;> simp only [Names] at hn
      subst hn
      exact hne _ _ (by simpa using h) rfl
    · simp at h
  | obj _ hin ihr => exact contains_in (hi ihr hin) ⟨rfl, rfl⟩
  | arr _ hin ihr => exact contains_in (hi ihr hin) ⟨rfl, rfl⟩
  | outside _ hin hv ihr => exact (in_plain hv).sub (hi ihr hin)
  | lib _ hin hv ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact (in_plain hv).sub this.2
  | libEscape _ hin hx _ hw ihr iha =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true, List.all_eq_true] at this
    rw [plain_of_all (this.1 _ hx) iha] at hw
    cases hw
  | copy _ hin _ ihr ihs => exact ihs.sub (hi ihr hin)
  | assumeInst _ hin _ _ hm ihr ihs ihq =>
    have := hi ihr hin
    simp only [instrOk, assumeOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := ihs
    obtain ⟨e, he, hne⟩ := ihq
    have h := this a ha e he
    rw [hna.sort, hne.sort, hm] at h
    exact contains_in (by simpa using h) hna
  | assumeTag _ hin _ _ _ hm ihr ihs ihread ihq =>
    have := hi ihr hin
    simp only [instrOk, assumeOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := ihs
    obtain ⟨e, he, hne⟩ := ihq
    have h := this a ha
    split at h
    · rename_i S hS
      obtain ⟨w, hw, hnw⟩ := ihread a hna S hS
      simp only [List.all_eq_true] at h
      have h := h w hw e he
      rw [mayEq_names hnw hne hm] at h
      exact contains_in (by simpa using h) hna
    · simp at h
  | assumeTagUnknown _ hin _ hu ihr ihs =>
    have := hi ihr hin
    simp only [instrOk, assumeOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := ihs
    have h := this a ha
    rw [← hna.sort] at hu
    simp [readSet, hu] at h
  | assumeHas _ hin _ hm ihr ihs =>
    have := hi ihr hin
    simp only [instrOk, assumeOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := ihs
    have h := this a ha
    rw [hna.sort, hm] at h
    exact contains_in (by simpa using h) hna
  | @assumeHasOwn _ _ _ _ k _ _ _ hin _ _ ihr ihs ihf =>
    have := hi ihr hin
    simp only [instrOk, assumeOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := ihs
    obtain ⟨b, hb, _⟩ := ihf.2 a hna
    have h := this a ha
    have he : (c.fieldOf a k).isEmpty = false := by
      cases hl : c.fieldOf a k with
      | nil => rw [hl] at hb; simp at hb
      | cons _ _ => rfl
    rw [he] at h
    exact contains_in (by simpa using h) hna
  | assumeArr _ hin _ hm ihr ihs =>
    have := hi ihr hin
    simp only [instrOk, assumeOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := ihs
    have h := this a ha
    rw [hna.sort, hm] at h
    exact contains_in (by simpa using h) hna
  | readOwn _ ihf => exact fun a hn S hS => read_own hn ihf.1 (ihf.2 a hn) hS
  | readMethod hm =>
    intro a hn S hS
    cases a <;> simp only [Names] at hn
    subst hn
    simp only [readSet, AVal.sort, readOf, hm, Option.isSome_some, ite_true, Option.some.injEq] at hS
    subst hS
    exact ⟨_, List.mem_cons_of_mem _ (List.mem_append_left _ (method_mem hm)), rfl⟩
  | readAbsent hr =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, List.mem_cons_self, trivial⟩
  | readLibrary hr =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.outside, List.mem_cons_self, trivial⟩
  | readMade hr =>
    intro a hn S hS
    cases a <;> simp only [Names] at hn
    subst hn
    simp only [readSet, AVal.sort, hr, classVals, Option.some.injEq] at hS
    subst hS
    exact ⟨.cls _, by simp, rfl⟩
  | @readSize _ _ v hr hv =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    rcases hv with hv | hv
    · cases v <;> simp only [Value.sort, VSort.prim.injEq, reduceCtorEq] at hv
      exact ⟨.prim .num, by simp, hv.symm⟩
    · subst hv
      exact ⟨.undef, by simp, trivial⟩
  | readNone hr =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact ⟨.undef, by simp, trivial⟩
  | readPlain hr hv =>
    intro a hn S hS
    rw [← hn.sort] at hr
    simp only [readSet, hr, Option.some.injEq] at hS
    subst hS
    exact in_plain hv
  | get _ hin _ _ ihr iho ihread =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    exact readOk_in hna ihread (this a ha)
  | getUnknown _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    exact readOk_known hna (this a ha) hu
  | set _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    exact storeOk_field hna ihs hf (this a ha)
  | setLength _ hin _ _ hf ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    exact storeOk_length hna ihs hf (this a ha)
  | setUnknown _ hin _ hu ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    exact storeOk_known hna (this a ha) hu
  | index _ hin _ _ hx _ ihr iho ihi ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact (ihe.2 a hna).sub h.2
  | indexKey _ hin _ _ hx hsp _ ihr iho ihi ihread =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    cases x <;> first | (simp at h; done) | skip
    have hk := const_spells hnx hsp
    subst hk
    exact readOk_in hna ihread h
  | indexKeyUnknown _ hin _ _ hx hsp hu ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    have h := h.2
    cases x <;> first | (simp at h; done) | skip
    have hk := const_spells hnx hsp
    subst hk
    exact readOk_known hna h hu
  | indexChar _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact contains_in h.2 (names_prim hw)
  | indexAbsent _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort] at h
    split at h
    · simp only [Bool.and_eq_true] at h; exact contains_in h.1 trivial
    · simp only [Bool.and_eq_true] at h; exact contains_in h.1 trivial
    · simp only [Bool.and_eq_true] at h; exact contains_in h.1 trivial
    · exact (in_plain (v := .undef) rfl).sub h
    · rename_i ht; exact absurd ht hx
    · simp at h
  | indexPlain _ hin _ _ hx hw ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    exact (in_plain hw).sub h
  | indexUnknown _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    cases h
  | setIndex _ hin _ _ _ hx ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    have hs := indexOf_elem hx
    refine ⟨hs, fun a' hn' => ?_⟩
    rw [hn'.unique hna (arr_ne_prim hs)]
    exact ihs.sub h
  | setIndexKey _ hin _ _ _ hx hsp hf ihr iho ihi ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    cases x <;> first | (simp at h; done) | skip
    have hk := const_spells hnx hsp
    subst hk
    exact storeOk_field hna ihs hf h
  | setIndexKeyUnknown _ hin _ _ hx hsp hu ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    cases x <;> first | (simp at h; done) | skip
    have hk := const_spells hnx hsp
    subst hk
    exact storeOk_known hna h hu
  | setIndexPlain _ hin _ _ hx ho ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx, ho] at h
    simp at h
  | setIndexUnknown _ hin _ _ hx ihr iho ihi =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    obtain ⟨x, hxm, hnx⟩ := ihi
    have h := this a ha x hxm
    rw [hna.sort, hnx.sort, hx] at h
    cases h
  | elem _ hin _ hx _ ihr iho ihe =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact (ihe.2 a hna).sub h.2
  | elemHole _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    simp only [Bool.and_eq_true] at h
    exact contains_in h.1 trivial
  | elemChar _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    exact contains_in h (names_prim hw)
  | elemPlain _ hin _ hx hw ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    exact (in_plain hw).sub h
  | elemUnknown _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    cases h
  | putElem _ hin _ _ hx ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    have hs := iterOf_elems hx
    refine ⟨hs, fun a' hn' => ?_⟩
    rw [hn'.unique hna (arr_ne_prim hs)]
    exact ihs.sub h
  | putElemPlain _ hin _ _ hx hw ihr iho ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    rw [plain_of_all h ihs] at hw
    cases hw
  | putElemUnknown _ hin _ hx ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    have h := this a ha
    rw [hna.sort, hx] at h
    cases h
  | coerce _ hin _ ihr ihs => exact coerceOk_in (hi ihr hin) ihs
  | coerceElem _ _ ihc ihe =>
    rcases ihc with h | ⟨a, ha, hna⟩
    · rw [Value.plain, ihe.1] at h; simp [VSort.plain] at h
    · simp only [coercedOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true] at hco
      obtain ⟨b, hb, hnb⟩ := ihe.2 a hna
      rcases (hco a ha).1 b hb with h | h
      · left; rw [hnb.sort] at h; exact h
      · right; exact contains_in h hnb
  | coerceBag _ hb hk ihc =>
    rcases ihc with h | ⟨a, ha, hna⟩
    · rename_i v _ _
      cases v <;> simp [Value.plain, Value.sort, VSort.plain, VSort.bag] at h hb
    · simp only [coercedOk, List.all_eq_true, Bool.and_eq_true, Bool.or_eq_true] at hco
      rcases (hco a ha).2 with h | h
      · rw [hna.sort, hb] at h; simp at h
      · rcases hk with hk | hk <;> subst hk
        · exact ⟨a, hna, h.1⟩
        · exact ⟨a, hna, h.2⟩
  | callm _ hin _ ihr iho =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨a, ha, hna⟩ := iho
    exact ⟨a, hna, this a ha⟩
  | invokeOwn _ _ ihi ihf =>
    obtain ⟨a, hna, hok⟩ := ihi
    obtain ⟨b, hb, hnb⟩ := ihf.2 a hna
    cases b <;> simp only [Names] at hnb
    subst hnb
    exact ⟨a, hna, (invokeOk_parts hok).1 _ hb⟩
  | invokeOwnOutside _ _ ihi ihf =>
    obtain ⟨a, hna, hok⟩ := ihi
    obtain ⟨b, hb, hnb⟩ := ihf.2 a hna
    cases b <;> simp only [Names] at hnb
    exact (invokeOk_parts hok).2.1 hb
  | invokeMethod _ hm ihi =>
    obtain ⟨a, hna, hok⟩ := ihi
    have hna' := hna
    cases a <;> simp only [Names] at hna'
    subst hna'
    exact ⟨_, hna, (invokeOk_parts hok).2.2.1 _ (method_mem hm)⟩
  | invokePrim _ hk hw ihi =>
    obtain ⟨a, hna, hok⟩ := ihi
    rw [← hna.sort] at hk
    exact (in_flat hw).sub ((invokeOk_parts hok).2.2.2.2.1 hk)
  | invokeSelf _ hk ihi =>
    obtain ⟨a, hna, hok⟩ := ihi
    rw [← hna.sort] at hk
    exact In.sub ⟨a, List.mem_singleton_self a, hna⟩ ((invokeOk_parts hok).2.2.2.2.2.1 hk)
  | invokePlain _ hk hw ihi =>
    obtain ⟨a, hna, hok⟩ := ihi
    rw [← hna.sort] at hk
    exact (in_plain hw).sub ((invokeOk_parts hok).2.2.2.2.2.2.1 hk)
  | invokeEscape _ hk hx _ hw ihi iha =>
    obtain ⟨a, hna, hok⟩ := ihi
    rw [← hna.sort] at hk
    rw [plain_of_all ((invokeOk_parts hok).2.2.2.1 hk _ hx) iha] at hw
    cases hw
  | invokeUnknown _ hk ihi =>
    obtain ⟨a, hna, hok⟩ := ihi
    rw [← hna.sort] at hk
    exact (invokeOk_parts hok).2.2.2.2.2.2.2 hk
  | call _ hin _ _ ihr ihg ihs =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    subst hng
    obtain ⟨a, ha, hna⟩ := ihs
    have h := this _ hg
    simp only [List.all_eq_true] at h
    exact ⟨a, hna, h a ha⟩
  | callOutside _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    cases this _ hg
  | new _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    subst hng
    have h := this _ hg
    simp only [Bool.and_eq_true] at h
    exact contains_in h.1.1 rfl
  | newInit _ hin _ hq hh ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    subst hng
    have h := this _ hg
    simp only [Bool.and_eq_true, List.all_eq_true] at h
    have h := h.1.2 _ hq
    rw [hh] at h
    exact ⟨.inst _, rfl, h⟩
  | newCtor _ hin _ hh ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    subst hng
    have h := this _ hg
    simp only [Bool.and_eq_true] at h
    have h := h.2
    rw [hh] at h
    exact ⟨.inst _, rfl, h⟩
  | newFn _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    cases this _ hg
  | newOutside _ hin _ ihr ihg =>
    have := hi ihr hin
    simp only [instrOk, List.all_eq_true] at this
    obtain ⟨g, hg, hng⟩ := ihg
    cases g <;> simp only [Names] at hng
    cases this _ hg
  | callRuns _ ihc =>
    obtain ⟨a, _, hok⟩ := ihc
    obtain ⟨_, _, hrun, _⟩ := callOk_parts hok
    exact hrun
  | callSelf _ hfe ihc =>
    obtain ⟨a, hna, hok⟩ := ihc
    obtain ⟨fn, hfe', _, hself, _⟩ := callOk_parts hok
    rw [hfe] at hfe'
    cases hfe'
    exact ⟨a, hself, hna⟩
  | callArg _ hfe hm _ ihc iha =>
    obtain ⟨a, _, hok⟩ := ihc
    obtain ⟨fn, hfe', _, _, hargs, _⟩ := callOk_parts hok
    rw [hfe] at hfe'
    cases hfe'
    exact iha.sub (hargs _ _ hm)
  | callMissing _ hfe hm ihc =>
    obtain ⟨a, _, hok⟩ := ihc
    obtain ⟨fn, hfe', _, _, _, hmiss, _⟩ := callOk_parts hok
    rw [hfe] at hfe'
    cases hfe'
    exact ⟨_, hmiss _ hm, trivial⟩
  | callRet _ hfe _ ihc ihw =>
    obtain ⟨a, _, hok⟩ := ihc
    obtain ⟨fn, hfe', _, _, _, _, hret⟩ := callOk_parts hok
    rw [hfe] at hfe'
    cases hfe'
    exact ihw.sub hret
  | throw _ hin _ ihr ihs => exact ihs.sub (hi ihr hin)
  | «catch» _ hin _ ihr iht =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact iht.sub this.1
  | catchEngine _ hin hv ihr =>
    have := hi ihr hin
    simp only [instrOk, Bool.and_eq_true] at this
    exact (in_plain hv).sub this.2
  | norule _ hin ihr => cases hi ihr hin

/-- A program the kernel accepts never does anything the rules have no answer for. -/
theorem no_unknown {p : Program} {c : Cert} (hc : check p c = true) : ¬ May p unknown :=
  fun h => covered hc h

/-- What "proved" means: every value that may stand at the place is an instance of one of the classes, or undefined or
null. -/
theorem proved_sound {p : Program} {c : Cert} (hc : check p c = true) {q : PlaceId} {cs : List ClassId}
    (hg : proved p c q cs = true) : ∀ v, May p (stands q v) → v.isInstance p cs = true := by
  intro v hv
  obtain ⟨a, ha, hna⟩ := covered hc hv
  simp only [proved, List.all_eq_true] at hg
  have h := hg a ha
  cases a <;> first | (simp at h; done) | skip
  · cases v <;> simp only [Names] at hna
    rfl
  · cases v <;> simp only [Names] at hna
    subst hna
    exact h

end Touchstone
