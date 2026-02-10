/**
 * Results reporter for linter
 */

import pc from 'picocolors';
import type { LinterResult, Violation } from './types.js';

/**
 * Format violations for console output
 */
export function formatViolations(violations: Violation[]): string {
  if (violations.length === 0) {
    return pc.green('✓ No violations found');
  }

  // Group violations by file
  const byFile = new Map<string, Violation[]>();
  for (const violation of violations) {
    const fileViolations = byFile.get(violation.file) || [];
    fileViolations.push(violation);
    byFile.set(violation.file, fileViolations);
  }

  const output: string[] = [];

  for (const [file, fileViolations] of byFile.entries()) {
    output.push(pc.bold(`\n${file}`));

    for (const violation of fileViolations) {
      const icon = violation.severity === 'error' ? pc.red('✖') : pc.yellow('⚠');
      const location = `${violation.line}${violation.column ? `:${violation.column}` : ''}`;
      const ruleId = pc.dim(`[${violation.rule}]`);

      output.push(
        `  ${icon} ${pc.dim(location)} ${violation.message} ${ruleId}`
      );

      if (violation.snippet) {
        output.push(pc.dim(`    ${violation.snippet}`));
      }
    }
  }

  return output.join('\n');
}

/**
 * Format summary statistics
 */
export function formatSummary(result: LinterResult): string {
  const lines: string[] = [];

  lines.push('');
  lines.push(pc.bold('Summary:'));
  lines.push(`  Files checked: ${result.filesChecked}`);

  if (result.errors > 0) {
    lines.push(pc.red(`  Errors: ${result.errors}`));
  }

  if (result.warnings > 0) {
    lines.push(pc.yellow(`  Warnings: ${result.warnings}`));
  }

  if (result.passed) {
    lines.push('');
    lines.push(pc.green('✓ All checks passed!'));
  } else {
    lines.push('');
    if (result.errors > 0) {
      lines.push(pc.red('✖ Linting failed with errors'));
    } else {
      lines.push(pc.yellow('⚠ Linting completed with warnings'));
    }
  }

  return lines.join('\n');
}

/**
 * Print full report to console
 */
export function printReport(result: LinterResult): void {
  console.log(formatViolations(result.violations));
  console.log(formatSummary(result));
}
