# Backend Contracts Migration Guide

How to adopt `@AustinOrphan/config`, `@AustinOrphan/errors`, and `@AustinOrphan/logger` in a new or existing Node.js backend project.

---

## Prerequisites

- Node.js 20+, TypeScript 5+
- Express 4/5 **or** Fastify 5
- Access to the `AustinOrphan-backend-libs-node` repo (for local `file:` installs)

---

## Step 1 — Install the Packages

```bash
npm install \
  @AustinOrphan/config \
  @AustinOrphan/errors \
  @AustinOrphan/logger
```

For local development:

```bash
npm install \
  @AustinOrphan/config@file:../AustinOrphan-backend-libs-node/packages/config \
  @AustinOrphan/errors@file:../AustinOrphan-backend-libs-node/packages/errors \
  @AustinOrphan/logger@file:../AustinOrphan-backend-libs-node/packages/logger
```

---

## Step 2 — Generate Config (Fastest Path)

Use the CLI tool to generate a `config.ts` and contract tests in one command:

```bash
# From your project root
node /path/to/AustinOrphan-backend-libs-node/packages/config-cli/dist/index.js
```

Follow the prompts:
1. Framework → Express or Fastify
2. Project name → e.g. `my-api`
3. Categories → select what you need (Database, Server, Auth…)
4. Generate tests → Yes

**Output:** `server/config.ts` + `tests/contract/config-contract.test.ts`

### Or write it manually

```typescript
// server/config.ts
import { loadConfig, z } from '@AustinOrphan/config';

const configSchema = z.object({
  server: z.object({
    port: z.coerce.number().int().min(1).max(65535).default(3001),
    env: z.enum(['development', 'production', 'test']).default('development'),
  }),
  database: z.object({
    url: z.string().url('DATABASE_URL must be a valid URL'),
  }),
});

export type AppConfig = z.infer<typeof configSchema>;

function mapEnvToConfig(env: NodeJS.ProcessEnv) {
  return {
    server: { port: env.PORT, env: env.NODE_ENV },
    database: { url: env.DATABASE_URL },
  };
}

export async function initializeConfig(): Promise<AppConfig> {
  return loadConfig(configSchema, { source: mapEnvToConfig(process.env) });
}
```

**Key rules (config contract):**
- Environment variable names must be `SCREAMING_SNAKE_CASE`
- Use `z.coerce.number()` for numeric env vars (they arrive as strings)
- Always export the inferred `AppConfig` type
- Call `initializeConfig()` at server startup — fail fast if invalid

---

## Step 3 — Wire Config into Your Server

```typescript
// server/index.ts
import { initializeConfig } from './config.js';

async function start() {
  const config = await initializeConfig(); // throws if env vars invalid

  const app = express(); // or Fastify(...)
  app.listen(config.server.port, () => {
    console.log(`Listening on :${config.server.port}`);
  });
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
```

---

## Step 4 — Replace Manual Error Handling

### Express

```typescript
// Before
app.use((err: any, req, res, next) => {
  res.status(err.status || 500).json({ error: err.message });
});

// After
import { createExpressErrorHandler } from '@AustinOrphan/errors';

app.use(
  createExpressErrorHandler({
    includeStack: config.server.env !== 'production',
  })
);
```

### Fastify

```typescript
// Before
app.setErrorHandler((error, request, reply) => {
  reply.status(500).send({ error: error.message });
});

// After
import { createFastifyErrorHandler } from '@AustinOrphan/errors';

app.setErrorHandler(
  createFastifyErrorHandler({
    includeStack: config.server.env !== 'production',
    includeDetails: config.server.env !== 'production',
  })
);
```

### Throw typed errors in routes

Replace ad-hoc error throwing with the standard error classes:

```typescript
import {
  NotFoundError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  ConflictError,
  DatabaseError,
} from '@AustinOrphan/errors';

// Before
if (!user) throw new Error('User not found');
if (!token) return res.status(401).json({ error: 'Unauthorized' });

// After
if (!user) throw new NotFoundError('User not found');
if (!token) throw new AuthenticationError('Authentication required');
```

**HTTP status mapping:**

| Class | Status |
|---|---|
| `NotFoundError` | 404 |
| `ValidationError` | 400 |
| `AuthenticationError` | 401 |
| `AuthorizationError` | 403 |
| `ConflictError` | 409 |
| `DatabaseError` | 500 |

