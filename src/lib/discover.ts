import { glob } from 'glob';
import { readFile } from 'fs/promises';
import path from 'path';

export interface SchemaManifest {
  package: string;
  schemas: string[];
  after: string[];
}

export async function discoverManifests(projectRoot: string): Promise<SchemaManifest[]> {
  const files = await glob('supabase/schemas/_registry/*.json', {
    cwd: projectRoot,
    absolute: true,
  });

  const manifests: SchemaManifest[] = [];
  for (const file of files) {
    const content = await readFile(file, 'utf-8');
    manifests.push(JSON.parse(content) as SchemaManifest);
  }

  return manifests;
}
