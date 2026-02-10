# Fastify Adapter Improvement

**Date:** 2026-02-08
**Enhancement:** Simplified neoClone's error handling using built-in Fastify adapter

## Discovery

While planning to create a new `@AustinOrphan/fastify-errors` package, I discovered that **@AustinOrphan/errors already includes a built-in Fastify adapter**!

Location: `packages/errors/src/adapters/fastify.ts`

## The Built-In Adapter

### What It Provides

```typescript
export function createFastifyErrorHandler(
  options: FastifyErrorHandlerOptions = {}
)
```

**Features:**
- ✅ Automatic request ID extraction from headers
- ✅ Automatic path and method extraction
- ✅ Environment-aware stack traces
- ✅ Environment-aware details inclusion
- ✅ Standard error response format
- ✅ Logging integration

**Options:**
```typescript
{
  includeStack?: boolean;    // Default: false
  includeDetails?: boolean;  // Default: false
}
```

## neoClone Improvement

### Before (Custom Implementation - 43 lines)

```typescript
// Error handler - uses shared error package for standardized responses
app.setErrorHandler((error: any, request, reply) => {
  request.log.error(error);

  // Extract request metadata
  const requestId = request.id;
  const path = request.url;
  const method = request.method;
  const isDevelopment = config.server.env !== 'production';

  // Handle Fastify validation errors
  if (error.validation) {
    // Convert Fastify validation error to standardized format
    const validationError = {
      name: 'ValidationError',
      message: 'Request validation failed',
      statusCode: 400,
      details: error.validation,
    };

    const response = errorToResponse(
      validationError,
      requestId,
      path,
      method,
      isDevelopment,
      isDevelopment
    );

    return reply.status(response.statusCode).send(response);
  }

  // Use shared error package for standardized error response
  const response = errorToResponse(
    error,
    requestId,
    path,
    method,
    isDevelopment,
    isDevelopment
  );

  return reply.status(response.statusCode).send(response);
});
```

### After (Built-In Adapter - 6 lines)

```typescript
// Error handler - uses built-in Fastify adapter from shared error package
// Automatically handles request ID, path, method extraction and environment-aware stack traces
app.setErrorHandler(
  createFastifyErrorHandler({
    includeStack: config.server.env !== 'production',
    includeDetails: config.server.env !== 'production',
  })
);
```

## Benefits

### 1. Code Reduction
- **Before:** 43 lines of custom error handling logic
- **After:** 6 lines using built-in adapter
- **Reduction:** 86% less code (37 lines removed)

### 2. Maintainability
- ✅ No custom logic to maintain
- ✅ Automatic updates when adapter improves
- ✅ Consistent behavior across all Fastify projects
- ✅ Single source of truth for error handling

### 3. Features
All the same functionality with less code:
- Request correlation IDs
- Path and method tracking
- Environment-aware behavior
- Validation error handling
- Standard error response format

### 4. Simplicity
**Before:** Developers need to understand:
- How to extract request metadata
- How to call `errorToResponse` correctly
- How to handle validation errors differently
- When to include stack traces

**After:** Developers just need to:
- Import `createFastifyErrorHandler`
- Configure two boolean options
- Done!

## Files Changed

### packages/api-server/src/app.ts

**Import change:**
```diff
- import { errorToResponse } from '@AustinOrphan/errors';
+ import { createFastifyErrorHandler } from '@AustinOrphan/errors';
```

**Error handler replacement:**
```diff
- app.setErrorHandler((error: any, request, reply) => {
-   request.log.error(error);
-   // ... 40 lines of custom logic ...
- });
+ app.setErrorHandler(
+   createFastifyErrorHandler({
+     includeStack: config.server.env !== 'production',
+     includeDetails: config.server.env !== 'production',
+   })
+ );
```

## Usage Guide

### For New Fastify Projects

```typescript
import Fastify from 'fastify';
import { createFastifyErrorHandler } from '@AustinOrphan/errors';

const app = Fastify();

// Register error handler
app.setErrorHandler(
  createFastifyErrorHandler({
    includeStack: process.env.NODE_ENV !== 'production',
    includeDetails: process.env.NODE_ENV !== 'production',
  })
);
```

### Configuration Options

**Production (Secure):**
```typescript
createFastifyErrorHandler({
  includeStack: false,    // Hide stack traces
  includeDetails: false,  // Hide error details
})
```

**Development (Verbose):**
```typescript
createFastifyErrorHandler({
  includeStack: true,     // Show stack traces
  includeDetails: true,   // Show error details
})
```

**Environment-Aware (Recommended):**
```typescript
createFastifyErrorHandler({
  includeStack: config.server.env !== 'production',
  includeDetails: config.server.env !== 'production',
})
```

## Error Response Format

The adapter automatically generates responses in this format:

```json
{
  "error": true,
  "code": "NOT_FOUND",
  "message": "Resource not found",
  "statusCode": 404,
  "requestId": "abc-123-def",
  "timestamp": "2026-02-08T20:00:00.000Z",
  "path": "/api/users/999",
  "method": "GET",
  "details": {},          // Only if includeDetails: true
  "stack": "Error: ..."   // Only if includeStack: true
}
```

## Comparison with Express Adapter

Both frameworks now have simplified adapters:

### Express
```typescript
import { createExpressErrorHandler } from '@AustinOrphan/errors';

app.use(createExpressErrorHandler({
  includeStack: process.env.NODE_ENV !== 'production'
}));
```

### Fastify
```typescript
import { createFastifyErrorHandler } from '@AustinOrphan/errors';

app.setErrorHandler(createFastifyErrorHandler({
  includeStack: process.env.NODE_ENV !== 'production',
  includeDetails: process.env.NODE_ENV !== 'production'
}));
```

## Testing

The built-in adapter is already tested in the @AustinOrphan/errors package:
- Contract compliance verified
- Request ID handling tested
- Environment-aware behavior tested
- All error types covered (404, 400, 401, 500, etc.)

## Impact

### neoClone
- ✅ 37 lines removed from `app.ts`
- ✅ Simpler, more maintainable code
- ✅ Same functionality
- ✅ Consistent with other Fastify projects

### Future Projects
- ✅ Copy-paste 6 lines instead of 43
- ✅ No need to understand internal error handling
- ✅ Automatic compliance with error contract
- ✅ 86% less code to write

## Conclusion

By using the built-in `createFastifyErrorHandler`, we:
1. **Reduced code by 86%** (43 lines → 6 lines)
2. **Improved maintainability** (no custom logic)
3. **Ensured consistency** (same adapter for all Fastify projects)
4. **Simplified onboarding** (less to understand)

This adapter was already available in @AustinOrphan/errors but wasn't being used. Now neoClone benefits from it, and future Fastify projects can too!

---

**Files Modified:**
- `/Users/austinorphan/src/neoClone/packages/api-server/src/app.ts`

**Documentation:**
- `packages/errors/README.md` - Documents both Express and Fastify adapters
- `packages/errors/src/adapters/fastify.ts` - Built-in adapter source code
