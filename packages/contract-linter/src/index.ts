/**
 * @AustinOrphan/contract-linter
 *
 * Linter for backend contract compliance
 */

export { lint, getRules, getRulesByContract } from './linter.js';
export { formatViolations, formatSummary, printReport } from './reporter.js';
export type {
  Violation,
  LinterConfig,
  LinterResult,
  Rule,
  Severity,
} from './types.js';

// Export individual rule arrays
export { configRules } from './rules/config-rules.js';
export { errorRules } from './rules/error-rules.js';
export { loggingRules } from './rules/logging-rules.js';
