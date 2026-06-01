# Contributing

Thanks for your interest in improving Stopwatch.

## Development

Install dependencies:

```bash
pnpm install
```

Start the app:

```bash
pnpm dev
```

Before opening a pull request, run:

```bash
pnpm check
pnpm build
pnpm test
```

## Pull Requests

- Keep changes focused and easy to review.
- Include screenshots for UI changes.
- Update the README when behavior, setup, or user-facing features change.
- Do not commit secrets, local environment files, or generated build output.

## Code Style

This project uses Biome for linting, formatting, and import organization.

```bash
pnpm check
```

Use the existing React, TanStack Start, Tailwind CSS, and shadcn/ui patterns when adding new features.
