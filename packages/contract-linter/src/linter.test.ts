/**
 * Tests for the contract linter
 */

import { describe, it, expect } from 'vitest';
import { configRules, envVarNamingRule, zodValidationRule, typeInferenceRule } from './rules/config-rules.js';
import { errorRules, standardErrorResponseRule, standardErrorClassesRule } from './rules/error-rules.js';
import { loggingRules, structuredLoggingRule, standardLogLevelsRule } from './rules/logging-rules.js';
import { formatSummary, formatViolations } from './reporter.js';
import type { LinterResult } from './types.js';

// ─── Config Rules ────────────────────────────────────────────────────────────

describe('config/env-var-naming', () => {
  it('should pass for SCREAMING_SNAKE_CASE names', () => {
    const code = `const url = process.env.DATABASE_URL;`;
    const violations = envVarNamingRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(0);
  });

  it('should fail for camelCase env var names', () => {
    const code = `const url = process.env.databaseUrl;`;
    const violations = envVarNamingRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].rule).toBe('config/env-var-naming');
    expect(violations[0].message).toContain('databaseUrl');
  });

  it('should fail for mixed case names', () => {
    const code = `const port = process.env.Port;`;
    const violations = envVarNamingRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].message).toContain('Port');
  });

  it('should pass for multiple valid env vars', () => {
    const code = `
      const url = process.env.DATABASE_URL;
      const port = process.env.PORT;
      const env = process.env.NODE_ENV;
    `;
    const violations = envVarNamingRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(0);
  });

  it('should catch violations across multiple lines', () => {
    const code = `
      const url = process.env.DATABASE_URL;
      const port = process.env.serverPort;
      const env = process.env.NODE_ENV;
    `;
    const violations = envVarNamingRule.check(code, 'config.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].line).toBe(3);
  });

  it('should detect violations using env. shorthand', () => {
    const code = `const secret = env.jwtSecret;`;
    const violations = envVarNamingRule.check(code, 'config.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].message).toContain('jwtSecret');
  });
});

describe('config/zod-validation', () => {
  it('should pass for config with Zod import', () => {
    const code = `
      import { z } from 'zod';
      const port = process.env.PORT;
    `;
    const violations = zodValidationRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(0);
  });

  it('should warn for config without Zod', () => {
    const code = `const port = process.env.PORT;`;
    const violations = zodValidationRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].severity).toBe('warning');
  });

  it('should pass when using @AustinOrphan/config', () => {
    const code = `
      import { loadConfig, z } from '@AustinOrphan/config';
      const port = process.env.PORT;
    `;
    const violations = zodValidationRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(0);
  });

  it('should not flag non-config files', () => {
    const code = `const port = process.env.PORT;`;
    const violations = zodValidationRule.check(code, 'server/middleware.ts');
    expect(violations).toHaveLength(0);
  });
});

