# Contributing

We accept contributions. This is a small codebase by design.

## Development

```bash
git clone <repo> && cd nearnow
npm install

# Copy + fill env files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# Two terminals
npm run dev:api
npm run dev:web
```

Visit http://localhost:5173.

## Running tests

```bash
# Unit
npm run test --workspace=apps/api
npm run test --workspace=apps/web

# E2E
cd apps/web && npx playwright install chromium && npm run e2e
```

CI runs all three on every PR.

## Architecture principles

- **Ephemeral first.** If a piece of data lives longer than a day and isn't legally required (auth, reports), justify it in the PR.
- **No background tracking.** Location is foreground-only.
- **No feed.** No infinite scroll. No algorithmic ranking.
- **One activity = one Redis key namespace.** Don't reach across.
- **API is the single source of truth for writes.** Frontend never writes to Supabase directly.

## Pull request rules

1. One feature per PR. Refactors go in their own PR.
2. Update relevant tests. Add a test if you're fixing a bug.
3. Update `docs/API_REFERENCE.md` if you touch the API.
4. Run `npm run typecheck` in both workspaces.
5. PR title in imperative mood: "Add streak badge to home header"

## Code style

- TypeScript strict mode on
- No new dependencies without justification in PR description
- Prefer Tailwind utility classes over CSS files
- Component files = PascalCase, hook files = camelCase starting with `use`
- No emojis in code or commits unless representing user-facing content

## Release process

Currently continuous on merge to `main`. Tagging will start at v2.0.

```bash
git tag v2.0.0 -m "Recurring rooms + streaks"
git push --tags
```
