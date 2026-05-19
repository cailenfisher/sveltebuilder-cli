import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { parse, stringify } from 'smol-toml';

interface DbConfig {
  schema_paths?: string[];
  [key: string]: unknown;
}

interface TomlConfig {
  db?: DbConfig;
  [key: string]: unknown;
}

function getProjectRoot(): string {
  return process.env['INIT_CWD'] ?? process.cwd();
}

function getConfigPath(): string {
  return path.join(getProjectRoot(), 'supabase', 'config.toml');
}

async function readConfig(): Promise<TomlConfig> {
  const configPath = getConfigPath();
  if (!existsSync(configPath)) {
    throw new Error(
      `supabase/config.toml not found at ${configPath}. ` +
        `Please ensure you are in a Supabase project root.`
    );
  }
  const content = await readFile(configPath, 'utf-8');
  return parse(content) as unknown as TomlConfig;
}

export async function writeSchemaPaths(schemaPaths: string[]): Promise<void> {
  const configPath = getConfigPath();
  const config = await readConfig();

  if (!config.db) {
    config.db = {};
  }

  const existing: string[] = Array.isArray(config.db.schema_paths)
    ? (config.db.schema_paths as string[])
    : [];
  const preserved = existing.filter((p) => !p.includes('supabase/schemas/'));

  config.db.schema_paths = [...preserved, ...schemaPaths];

  const toml = stringify(config as Record<string, unknown>);
  await writeFile(configPath, toml, 'utf-8');
}