---

## Step 5 — Replace console.log with Structured Logger

### Express (Winston backend)

```typescript
import { createLogger, createWinstonBackend } from '@AustinOrphan/logger';
import winston from 'winston';

const winstonLogger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

export const logger = createLogger({
  service: config.projectName,
  level: config.logging.level,
  backend: createWinstonBackend(winstonLogger),
});
```

### Fastify (Pino — built-in, no extra setup)

Fastify ships with Pino. Access it via `request.log` in route handlers or via `app.log` globally. The `@AustinOrphan/logger` package wraps it for consistency across projects:

```typescript
import { createLogger, createPinoBackend } from '@AustinOrphan/logger';

export const logger = createLogger({
  service: 'my-api',
  level: config.logging.level,
  backend: createPinoBackend(app.log),
});
```

### Replace console calls

```typescript
// Before
console.log('Server started on port', port);
console.error('DB connection failed', err);

// After
logger.info('Server started', { port });
logger.error('DB connection failed', { error: err.message });
```

**Logging contract rules:**
- Use only `error`, `warn`, `info`, `debug` levels
- Always pass context as the second argument (a plain object)
- Never log secrets, tokens, or passwords

---

## Step 6 — Add Correlation IDs

Correlation IDs link log entries, error responses, and requests together for debugging.

### Express

```typescript
import { createCorrelationMiddleware } from '@AustinOrphan/logger';

app.use(createCorrelationMiddleware()); // adds X-Request-ID header
```

### Fastify

Fastify generates IDs automatically when you configure `genReqId`:

```typescript
const app = Fastify({
  genReqId: () => crypto.randomUUID(),
  requestIdHeader: 'x-request-id',
  requestIdLogLabel: 'requestId',
});
```

---

## Step 7 — Add Contract Tests

Copy these test files from an existing integration or use the CLI generator:

```
tests/contract/
  config-contract.test.ts    # Validates config schema rules
  error-contract.test.ts     # Validates error response format
  logging-contract.test.ts   # Validates logging structure
```

Run them with:

```bash
npx vitest run tests/contract/
```

All three test files should pass before merging to main.

---

## Step 8 — Add the Contract Linter

Install the pre-commit hook to catch violations automatically:

```bash
# One-time setup
node /path/to/AustinOrphan-backend-libs-node/packages/contract-linter/dist/setup-hooks.js
```

Or run it manually in CI:

```bash
npx contract-lint ./src --strict
```

---

## Quick Reference

### Standard Error Response Shape

```json
{
  "error": true,
  "code": "NOT_FOUND",
  "message": "User not found",
  "statusCode": 404,
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2026-02-08T20:00:00.000Z",
  "path": "/api/users/123",
  "method": "GET"
}
```

### Standard Log Entry Shape

```json
{
  "level": "info",
  "message": "Request completed",
  "service": "my-api",
  "timestamp": "2026-02-08T20:00:00.000Z",
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "context": { "method": "GET", "path": "/api/users/123", "status": 200 }
}
```

### Config Rules Checklist

- [ ] All env vars use `SCREAMING_SNAKE_CASE`
- [ ] Schema defined with Zod
- [ ] `AppConfig` type exported
- [ ] `initializeConfig()` called at startup
- [ ] Fail-fast (throws on missing/invalid env vars)

---

## Troubleshooting

**`loadConfig` throws on startup**
→ A required env var is missing or invalid. Read the error message — it names the failing field.

**`Cannot find module '@AustinOrphan/config'`**
→ Run `npm install` again, or verify the `file:` path in `package.json` is correct.

**`createFastifyErrorHandler is not a function`**
→ You are importing from the wrong path. Use: `import { createFastifyErrorHandler } from '@AustinOrphan/errors'`.

**Linter warns about `console.log` in my logger file**
→ Add `// contract-lint-disable logging/structured` at the top of the file to suppress the rule there.

---

## See Also

- [Config package README](./packages/config/README.md)
- [Errors package README](./packages/errors/README.md)
- [Logger package README](./packages/logger/README.md)
- [Config CLI README](./packages/config-cli/README.md)
- [Contract Linter README](./packages/contract-linter/README.md)
- [Backend Contracts specification](https://github.com/AustinOrphan/backend-contracts)
