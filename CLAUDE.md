# CLAUDE.md

This file provides guidance for Claude Code when working in this repository.

## Project Overview

A Create React App project deployable to Vercel with zero configuration.

**Dev server:** `npm start` (runs on http://localhost:3000)
**Tests:** `npm test`
**Build:** `npm run build`

## Git Commit Guidelines

**Commit and push regularly.** After completing any meaningful unit of work — a feature, a bug fix, a refactor, a configuration change — commit and push immediately. Never let significant work sit uncommitted.

### Commit message format

Use clear, descriptive commit messages that explain the *why*, not just the *what*:

```
<type>: <short summary>

Optional longer explanation if the change is non-obvious.
```

Common types: `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore`

Examples:
- `feat: add user authentication flow`
- `fix: resolve broken image paths on production build`
- `chore: update dependencies to latest patch versions`

### Push cadence

- Push after every logical chunk of work, not just at the end of a session.
- Push before switching contexts or ending a session — no work should exist only locally.
- If a task spans multiple steps, commit at each meaningful checkpoint so progress is never lost.