describe('config/type-inference', () => {
  it('should pass when exporting AppConfig type', () => {
    const code = `
      const schema = z.object({ port: z.number() });
      export type AppConfig = z.infer<typeof schema>;
    `;
    const violations = typeInferenceRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(0);
  });

  it('should warn when schema exists but no type export', () => {
    const code = `const schema = z.object({ port: z.number() });`;
    const violations = typeInferenceRule.check(code, 'server/config.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].severity).toBe('warning');
  });

  it('should not flag non-config files', () => {
    const code = `const schema = z.object({ port: z.number() });`;
    const violations = typeInferenceRule.check(code, 'server/validation.ts');
    expect(violations).toHaveLength(0);
  });
});

// ─── Error Rules ─────────────────────────────────────────────────────────────

describe('error/standard-response', () => {
  it('should pass for code using errorToResponse', () => {
    const code = `
      const response = errorToResponse(error, requestId, path, method);
      reply.send(response);
    `;
    const violations = standardErrorResponseRule.check(code, 'error-handler.ts');
    expect(violations).toHaveLength(0);
  });

  it('should pass for code using createFastifyErrorHandler', () => {
    const code = `
      app.setErrorHandler(createFastifyErrorHandler({ includeStack: false }));
    `;
    const violations = standardErrorResponseRule.check(code, 'app.ts');
    expect(violations).toHaveLength(0);
  });

  it('should pass for code using createExpressErrorHandler', () => {
    const code = `
      app.use(createExpressErrorHandler());
      reply.send({ error: 'handled' });
    `;
    const violations = standardErrorResponseRule.check(code, 'app.ts');
    expect(violations).toHaveLength(0);
  });
});

describe('error/standard-classes', () => {
  it('should pass for StandardError class usage', () => {
    const code = `throw new NotFoundError('User not found');`;
    const violations = standardErrorClassesRule.check(code, 'users.ts');
    expect(violations).toHaveLength(0);
  });

  it('should warn for generic Error with HTTP semantics', () => {
    const code = `throw new Error('not found: user does not exist');`;
    const violations = standardErrorClassesRule.check(code, 'users.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].severity).toBe('warning');
  });

  it('should warn for unauthorized generic Error', () => {
    const code = `throw new Error('unauthorized access');`;
    const violations = standardErrorClassesRule.check(code, 'auth.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].message).toContain('NotFoundError');
  });

  it('should pass for non-HTTP generic Errors', () => {
    const code = `throw new Error('failed to parse JSON');`;
    const violations = standardErrorClassesRule.check(code, 'utils.ts');
    expect(violations).toHaveLength(0);
  });
});

// ─── Logging Rules ───────────────────────────────────────────────────────────

describe('logging/structured', () => {
  it('should pass for structured logger usage', () => {
    const code = `logger.info('Server started', { port: 3000 });`;
    const violations = structuredLoggingRule.check(code, 'server.ts');
    expect(violations).toHaveLength(0);
  });

  it('should warn for console.log in production code', () => {
    const code = `console.log('Server started');`;
    const violations = structuredLoggingRule.check(code, 'server.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].severity).toBe('warning');
  });

  it('should allow console.log in test files', () => {
    const code = `console.log('debug output');`;
    const violations = structuredLoggingRule.check(code, 'server.test.ts');
    expect(violations).toHaveLength(0);
  });

  it('should warn for console.error in production code', () => {
    const code = `console.error('Something went wrong', error);`;
    const violations = structuredLoggingRule.check(code, 'middleware.ts');
    expect(violations).toHaveLength(1);
  });
});

describe('logging/standard-levels', () => {
  it('should pass for standard log levels', () => {
    const code = `
      logger.info('Info message');
      logger.warn('Warning message');
      logger.error('Error message');
      logger.debug('Debug message');
    `;
    const violations = standardLogLevelsRule.check(code, 'app.ts');
    expect(violations).toHaveLength(0);
  });

  it('should warn for logger.verbose', () => {
    const code = `logger.verbose('Verbose message');`;
    const violations = standardLogLevelsRule.check(code, 'app.ts');
    expect(violations).toHaveLength(1);
    expect(violations[0].message).toContain('standard log levels');
  });

  it('should warn for logger.trace', () => {
    const code = `logger.trace('Trace message');`;
    const violations = standardLogLevelsRule.check(code, 'app.ts');
    expect(violations).toHaveLength(1);
  });

  it('should warn for logger.fatal', () => {
    const code = `logger.fatal('Fatal error');`;
    const violations = standardLogLevelsRule.check(code, 'app.ts');
    expect(violations).toHaveLength(1);
  });
});

// ─── Rule Sets ───────────────────────────────────────────────────────────────

describe('rule sets', () => {
  it('should export 3 config rules', () => {
    expect(configRules).toHaveLength(3);
    const ids = configRules.map(r => r.id);
    expect(ids).toContain('config/env-var-naming');
    expect(ids).toContain('config/zod-validation');
    expect(ids).toContain('config/type-inference');
  });

  it('should export 3 error rules', () => {
    expect(errorRules).toHaveLength(3);
    const ids = errorRules.map(r => r.id);
    expect(ids).toContain('error/standard-response');
    expect(ids).toContain('error/standard-classes');
    expect(ids).toContain('error/correlation-id');
  });

  it('should export 3 logging rules', () => {
    expect(loggingRules).toHaveLength(3);
    const ids = loggingRules.map(r => r.id);
    expect(ids).toContain('logging/structured');
    expect(ids).toContain('logging/correlation');
    expect(ids).toContain('logging/standard-levels');
  });
});

// ─── Reporter ────────────────────────────────────────────────────────────────

describe('reporter', () => {
  it('should return green message when no violations', () => {
    const result = formatViolations([]);
    expect(result).toContain('No violations found');
  });

  it('should group violations by file', () => {
    const violations = [
      {
        contract: 'config' as const,
        rule: 'config/env-var-naming',
        severity: 'error' as const,
        message: 'Bad name',
        file: 'src/config.ts',
        line: 5,
      },
      {
        contract: 'logging' as const,
        rule: 'logging/structured',
        severity: 'warning' as const,
        message: 'Use structured logging',
        file: 'src/app.ts',
        line: 12,
      },
    ];
    const output = formatViolations(violations);
    expect(output).toContain('src/config.ts');
    expect(output).toContain('src/app.ts');
  });

  it('should show correct summary counts', () => {
    const result: LinterResult = {
      filesChecked: 10,
      violations: [],
      errors: 2,
      warnings: 3,
      passed: false,
    };
    const summary = formatSummary(result);
    expect(summary).toContain('10');
    expect(summary).toContain('2');
    expect(summary).toContain('3');
  });

  it('should show passed message when no errors', () => {
    const result: LinterResult = {
      filesChecked: 5,
      violations: [],
      errors: 0,
      warnings: 0,
      passed: true,
    };
    const summary = formatSummary(result);
    expect(summary).toContain('passed');
  });
});
