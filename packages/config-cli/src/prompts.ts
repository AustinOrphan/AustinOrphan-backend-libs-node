/**
 * Interactive prompts for configuration generation
 */

import prompts from 'prompts';

export interface ConfigAnswers {
  framework: 'express' | 'fastify' | 'other';
  projectName: string;
  variables: string[];
  includeTests: boolean;
  configPath?: string;
  testPath?: string;
}

export async function runPrompts(): Promise<ConfigAnswers | null> {
  const response = await prompts([
    {
      type: 'select',
      name: 'framework',
      message: 'Which framework are you using?',
      choices: [
        { title: 'Express', value: 'express' },
        { title: 'Fastify', value: 'fastify' },
        { title: 'Other', value: 'other' }
      ],
      initial: 0
    },
    {
      type: 'text',
      name: 'projectName',
      message: 'Project name (for service identifier):',
      initial: 'my-app',
      validate: (value: string) => value.length > 0 || 'Project name is required'
    },
    {
      type: 'multiselect',
      name: 'variables',
      message: 'Select configuration categories to include:',
      choices: [
        { title: 'Database', value: 'database', selected: true },
        { title: 'Server (port, env)', value: 'server', selected: true },
        { title: 'Authentication', value: 'auth', selected: true },
        { title: 'CORS', value: 'cors', selected: true },
        { title: 'Logging', value: 'logging', selected: true },
        { title: 'Rate Limiting', value: 'rateLimit', selected: false },
        { title: 'Security Headers', value: 'security', selected: false },
        { title: 'Email/SMTP', value: 'email', selected: false },
        { title: 'Storage/S3', value: 'storage', selected: false },
        { title: 'Redis/Cache', value: 'cache', selected: false }
      ],
      min: 1
    },
    {
      type: 'confirm',
      name: 'includeTests',
      message: 'Generate contract tests?',
      initial: true
    },
    {
      type: (prev) => prev ? 'text' : null,
      name: 'configPath',
      message: 'Config file path (leave empty for default):',
      initial: ''
    },
    {
      type: (prev, answers) => answers.includeTests ? 'text' : null,
      name: 'testPath',
      message: 'Test file path (leave empty for default):',
      initial: ''
    }
  ], {
    onCancel: () => {
      return null;
    }
  });

  if (!response.framework) {
    return null;
  }

  return response as ConfigAnswers;
}
