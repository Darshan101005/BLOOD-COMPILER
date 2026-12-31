#include <process.h>
#include <stdlib.h>
#include <string.h>

int main(int argc, char **argv) {
    const char *zig = getenv("RUNBLOOD_ZIG");
    if (!zig || argc > 4090) return 1;
    const char *args[4096];
    int linker = strstr(argv[0], "wasm-ld") != NULL;
    args[0] = zig;
    args[1] = linker ? "wasm-ld" : "cc";
    int count = 2;
    for (int i = 1; i < argc; i++) {
        if (!strcmp(argv[i], "--")) continue;
        args[count++] = !strcmp(argv[i], "--target=wasm32-unknown-unknown") ? "--target=wasm32-freestanding" : argv[i];
    }
    if (linker) {
        args[count++] = "--max-memory=1073741824";
        args[count++] = "--allow-undefined";
    }
    args[count] = NULL;
    return _spawnv(_P_WAIT, zig, args);
}
