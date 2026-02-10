/**
 * Configuration contract rules
 */

import type { Rule, Violation } from '../types.js';

/**
 * Rule: Environment variables must use SCREAMING_SNAKE_CASE
 */
export const envVarNamingRule: Rule = {
  id: 'config/env-var-naming',
  contract: 'config',
  description: 'Environment variable names must use SCREAMING_SNAKE_CASE',
  severity: 'error',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Match process.env.VARIABLE_NAME or env.VARIABLE_NAME
    const envVarPattern = /(?:process\.env\.|env\.)([a-zA-Z_][a-zA-Z0-9_]*)/g;
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      let match;
      while ((match = envVarPattern.exec(line)) !== null) {
        const varName = match[1];

        // Check if variable name is SCREAMING_SNAKE_CASE
        if (!/^[A-Z][A-Z0-9_]*$/.test(varName)) {
          violations.push({
            contract: 'config',
            rule: 'config/env-var-naming',
            severity: 'error',
            message: `Environment variable "${varName}" must use SCREAMING_SNAKE_CASE`,
            file: filePath,
            line: index + 1,
            snippet: line.trim(),
          });
        }
      }
      // Reset regex state for next line
      envVarPattern.lastIndex = 0;
    });

    return violations;
  },
};

/**
 * Rule: Config validation should use Zod
 */
export const zodValidationRule: Rule = {
  id: 'config/zod-validation',
  contract: 'config',
  description: 'Configuration validation should use Zod schemas',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check if file looks like a config file
    const isConfigFile = /config|configuration/i.test(filePath);
    if (!isConfigFile) return violations;

    // Check if using process.env but not importing Zod
    const hasProcessEnv = /process\.env\./g.test(content);
    const hasZodImport = /from ['"]zod['"]/.test(content) ||
                        /from ['"]@AustinOrphan\/config['"]/.test(content);

    if (hasProcessEnv && !hasZodImport) {
      violations.push({
        contract: 'config',
        rule: 'config/zod-validation',
        severity: 'warning',
        message: 'Config file should use Zod for validation (import from "zod" or "@AustinOrphan/config")',
        file: filePath,
        line: 1,
        snippet: 'Missing Zod import',
      });
    }

    return violations;
  },
};

/**
 * Rule: Config should have TypeScript types
 */
export const typeInferenceRule: Rule = {
  id: 'config/type-inference',
  contract: 'config',
  description: 'Config should export TypeScript types inferred from schemas',
  severity: 'warning',
  check: (content: string, filePath: string): Violation[] => {
    const violations: Violation[] = [];

    // Check if file looks like a config file
    const isConfigFile = /config|configuration/i.test(filePath);
    if (!isConfigFile) return violations;

    // Check if using z.object but not exporting inferred type
    const hasZodSchema = /z\.object\(/.test(content);
    const hasTypeExport = /export\s+type\s+\w+Config\s*=/.test(content);

    if (hasZodSchema && !hasTypeExport) {
      violations.push({
        contract: 'config',
        rule: 'config/type-inference',
        severity: 'warning',
        message: 'Config should export TypeScript type (e.g., "export type AppConfig = z.infer<typeof schema>")',
        file: filePath,
        line: 1,
        snippet: 'Missing type export',
      });
    }

    return violations;
  },
};

/**
 * All config contract rules
 */
export const configRules: Rule[] = [
  envVarNamingRule,
  zodValidationRule,
  typeInferenceRule,
];
