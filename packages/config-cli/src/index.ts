#!/usr/bin/env node

/**
 * @AustinOrphan/config-cli
 *
 * CLI tool for generating type-safe configuration schemas
 * based on the backend contracts specification.
 */

import { runPrompts } from './prompts.js';
import { generateConfigFile } from './generators/config-generator.js';
import { generateTestFile } from './generators/test-generator.js';
import * as fs from 'fs';
import * as path from 'path';
import pc from 'picocolors';

async function main() {
  console.log(pc.cyan('\n✨ @AustinOrphan/config-cli\n'));
  console.log(pc.dim('Generate type-safe configuration with Zod validation\n'));

  try {
    // Run interactive prompts
    const answers = await runPrompts();

    if (!answers) {
      console.log(pc.yellow('\n❌ Operation cancelled'));
      process.exit(0);
    }

    // Determine output paths
    const configPath = answers.configPath || (
      answers.framework === 'express'
        ? 'server/config.ts'
        : 'packages/api-server/src/config.ts'
    );

    const testPath = answers.testPath || 'tests/contract/config-contract.test.ts';

    // Check if files already exist
    if (fs.existsSync(configPath)) {
      console.log(pc.yellow(`\n⚠️  Warning: ${configPath} already exists`));
      const { default: prompts } = await import('prompts');
      const { overwrite } = await prompts({
        type: 'confirm',
        name: 'overwrite',
        message: 'Overwrite existing file?',
        initial: false
      });

      if (!overwrite) {
        console.log(pc.yellow('❌ Operation cancelled'));
        process.exit(0);
      }
    }

    // Generate config file
    console.log(pc.blue('\n📝 Generating configuration file...'));
    const configContent = generateConfigFile(answers);

    // Ensure directory exists
    const configDir = path.dirname(configPath);
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }

    fs.writeFileSync(configPath, configContent, 'utf-8');
    console.log(pc.green(`✅ Created: ${configPath}`));

    // Generate test file
    if (answers.includeTests) {
      console.log(pc.blue('\n🧪 Generating contract tests...'));
      const testContent = generateTestFile(answers);

      // Ensure directory exists
      const testDir = path.dirname(testPath);
      if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
      }

      fs.writeFileSync(testPath, testContent, 'utf-8');
      console.log(pc.green(`✅ Created: ${testPath}`));
    }

    // Success message
    console.log(pc.green('\n✨ Configuration generated successfully!\n'));
    console.log(pc.dim('Next steps:'));
    console.log(pc.dim(`  1. Review ${configPath}`));
    console.log(pc.dim(`  2. Update environment variables mapping`));
    if (answers.includeTests) {
      console.log(pc.dim(`  3. Run contract tests: npm test ${testPath}`));
    }
    console.log(pc.dim(`  4. Use in your app: import { initializeConfig } from './${configPath.replace('.ts', '.js')}'`));
    console.log();

  } catch (error) {
    console.error(pc.red('\n❌ Error:'), error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();
