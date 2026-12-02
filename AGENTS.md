<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions

- Every page lives under `src/app/[locale]`. Register new routes and their localized URLs in `src/i18n/routing.ts`.
- Import `Link`, `redirect`, `usePathname` and `useRouter` from `@/i18n/navigation`, never from `next/link` or `next/navigation`.
- All UI copy goes in `messages/es.json` and `messages/en.json` (same keys in both).
- Product data only through `@/lib/commerce` (`getProducts`, `getProduct`). Never call a provider directly from a page.
- Typography: brand display text uses the `font-brand` utility (Pilat Wide, always uppercase); Demi = `font-semibold`, Light = `font-light`. Body text stays regular weight, sentence case, no positive letter-spacing, no monospaced fonts, no "·" separators or arrow characters.
- Colors: steel `canvas` (#B2B2B2) background, graphite `ink` (#2D2D2D) text, `signal` red (#F70200) only in brand marks. Brand marks live in `src/components/brand.tsx`.
- Layout: use `Container` (full width, `--gutter` side padding) so content lines up with the hero frame.
- Run `pnpm lint`, `pnpm typecheck` and `pnpm build` before committing.
