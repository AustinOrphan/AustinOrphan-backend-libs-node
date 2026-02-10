#!/usr/bin/env node
/**
 * CLI for contract linter
 */

import { lint } from './linter.js';
import { printReport } from './reporter.js';
import type { LinterConfig } from './types.js';
import pc from 'picocolors';

/**
 * Parse command line arguments
 */
function parseArgs(): { directory: string; config: LinterConfig } {
  const args = process.argv.slice(2);

  let directory = process.cwd();
  const config: LinterConfig = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }

    if (arg === '--strict') {
      config.strict = true;
      continue;
    }

    if (arg === '--disable') {
      const rules = args[++i]?.split(',') || [];
      config.disabledRules = rules;
      continue;
    }

    if (arg === '--include') {
      const patterns = args[++i]?.split(',') || [];
      config.include = patterns;
      continue;
    }

    if (arg === '--exclude') {
      const patterns = args[++i]?.split(',') || [];
      config.exclude = [...(config.exclude || []), ...patterns];
      continue;
    }

    // Positional argument (directory)
    if (!arg.startsWith('-')) {
      directory = arg;
    }
  }

  return { directory, config };
}

/**
 * Print CLI help
 */
function printHelp(): void {
  console.log(`
${pc.cyan('@AustinOrphan/contract-linter')}

Lint your codebase for backend contract compliance

${pc.bold('USAGE:')}
  contract-lint [directory] [options]

${pc.bold('OPTIONS:')}
  --strict                Treat warnings as errors
  --disable <rules>       Comma-separated list of rules to disable
  --include <patterns>    Comma-separated glob patterns to include
  --exclude <patterns>    Comma-separated glob patterns to exclude
  -h, --help             Show this help message

${pc.bold('EXAMPLES:')}
  contract-lint
  contract-lint src/
  contract-lint --strict
  contract-lint --disable config/env-var-naming,logging/structured
  contract-lint --include "src/**/*.ts" --exclude "**/*.test.ts"

${pc.bold('EXIT CODES:')}
  0   No violations (or only warnings in non-strict mode)
  1   Violations found
  2   Error running linter

${pc.bold('RULES:')}
  ${pc.dim('Config Contract:')}
    config/env-var-naming    Environment variables must use SCREAMING_SNAKE_CASE
    config/zod-validation    Config should use Zod for validation
    config/type-inference    Config should export TypeScript types

  ${pc.dim('Error Contract:')}
    error/standard-response  Use errorToResponse() for error responses
    error/standard-classes   Use StandardError classes (NotFoundError, etc.)
    error/correlation-id     Error responses should include correlation IDs

  ${pc.dim('Logging Contract:')}
    logging/structured       Use structured logging with context objects
    logging/correlation      Logger should support correlation IDs
    logging/standard-levels  Use standard log levels (error, warn, info, debug)
`);
}

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  console.log(pc.cyan('\n✨ @AustinOrphan/contract-linter\n'));

  try {
    const { directory, config } = parseArgs();

    console.log(pc.dim(`Linting directory: ${directory}\n`));

    // Run linter
    const result = await lint(directory, config);

    // Print results
    printReport(result);

    // Exit with appropriate code
    process.exit(result.passed ? 0 : 1);
  } catch (error) {
    console.error(pc.red('\n✖ Error running linter:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(2);
  }
}

main();
