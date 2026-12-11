# `lh-ui` Agent Guide

Standalone shared UI, utilities, and brand asset library for **Limitless Hoops**, published to GitHub Packages as `@limitless-hoops/ui`.

---

## Directory Layout

```
lh-ui/
├── .github/workflows/publish.yml   # Publishes @limitless-hoops/ui on v* tags
├── brand/
│   ├── limitless-hoops/            # Company-wide brand assets & brand.json
│   └── us/colorado/{city}/{team}/  # Team-specific assets (SVG, PNG, JPG) & team.json
├── docs/
│   ├── BRAND.md                    # Asset taxonomy, naming rules, & sync workflow
│   ├── CONSUMING.md                # Consumer setup & GitHub Packages auth
│   ├── LOCAL_DEVELOPMENT.md        # Live reload dev with LH_UI_PATH
│   └── PUBLISHING.md               # Release & semver workflow
├── scripts/
│   ├── copy-styles.mjs             # Copies CSS entrypoints to dist/styles/
│   ├── generate-brand-manifest.mjs # Generates src/brand/manifest.generated.ts from brand/
│   ├── sync-brand.mjs              # Harvests brand.html assets & metadata into brand/
│   └── verify-brand.mjs            # Integrity check for all brand files & manifest
└── src/
    ├── index.ts                    # Component exports
    ├── assets.d.ts                 # Asset module declarations
    ├── brand/                      # Manifest, types, & runtime URL helpers
    ├── components/ui/              # React 19 + Tailwind 4 primitives
    ├── styles/                     # globals.css & theme.css
    ├── utils/                      # Validators & formatters
    └── vite/                       # limitlessUi() Vite plugin
```

---

## Commands

```bash
# Install dev dependencies
npm install

# Type-check (regenerates manifest first)
npm run typecheck

# Build dist/ (JS, .d.ts, CSS)
npm run build

# Verify brand assets and generated manifest integrity
npm run verify:brand

# Re-sync brand assets from https://limitlesshoops.com/brand.html
npm run sync:brand
```

---

## Mandatory Verification Gate

Before committing or releasing changes to `lh-ui`:

```bash
npm run typecheck && npm run build && npm run verify:brand && npm pack --dry-run
```

Ensure `dist/` and `node_modules/` are never committed.

---

## Rules & Conventions

1. **No monorepo/workspace assumptions**: Consumers install `@limitless-hoops/ui` (aliased as `@lh/ui`) via GitHub Packages or point `LH_UI_PATH` at a local checkout.
2. **Tailwind 4 `@source`**: `src/styles/globals.css` contains `@source "../components";`, which works both from `dist/styles/` (published package) and `src/styles/` (`LH_UI_PATH` live local dev). Keep component paths consistent with this relative depth.
3. **Component asset depth**: `src/components/ui/footer.tsx` imports brand files using `../../../brand/...`, which resolves identically from `src/components/ui/` and `dist/components/ui/`.
4. **Generated manifest**: Never edit `src/brand/manifest.generated.ts` by hand; update `brand/` (or run `npm run sync:brand`) and let `prebuild` / `typecheck` regenerate it.
5. **Releasing**: Always release via `npm version <patch|minor|major>` followed by `git push --follow-tags`. See `docs/PUBLISHING.md`.
