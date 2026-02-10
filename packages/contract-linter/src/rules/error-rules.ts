/**
 * Error contract rules
 */

import type { Rule, Violation } from '../types.js';

/**
 * Rule: Error responses should use errorToResponse
 */
export const standardErrorResponseRule: Rule = {
  id: 'error/standard-response',
  contract: 'error',
  description: 'Error responses should use errorToResponse or framework adapters',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check if file is an error handler or route
    const isErrorHandler = /error.*handler|middleware/i.test(filePath) ||
                          /\.send\(|\.json\(|reply\.send\(/g.test(content);

    if (!isErrorHandler) return violations;

    // Check for manual error response construction
    const manualErrorPattern = /\.(send|json)\(\s*\{\s*error\s*:/g;
    const hasErrorToResponse = /errorToResponse|createExpressErrorHandler|createFastifyErrorHandler/.test(content);

    if (manualErrorPattern.test(content) && !hasErrorToResponse) {
      violations.push({
        contract: 'error',
        rule: 'error/standard-response',
        severity: 'warning',
        message: 'Use errorToResponse() or framework error handlers instead of manual error objects',
        file: filePath,
        line: 1,
        snippet: 'Manual error response detected',
      });
    }

    return violations;
  },
};

/**
 * Rule: Should use StandardError classes
 */
export const standardErrorClassesRule: Rule = {
  id: 'error/standard-classes',
  contract: 'error',
  description: 'Should use StandardError classes (NotFoundError, ValidationError, etc.)',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check for throwing generic Error with HTTP-like messages
    const lines = content.split('\n');
    const httpErrorPattern = /throw\s+new\s+Error\(['"](?:not found|unauthorized|forbidden|conflict)/i;

    lines.forEach((line, index) => {
      if (httpErrorPattern.test(line)) {
        violations.push({
          contract: 'error',
          rule: 'error/standard-classes',
          severity: 'warning',
          message: 'Use StandardError classes (NotFoundError, AuthenticationError, etc.) instead of generic Error',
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
 * Rule: Error responses should include request correlation ID
 */
export const correlationIdRule: Rule = {
  id: 'error/correlation-id',
  contract: 'error',
  description: 'Error responses should include request correlation ID',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check if file is an error handler
    const isErrorHandler = /setErrorHandler|errorHandler|error.*middleware/i.test(content);
    if (!isErrorHandler) return violations;

    // Check for correlation ID usage
    const hasCorrelationId = /requestId|correlationId|x-request-id/i.test(content);
    const hasErrorHandlerSetup = /setErrorHandler|use.*errorHandler/.test(content);

    if (hasErrorHandlerSetup && !hasCorrelationId) {
      violations.push({
        contract: 'error',
        rule: 'error/correlation-id',
        severity: 'warning',
        message: 'Error handler should include request correlation ID for tracing',
        file: filePath,
        line: 1,
        snippet: 'Missing correlation ID in error handler',
      });
    }

    return violations;
  },
};

/**
 * All error contract rules
 */
export const errorRules: Rule[] = [
  standardErrorResponseRule,
  standardErrorClassesRule,
  correlationIdRule,
];
