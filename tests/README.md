# Frontend Testing & CI Architecture

This project uses a clean and lightweight testing setup based exclusively on **Vitest** and **React Testing Library**.

## Folder Structure

All test files and utilities are located in the `tests/` directory to prevent cluttering the main `src/` directory.

- `tests/components/`: Unit tests for reusable UI components.
- `tests/pages/`: Integration tests for pages and forms.
- `tests/routing/`: Tests checking route protection and navigation.
- `tests/services/`: Tests for API helpers and generic utility functions.
- `tests/setup/`: Global setup and configuration files for Vitest.
- `tests/utils/`: Reusable testing utilities like a custom `render` wrapper.

## Running Tests

The following scripts have been added to your `package.json`:

- `npm run test`: Runs the Vitest test suite once.
- `npm run test:watch`: Runs Vitest in watch mode (great for local development).
- `npm run test:coverage`: Generates a code coverage report.
- `npm run type-check`: Validates TypeScript without emitting compiled files.
- `npm run ci`: The full continuous integration suite (runs type-check, linting, tests, and build).

## Writing New Tests

When writing new tests for React components:

1. Always import `render` from our custom testing utility:
   ```typescript
   import { render } from '../utils/test-utils';
   ```
2. Use `@testing-library/react` tools like `fireEvent` to simulate user interactions.
3. Because `jest-dom` is explicitly excluded from this project, rely on standard `expect` assertions (e.g., `expect(element).toBeTruthy()` rather than `expect(element).toBeInTheDocument()`).

## GitHub Actions CI

A CI pipeline is configured at `.github/workflows/ci.yml`. It automatically runs the `npm run ci` script on every push and pull request to `main`, `develop`, and `feature/*` branches, guaranteeing that any code merged is thoroughly verified.
