/**
 * Main linter engine
 */

import { glob } from 'glob';
import * as fs from 'fs/promises';
import * as path from 'path';
import type { LinterConfig, LinterResult, Rule, Violation } from './types.js';
import { configRules } from './rules/config-rules.js';
import { errorRules } from './rules/error-rules.js';
import { loggingRules } from './rules/logging-rules.js';

/**
 * All available rules
 */
const allRules: Rule[] = [...configRules, ...errorRules, ...loggingRules];

/**
 * Default linter configuration
 */
const defaultConfig: LinterConfig = {
  include: ['**/*.ts', '**/*.js'],
  exclude: ['**/node_modules/**', '**/dist/**', '**/*.test.ts', '**/*.spec.ts'],
  disabledRules: [],
  strict: false,
};

/**
 * Run contract linter on files
 */
export async function lint(
  directory: string,
  config: LinterConfig = {}
): Promise<LinterResult> {
  const finalConfig = { ...defaultConfig, ...config };

  // Find files to lint
  const files = await findFiles(directory, finalConfig);

  // Active rules (not disabled)
  const activeRules = allRules.filter(
    (rule) => !finalConfig.disabledRules?.includes(rule.id)
  );

  // Check each file
  const allViolations: Violation[] = [];

  for (const file of files) {
    const content = await fs.readFile(file, 'utf-8');
    const relativePath = path.relative(directory, file);

    // Run all active rules on this file
    for (const rule of activeRules) {
      const violations = rule.check(content, relativePath);
      allViolations.push(...violations);
    }
  }

  // Calculate results
  const errors = allViolations.filter((v) => v.severity === 'error').length;
  const warnings = allViolations.filter((v) => v.severity === 'warning').length;

  // Pass if no errors (or no errors + warnings in strict mode)
  const passed = finalConfig.strict ? errors === 0 && warnings === 0 : errors === 0;

  return {
    filesChecked: files.length,
    violations: allViolations,
    errors,
    warnings,
    passed,
  };
}

/**
 * Find files to lint based on include/exclude patterns
 */
async function findFiles(
  directory: string,
  config: LinterConfig
): Promise<string[]> {
  const { include = [], exclude = [] } = config;

  const allFiles: Set<string> = new Set();

  // Find files matching include patterns
  for (const pattern of include) {
    const matches = await glob(pattern, {
      cwd: directory,
      absolute: true,
      ignore: exclude,
    });
    matches.forEach((file) => allFiles.add(file));
  }

  return Array.from(allFiles).sort();
}

/**
 * Get all available rules
 */
export function getRules(): Rule[] {
  return [...allRules];
}

/**
 * Get rules by contract
 */
export function getRulesByContract(
  contract: 'config' | 'error' | 'logging'
): Rule[] {
  return allRules.filter((rule) => rule.contract === contract);
}
