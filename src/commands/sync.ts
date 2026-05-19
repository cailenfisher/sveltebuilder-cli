import { discoverManifests } from '../lib/discover.js';
import { resolveOrder } from '../lib/resolve.js';
import { writeSchemaPaths } from '../lib/config.js';

function getProjectRoot(): string {
  return process.env['INIT_CWD'] ?? process.cwd();
}

export async function sync(): Promise<void> {
  const projectRoot = getProjectRoot();
  const manifests = await discoverManifests(projectRoot);

  if (manifests.length === 0) {
    console.log('No SvelteBuilder schema manifests found.');
    return;
  }

  const order = resolveOrder(manifests);
  const manifestMap = new Map(manifests.map((m) => [m.package, m]));
  const schemaPaths: string[] = [];
  for (const pkg of order) {
    schemaPaths.push(...manifestMap.get(pkg)!.schemas);
  }

  await writeSchemaPaths(schemaPaths);

  console.log(`✓ Synced ${schemaPaths.length} schema paths from ${manifests.length} packages.`);
}
