#include <stdio.h>
#include <stdlib.h>
int main(int n, char **v) { double *a = malloc(8000), s = 0; long r = n > 1 ? atol(v[1]) : 1; for (int i = 0; i < 1000; i++) a[i] = i * 0.5; for (long k = 0; k < r; k++) for (int i = 0; i < 1000; i++) s += a[i] * a[(i * 7 + k) % 1000]; printf("%f\n", s); return 0; }
