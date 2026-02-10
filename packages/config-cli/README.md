# @AustinOrphan/config-cli

CLI tool for generating type-safe configuration schemas based on the backend contracts specification.

## Features

- ✨ **Interactive prompts** - Easy-to-use CLI interface
- 🎯 **Framework-specific** - Templates for Express, Fastify, and generic projects
- 📦 **Modular** - Select only the configuration categories you need
- 🧪 **Contract tests** - Automatically generates compliance tests
- ⚡ **Type-safe** - Uses Zod schemas with TypeScript inference
- 🔧 **Customizable** - Specify custom file paths

## Installation

### Local development (recommended)

```bash
cd packages/config-cli
npm install
npm run build
```

### Global installation (future)

```bash
npm install -g @AustinOrphan/config-cli
```

## Usage

### Run the CLI

```bash
# From within the package
node dist/index.js

# Or use the alias (after build)
./dist/index.js

# Via npm script (future)
npx @AustinOrphan/config-cli init
```

### Interactive Prompts

The CLI will guide you through:

1. **Framework selection** - Express, Fastify, or Other
2. **Project name** - Used for service identification
3. **Configuration categories** - Select from:
   - Database (DATABASE_URL)
   - Server (PORT, NODE_ENV)
   - Authentication (JWT_SECRET, COOKIE_SECRET)
   - CORS (CORS_ORIGIN, CORS_CREDENTIALS)
   - Logging (LOG_LEVEL)
   - Rate Limiting (RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)
   - Security Headers
   - Email/SMTP
   - Storage/S3
   - Redis/Cache
4. **Contract tests** - Generate or skip
5. **Custom paths** - Override default file locations

### Example Session

```
✨ @AustinOrphan/config-cli

Generate type-safe configuration with Zod validation

? Which framework are you using? › Express
? Project name (for service identifier): › my-api
? Select configuration categories to include: › Database, Server, Auth, Logging
? Generate contract tests? › Yes
? Config file path (leave empty for default): ›
? Test file path (leave empty for default): ›

📝 Generating configuration file...
✅ Created: server/config.ts

🧪 Generating contract tests...
✅ Created: tests/contract/config-contract.test.ts

✨ Configuration generated successfully!

Next steps:
  1. Review server/config.ts
  2. Update environment variables mapping
  3. Run contract tests: npm test tests/contract/config-contract.test.ts
  4. Use in your app: import { initializeConfig } from './server/config.js'
```

## Generated Files

### config.ts

Type-safe configuration file with:
- Zod schema validation
- Environment variable mapping
- TypeScript type inference
- Fail-fast behavior with clear errors

```typescript
import { loadConfig, z } from '@AustinOrphan/config';

const configSchema = z.object({
  database: z.object({
    url: z.string().url('DATABASE_URL must be a valid database connection URL'),
  }),
  server: z.object({
    port: z.coerce.number().int().min(1).max(65535).default(3001),
    env: z.enum(['development', 'production', 'test']).default('development'),
  }),
  // ... more categories
});

export type AppConfig = z.infer<typeof configSchema>;

export async function initializeConfig(): Promise<AppConfig> {
  const mappedEnv = mapEnvToConfig(process.env);
  const config = await loadConfig(configSchema, { source: mappedEnv });
  return config;
}
```

### config-contract.test.ts

Contract compliance tests verifying:
- SCREAMING_SNAKE_CASE naming
- Type safety and coercion
- Fail-fast validation
- Default values
- Required vs optional fields
- Standard environment variables
- Validation rules

## Configuration Categories

### Database
- `DATABASE_URL` - Database connection URL (required)

### Server
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production/test)

### Authentication
- `JWT_SECRET` - JWT signing secret (min 32 chars)
- `JWT_EXPIRATION` - Token expiration (default: '7d')
- `COOKIE_SECRET` - Cookie signing secret (min 32 chars)

### CORS
- `CORS_ORIGIN` - Allowed origins (default: 'http://localhost:3000')
- `CORS_CREDENTIALS` - Allow credentials (default: true)

### Logging
- `LOG_LEVEL` - Log level (error/warn/info/debug, default: 'info')

### Rate Limiting
- `RATE_LIMIT_MAX` - Max requests per window (default: 100)
- `RATE_LIMIT_WINDOW_MS` - Time window in ms (default: 900000)

### Security
- `SECURITY_HELMET_ENABLED` - Enable helmet middleware (default: true)

### Email/SMTP
- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port (default: 587)
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password
- `SMTP_FROM` - From email address

### Storage/S3
- `S3_BUCKET` - S3 bucket name
- `S3_REGION` - AWS region (default: 'us-east-1')
- `S3_ACCESS_KEY_ID` - AWS access key
- `S3_SECRET_ACCESS_KEY` - AWS secret key

### Cache/Redis
- `REDIS_URL` - Redis connection URL
- `CACHE_TTL` - Cache TTL in seconds (default: 3600)

## Default Paths

### Express
- Config: `server/config.ts`
- Tests: `tests/contract/config-contract.test.ts`

### Fastify
- Config: `packages/api-server/src/config.ts`
- Tests: `tests/contract/config-contract.test.ts`

### Custom
You can specify custom paths during the interactive prompts.

## Integration

### Using the generated config

```typescript
// In your server/app entry point
import { initializeConfig } from './config.js';

async function startServer() {
  // Initialize config (validates env vars)
  const config = await initializeConfig();

  // Use type-safe config
  const app = express();
  app.listen(config.server.port, () => {
    console.log(`Server running on port ${config.server.port}`);
    console.log(`Environment: ${config.server.env}`);
  });
}
```

### Running contract tests

```bash
# Using npm
npm test tests/contract/config-contract.test.ts

# Using vitest directly
npx vitest tests/contract/config-contract.test.ts
```

## Development

### Project Structure

```
config-cli/
├── src/
│   ├── index.ts              # Main CLI entry point
│   ├── prompts.ts            # Interactive prompts
│   └── generators/
│       ├── config-generator.ts   # Config file generator
│       └── test-generator.ts     # Test file generator
├── dist/                     # Compiled JavaScript
├── package.json
├── tsconfig.json
└── README.md
```

### Building

```bash
npm run build
```

### Development mode

```bash
npm run dev  # Watch mode with auto-rebuild
```

## Dependencies

- `@AustinOrphan/config` - Configuration library with Zod validation
- `prompts` - Interactive CLI prompts
- `picocolors` - Terminal colors

## Contract Compliance

Generated files comply with the backend contracts:
- **config-contract.md** - Configuration standards
  - SCREAMING_SNAKE_CASE naming
  - Type-safe validation
  - Fail-fast behavior
  - Clear error messages

## License

MIT

## Related Packages

- [@AustinOrphan/config](../config) - Type-safe configuration library
- [@AustinOrphan/errors](../errors) - Standardized error handling
- [@AustinOrphan/logger](../logger) - Structured logging

## See Also

- [Backend Contracts](https://github.com/AustinOrphan/backend-contracts)
- [Integration Guide](../../docs/integration-guide.md)
