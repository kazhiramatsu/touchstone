"""linux.py GARNET: what garnet's runtime needs to compile on Linux, for a measurement there (a copy, nothing for garnet itself):
the sampling profiler, which is macOS's own, is left out, and a thread's stack is asked for in glibc's way."""
import re, sys
p = sys.argv[1] + "/runtime/ts_rt.c"
s = open(p).read()
a = s.index("#include <mach/mach.h>\n#include <mach-o/dyld.h>\n#include <dlfcn.h>\n#include <pthread.h>\n")
e = s.index("static void prof_pc_dump_child(void){", a); e = s.index("\n}\n", e) + 3
stub = '''#ifndef __APPLE__
#include <dlfcn.h>
#include <pthread.h>
static void* g_prof_pcs;
static void prof_pc_init(void){ (void)g_prof_pcs; }
static void prof_pc_fork_child(void){}
static void prof_pc_dump_child(void){}
static inline void* pthread_get_stackaddr_np(pthread_t t){ pthread_attr_t a; void* lo = 0; size_t n = 0; if (pthread_getattr_np(t, &a) == 0){ pthread_attr_getstack(&a, &lo, &n); pthread_attr_destroy(&a); } return (char*)lo + n; }
static inline size_t pthread_get_stacksize_np(pthread_t t){ pthread_attr_t a; void* lo = 0; size_t n = 0; if (pthread_getattr_np(t, &a) == 0){ pthread_attr_getstack(&a, &lo, &n); pthread_attr_destroy(&a); } return n; }
#else
'''
s = s[:a] + stub + s[a:e] + "#endif\n" + s[e:]
if not s.startswith("#define _GNU_SOURCE"): s = "#ifndef _GNU_SOURCE\n#define _GNU_SOURCE 1\n#endif\n#include <stdarg.h>\n" + s
open(p, "w").write(s)
