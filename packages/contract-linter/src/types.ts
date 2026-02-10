/**
 * Types for contract linter
 */

/**
 * Severity level for violations
 */
export type Severity = 'error' | 'warning';

/**
 * Contract violation found by linter
 */
export interface Violation {
  /** Contract that was violated */
  contract: 'config' | 'error' | 'logging';
  /** Rule that was violated */
  rule: string;
  /** Severity of the violation */
  severity: Severity;
  /** Description of the violation */
  message: string;
  /** File where violation was found */
  file: string;
  /** Line number (1-indexed) */
  line: number;
  /** Column number (1-indexed) */
  column?: number;
  /** Code snippet showing the violation */
  snippet?: string;
}

/**
 * Linter configuration options
 */
export interface LinterConfig {
  /** Patterns to include (glob patterns) */
  include?: string[];
  /** Patterns to exclude (glob patterns) */
  exclude?: string[];
  /** Rules to disable */
  disabledRules?: string[];
  /** Treat warnings as errors */
  strict?: boolean;
}

/**
 * Linter results
 */
export interface LinterResult {
  /** Total files checked */
  filesChecked: number;
  /** All violations found */
  violations: Violation[];
  /** Error count */
  errors: number;
  /** Warning count */
  warnings: number;
  /** Whether linting passed */
  passed: boolean;
}

/**
 * Rule definition
 */
export interface Rule {
  /** Unique rule ID */
  id: string;
  /** Contract this rule validates */
  contract: 'config' | 'error' | 'logging';
  /** Rule description */
  description: string;
  /** Default severity */
  severity: Severity;
  /** Check function */
  check: (fileContent: string, filePath: string) => Violation[];
}
