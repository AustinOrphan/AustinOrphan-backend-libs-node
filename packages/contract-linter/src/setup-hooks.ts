#!/usr/bin/env node
/**
 * Setup script for pre-commit hooks
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import pc from 'picocolors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupHooks(): Promise<void> {
  console.log(pc.cyan('\n🔧 Setting up contract linter pre-commit hook...\n'));

  // Find git hooks directory
  const gitDir = path.join(process.cwd(), '.git');
  if (!fs.existsSync(gitDir)) {
    console.error(pc.red('❌ Not a git repository'));
    console.error(pc.dim('   Run this command from the root of a git repository'));
    process.exit(1);
  }

  const hooksDir = path.join(gitDir, 'hooks');
  if (!fs.existsSync(hooksDir)) {
    fs.mkdirSync(hooksDir, { recursive: true });
  }

  // Copy pre-commit hook
  const sourceHook = path.join(__dirname, '..', 'hooks', 'pre-commit');
  const targetHook = path.join(hooksDir, 'pre-commit');

  if (fs.existsSync(targetHook)) {
    console.log(pc.yellow('⚠️  Pre-commit hook already exists'));

    // TODO: Add option to backup and replace
    console.log(pc.dim('   Skipping installation'));
    console.log(pc.dim(`   Existing hook: ${targetHook}`));
    console.log(pc.dim(`   New hook: ${sourceHook}`));
    console.log('');
    return;
  }

  fs.copyFileSync(sourceHook, targetHook);
  fs.chmodSync(targetHook, 0o755); // Make executable

  console.log(pc.green('✅ Pre-commit hook installed successfully!'));
  console.log(pc.dim(`   Location: ${targetHook}`));
  console.log('');
  console.log(pc.bold('Next steps:'));
  console.log(pc.dim('  1. The hook will run automatically before each commit'));
  console.log(pc.dim('  2. Use --no-verify to skip the hook: git commit --no-verify'));
  console.log(pc.dim('  3. Configure rules in package.json or .contractlintrc'));
  console.log('');
}

setupHooks().catch((error) => {
  console.error(pc.red('\n❌ Error setting up hooks:'));
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
