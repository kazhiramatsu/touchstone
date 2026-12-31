"""num_check.py GARNET: the runtime's header with a test where a value is taken out of its box as a number, for a build with
-DTS_MEASURE_NUM_CHECK (a measurement: what fails the test goes on as before). With -DTS_MEASURE_NUM_COUNT it also says how often it fails."""
import sys
p = sys.argv[1] + "/runtime/ts_rt.h"
s = open(p).read()
a = '''static inline double ts_to_num(tsv v) { TS_VALUE_CHECK_NOT_INT32(v, "ts_to_num of an integer slot's word"); uint64_t b = v ^ TS_NUM_XOR; double d; memcpy(&d, &b, 8); return d; }'''
assert s.count(a) == 1
b = '''#ifdef TS_MEASURE_NUM_CHECK
#include <stdio.h>
__attribute__((noinline, preserve_most, unused)) static double ts_measure_not_num(tsv v) {
  static volatile uint64_t seen; uint64_t n = ++seen;
#ifdef TS_MEASURE_NUM_COUNT
  if ((n & (n - 1)) == 0) { char t[96]; int k = snprintf(t, sizeof t, "NUMCHK %s %llu %llx\\n", __BASE_FILE__, (unsigned long long)n, (unsigned long long)v); if (k > 0) (void)!write(2, t, (size_t)k); }
#else
  (void)n;
#endif
  uint64_t b = v ^ TS_NUM_XOR; double d; memcpy(&d, &b, 8); return d;
}
static inline double ts_to_num(tsv v) { if (__builtin_expect(!ts_is_num(v), 0)) return ts_measure_not_num(v); uint64_t b = v ^ TS_NUM_XOR; double d; memcpy(&d, &b, 8); return d; }
#else
''' + a + "\n#endif"
s = s.replace(a, b)
if "#include <unistd.h>" not in s: s = s.replace("#ifdef TS_MEASURE_NUM_CHECK\n#include <stdio.h>", "#ifdef TS_MEASURE_NUM_CHECK\n#include <stdio.h>\n#include <unistd.h>")
open(p, "w").write(s)
