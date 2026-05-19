import type { SchemaManifest } from './discover.js';

export function resolveOrder(manifests: SchemaManifest[]): string[] {
  const manifestMap = new Map<string, SchemaManifest>();
  for (const m of manifests) {
    manifestMap.set(m.package, m);
  }

  for (const m of manifests) {
    for (const dep of m.after) {
      if (!manifestMap.has(dep)) {
        throw new Error(
          `Package "${m.package}" depends on "${dep}" but no manifest for "${dep}" was found.`
        );
      }
    }
  }

  // Iterative DFS topological sort with cycle detection.
  // States: 0 = unvisited, 1 = in-stack, 2 = done
  const state = new Map<string, 0 | 1 | 2>();
  for (const pkg of manifestMap.keys()) {
    state.set(pkg, 0);
  }

  const result: string[] = [];

  for (const startPkg of manifestMap.keys()) {
    if (state.get(startPkg) !== 0) continue;

    const stack: Array<{ pkg: string; depIndex: number }> = [{ pkg: startPkg, depIndex: 0 }];
    state.set(startPkg, 1);

    while (stack.length > 0) {
      const frame = stack[stack.length - 1]!;
      const deps = manifestMap.get(frame.pkg)!.after;

      if (frame.depIndex < deps.length) {
        const dep = deps[frame.depIndex]!;
        frame.depIndex++;

        const depState = state.get(dep);
        if (depState === 1) {
          throw new Error(`Cycle detected involving package "${dep}".`);
        }
        if (depState === 0) {
          state.set(dep, 1);
          stack.push({ pkg: dep, depIndex: 0 });
        }
      } else {
        stack.pop();
        state.set(frame.pkg, 2);
        result.push(frame.pkg);
      }
    }
  }

  return result;
}
