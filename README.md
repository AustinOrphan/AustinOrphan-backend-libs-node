# Backend Libraries (Node/TypeScript)

**Version:** 1.0.0
**Last Updated:** 2026-01-31

Shared backend libraries implementing the [AustinOrphan Backend Contracts](https://github.com/AustinOrphan/backend-contracts).

## Packages

### [@AustinOrphan/errors](./packages/errors)
Standardized error classes with HTTP mapping and framework adapters.

- Base `StandardError` class
- Domain error classes (NotFoundError, ValidationError, etc.)
- Express and Fastify adapters
- Zero dependencies

### [@AustinOrphan/logger](./packages/logger)
Structured logging interface with multiple backend support.

- `ILogger` interface
- Winston, pino, and console backends
- PII redaction
- Express and Fastify adapters
- Request correlation

### [@AustinOrphan/config](./packages/config)
Type-safe environment variable loading and validation.

- Zod schema validation
- Fail-fast on startup
- Type-safe config access
- Common config schemas
- Clear error messages

## Installation

```bash
# Install from GitHub Packages
pnpm add @AustinOrphan/errors @AustinOrphan/logger @AustinOrphan/config
```

## Authentication

Add to your `.npmrc`:

```
@AustinOrphan:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Set your GitHub token:

```bash
export GITHUB_TOKEN=ghp_your_token_here
```

## Development

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Type check
pnpm typecheck

# Clean
pnpm clean
```

## Publishing

```bash
# Version and tag
git tag v1.0.0
git push origin v1.0.0

# CI will automatically publish to GitHub Packages
```

## Backend Integration

See implementation guides:
- [running-app-mvp integration](https://github.com/AustinOrphan/running-app-mvp/blob/main/MIGRATION.md)
- [neoClone integration](https://github.com/AustinOrphan/neoClone/blob/main/MIGRATION.md)

## Contributing

1. Create feature branch
2. Make changes
3. Add tests
4. Ensure all tests pass
5. Create pull request

## License

MIT
