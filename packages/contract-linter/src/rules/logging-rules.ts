/**
 * Logging contract rules
 */

import type { Rule, Violation } from '../types.js';

/**
 * Rule: Should use structured logging with context objects
 */
export const structuredLoggingRule: Rule = {
  id: 'logging/structured',
  contract: 'logging',
  description: 'Logging should use structured format with context objects',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check for console.log usage (unstructured logging)
    const lines = content.split('\n');
    const consoleLogPattern = /console\.(log|info|warn|error|debug)\(/;

    lines.forEach((line, index) => {
      if (consoleLogPattern.test(line)) {
        // Allow console.log in test files
        if (/\.test\.|\.spec\.|test-utils|__tests__/.test(filePath)) {
          return;
        }

        violations.push({
          contract: 'logging',
          rule: 'logging/structured',
          severity: 'warning',
          message: 'Use structured logger (logger.info/warn/error) instead of console.log',
          file: filePath,
          line: index + 1,
          snippet: line.trim(),
        });
      }
    });

    return violations;
  },
};

/**
 * Rule: Logger should include correlation IDs
 */
export const loggerCorrelationRule: Rule = {
  id: 'logging/correlation',
  contract: 'logging',
  description: 'Logger should support correlation IDs for request tracing',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check if file creates a logger
    const createsLogger = /createLogger|new.*Logger|getLogger/.test(content);
    if (!createsLogger) return violations;

    // Check for correlation ID support
    const hasCorrelationSupport = /correlationId|requestId|traceId/.test(content);

    if (!hasCorrelationSupport) {
      violations.push({
        contract: 'logging',
        rule: 'logging/correlation',
        severity: 'warning',
        message: 'Logger should support correlation IDs for distributed tracing',
        file: filePath,
        line: 1,
        snippet: 'Logger setup without correlation ID support',
      });
    }

    return violations;
  },
};

/**
 * Rule: Should use standard log levels
 */
export const standardLogLevelsRule: Rule = {
  id: 'logging/standard-levels',
  contract: 'logging',
  description: 'Should use standard log levels (error, warn, info, debug)',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check for non-standard log level usage
    const lines = content.split('\n');
    const nonStandardPattern = /logger\.(trace|verbose|silly|fatal)\(/;

    lines.forEach((line, index) => {
      if (nonStandardPattern.test(line)) {
        violations.push({
          contract: 'logging',
          rule: 'logging/standard-levels',
          severity: 'warning',
          message: 'Use standard log levels: error, warn, info, debug (not trace, verbose, silly, fatal)',
          file: filePath,
          line: index + 1,
          snippet: line.trim(),
        });
      }
    });

    return violations;
  },
};

/**
 * All logging contract rules
 */
export const loggingRules: Rule[] = [
  structuredLoggingRule,
  loggerCorrelationRule,
  standardLogLevelsRule,
];
