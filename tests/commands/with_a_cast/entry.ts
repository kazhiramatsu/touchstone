import { get } from "./kept.ts";
for (const k of ["kept", "none", "other"]) try { console.log(get(k)?.text); } catch (e) { console.log((e as Error).name); }
