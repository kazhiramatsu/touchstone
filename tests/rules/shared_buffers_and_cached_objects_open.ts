// open: 19:35, 21:37, 23:37, 25:35, 31:40, 36:41, 41:44, 48:39, 50:41, 52:26, 55:44, 60:44, 65:35, 70:7, 79:35, 81:7, 87:36, 89:7, 97:11
/// <reference types="node" />
// Regression tests for shared/cached objects and Buffer.prototype.parent:
// 1. Node Buffer pool sharing across Buffer.from, Buffer.allocUnsafe, Buffer.concat, fs.readFileSync
// 2. Buffer.alloc / Buffer.map / Buffer.filter preserving SHARED_SLICE through .slice()
// 3. Buffer.prototype.parent aliasing .buffer, shadowing via defineProperty, and plain TypedArray .parent stores
// 4. Stats and BigIntStats caching atime/mtime/ctime/birthtime per instance and supporting setter writes
// 5. ChildProcess sharing one Error object across multiple "error" listeners and holding undefined .pid on ENOENT
import { readFileSync, statSync } from "node:fs";
import { spawn } from "node:child_process";

class Tag { k = 1; }

// 1. Node Buffer slab pool sharing
const b1: any = Buffer.from("a");
const b2: any = Buffer.from("b");
b1.buffer.tag = new Tag();
const wPool: any = b2.buffer.tag;
if (wPool instanceof Tag) { const badPool: string = wPool as any; void badPool; }
const wUnsafe: any = Buffer.allocUnsafe(3).buffer.tag;
if (wUnsafe instanceof Tag) { const badUnsafe: string = wUnsafe as any; void badUnsafe; }
const wConcat: any = Buffer.concat([b1, b2]).buffer.tag;
if (wConcat instanceof Tag) { const badConcat: string = wConcat as any; void badConcat; }
const wRead: any = readFileSync("/etc/hosts").buffer.tag;
if (wRead instanceof Tag) { const badRead: string = wRead as any; void badRead; }

// 2. SHARED_SLICE on Buffer.alloc, Buffer.map, Buffer.filter
const al: any = Buffer.alloc(4);
al.buffer.tag = new Tag();
const alSliceTag: any = al.slice(0).buffer.tag;
if (alSliceTag instanceof Tag) { const badAlSlice: string = alSliceTag as any; void badAlSlice; }

const mapped: any = Buffer.from("ab").map((x) => x);
mapped.buffer.tag = new Tag();
const mapSliceTag: any = mapped.slice(0).buffer.tag;
if (mapSliceTag instanceof Tag) { const badMapSlice: string = mapSliceTag as any; void badMapSlice; }

const filtered: any = Buffer.from("ab").filter(() => true);
filtered.buffer.tag = new Tag();
const filterSliceTag: any = filtered.slice(0).buffer.tag;
if (filterSliceTag instanceof Tag) { const badFilterSlice: string = filterSliceTag as any; void badFilterSlice; }

// 3. Buffer.prototype.parent and plain TypedArray .parent
const ab: any = new ArrayBuffer(8);
ab.tag = new Tag();
const fromAb: any = Buffer.from(ab);
const par1: any = fromAb.parent;
if (par1?.tag instanceof Tag) { const badPar: string = par1.tag; void badPar; }
const subPar: any = fromAb.subarray(1).parent;
if (subPar?.tag instanceof Tag) { const badSubPar: string = subPar.tag; void badSubPar; }

const shadowedBuf: any = Buffer.from(new ArrayBuffer(8));
Object.defineProperty(shadowedBuf, "buffer", { value: new Tag() });
const parAfterBufDef: any = shadowedBuf.parent;
if (parAfterBufDef instanceof Tag) { const badParBufDef: string = parAfterBufDef as any; void badParBufDef; }

const shadowedPar: any = Buffer.from(new ArrayBuffer(8));
Object.defineProperty(shadowedPar, "parent", { value: new Tag() });
const parAfterParDef: any = shadowedPar.parent;
if (parAfterParDef instanceof Tag) { const badParDef: string = parAfterParDef as any; void badParDef; }

const u8: any = new Uint8Array(4);
u8.parent = new Tag();
const u8Par: any = u8.parent;
if (u8Par instanceof Tag) { const badU8Par: string = u8Par as any; void badU8Par; }

const u8Dyn: any = new Uint8Array(4);
const dynKey: string = Math.random() < 2 ? "parent" : "other";
u8Dyn[dynKey] = "dyn-parent";
const u8DynPar: number = u8Dyn.parent as any;
void u8DynPar;

// 4. Stats and BigIntStats cached Date accessors + setter
function setAtime(s: any) { s.atime = "custom-atime"; }
function setBirthtime(s: any) { s.birthtime = "custom-birthtime"; }
const st: any = statSync("/etc/hosts");
st.mtime.tag = new Tag();
const stTag: any = st.mtime.tag;
if (stTag instanceof Tag) { const badStDate: string = stTag as any; void badStDate; }
setAtime(st);
const badStSet: Date = st.atime;
void badStSet;

const big: any = statSync("/etc/hosts", { bigint: true });
big.ctime.tag = new Tag();
const bigTag: any = big.ctime.tag;
if (bigTag instanceof Tag) { const badBigDate: string = bigTag as any; void badBigDate; }
setBirthtime(big);
const badBigSet: Date = big.birthtime;
void badBigSet;

// 5. ChildProcess shared Error across multiple "error" listeners + undefined .pid on ENOENT
const ch = spawn("/nonexistent_touchstone_audit_xyz");
ch.on("error", (e: any) => { e.tag = new Tag(); });
ch.on("error", (e: any) => {
  if (e.tag instanceof Tag) {
    const badSharedErr: string = e.tag;
    void badSharedErr;
  }
});
console.log(ch.pid, u8DynPar, badStSet, badBigSet);
// in part: 15:17, 16:17, 20:22, 22:22, 22:36, 24:20, 28:17, 33:21, 38:23, 46:21, 57:26, 84:18, 93:7, 93:12, 94:1, 95:1, 101:13
