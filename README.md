# @cailenfisher/sveltebuilder-cli

CLI orchestrator for the [SvelteBuilder](https://github.com/cailenfisher/SvelteBuilder) module ecosystem.

Each SvelteBuilder module (e.g. `@cailenfisher/sveltebuilder-locale`) copies SQL files into your project and writes a small JSON manifest describing its schemas and dependencies. This CLI reads those manifests, topologically sorts them, and rewrites `schema_paths` in your `supabase/config.toml` so Supabase migrations always run in the correct order.

## Installation

```sh
npm install -D @cailenfisher/sveltebuilder-cli
```

Or install globally:

```sh
npm install -g @cailenfisher/sveltebuilder-cli
```

## Usage

Run from your project root (the directory that contains `supabase/config.toml`):

```sh
sveltebuilder sync
```

This command:

1. Discovers all manifests at `supabase/schemas/_registry/*.json`
2. Topologically sorts them respecting `after` dependency declarations
3. Preserves any existing `schema_paths` entries that don't live under `supabase/schemas/` (treated as user-managed)
4. Rewrites `config.db.schema_paths` in `supabase/config.toml` with the resolved order

### Output

```
✓ Synced 4 schema paths from 3 packages.
```

If no manifests are found, the command exits cleanly with:

```
No SvelteBuilder schema manifests found.
```

## Manifest format

Each SvelteBuilder module writes a manifest to `supabase/schemas/_registry/<package-name>.json`:

```json
{
  "package": "@cailenfisher/sveltebuilder-locale",
  "schemas": ["supabase/schemas/locale.sql"],
  "after": ["@cailenfisher/sveltebuilder-auth"]
}
```

| Field     | Type       | Description                                                             |
| --------- | ---------- | ----------------------------------------------------------------------- |
| `package` | `string`   | The npm package name of the module                                      |
| `schemas` | `string[]` | Relative paths to SQL schema files, in the order they should be applied |
| `after`   | `string[]` | Other SvelteBuilder packages that must be loaded before this one        |

## Requirements

- Node.js 20+
- A Supabase project with `supabase/config.toml` at the project root

## Building from source

```sh
npm install
npm run build
```

Output is written to `dist/`.
