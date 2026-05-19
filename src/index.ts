import { Command } from 'commander';
import { sync } from './commands/sync.js';

const program = new Command();

program
  .name('sveltebuilder')
  .description('CLI orchestrator for the SvelteBuilder module ecosystem')
  .version('0.0.1');

program
  .command('sync')
  .description('Sync schema paths in supabase/config.toml from SvelteBuilder manifests')
  .action(async () => {
    try {
      await sync();
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program.parse();
