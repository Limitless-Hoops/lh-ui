# Local Development with Live Reload

You do **not** need to publish a version or run a build loop in `lh-ui` while iterating on UI components, styles, utilities, or brand assets.

---

## Option 1: Native Dev Server (Zero-Config Auto-Detection)

Assume `lh-ui`, `app`, and `landing-page` sit side-by-side inside `limitless-hoops/apps/`:
```
limitless-hoops/
└── apps/
    ├── lh-ui/
    ├── app/
    └── landing-page/
```

Just run `npm run dev` in either consuming repository (or run `make dev` from the `limitless-hoops/` workspace root to start Postgres, the Go API, and both Vite frontends together):

```bash
# Main booking app (from app/)
npm run dev

# Marketing site (from landing-page/)
npm run dev
```

### What happens under the hood
1. During `vite dev` (`command === 'serve'`), `limitlessUi({ localPath: process.env.LH_UI_PATH })` automatically checks parent directories for a sibling `lh-ui/` checkout (`lh-ui/src/index.ts`).
2. When found, it aliases `@lh/ui`, `@lh/ui/brand`, `@lh/ui/utils`, `@lh/ui/globals.css`, `@lh/ui/theme.css`, and `@lh/ui/brand/*` directly to `lh-ui/src/*` and `lh-ui/brand/*`.
3. It adds `lh-ui` to Vite's `server.fs.allow` allowlist and serves `lh-ui/brand/` at `/brand/*`.
4. Editing `lh-ui/src/components/ui/button.tsx` or `lh-ui/src/styles/globals.css` triggers instant **Vite HMR** inside the running app — no `npm run build`, no `npm link`, and no env vars required.

### Overriding or Opting Out
- **Custom path** (if `lh-ui` is not a sibling directory):
  ```bash
  LH_UI_PATH=/path/to/lh-ui npm run dev
  ```
- **Force using the installed `node_modules/@lh/ui` package** during `vite dev`:
  ```bash
  LH_UI_PATH=false npm run dev
  ```
- During `npm run build` (`command === 'build'`), `limitlessUi()` always uses the installed `node_modules/@lh/ui` package unless `LH_UI_PATH` is explicitly set.

> **Adding new teams or assets locally**: If you add/edit files under `lh-ui/brand/`, run `npm run typecheck` (or `node scripts/generate-brand-manifest.mjs`) inside `lh-ui` so `src/brand/manifest.generated.ts` updates immediately.

---

## Option 2: Docker Compose Dev Server

From the parent `limitless-hoops/` workspace root (recommended for the full stack including `landing-page`):
```bash
make up
# or:
GITHUB_TOKEN=$(gh auth token) docker compose up -d
```

Or standalone from `app/` (which includes `docker-compose.lh-ui.yml`, mounting `../lh-ui` into `/lh-ui` inside `app-frontend` and setting `LH_UI_PATH=/lh-ui`):
```bash
GITHUB_TOKEN=$(gh auth token) docker compose -f docker-compose.yml -f docker-compose.lh-ui.yml up
```

Vite inside the container already runs with `CHOKIDAR_USEPOLLING=true`, so edits on the host to `lh-ui/src/**` reload inside the containerized app.

---

## Option 3: Testing the Exact Packaged Tarball (`npm pack`)

Before tagging a release, if you want to verify the exact compiled `dist/` + `brand/` output as consumers will receive it from GitHub Packages:

```bash
# 1. Build and pack in lh-ui
cd lh-ui
npm run build
npm pack   # creates limitless-hoops-ui-0.2.0.tgz

# 2. Test in a consumer (do not commit package-lock.json changes from local tarball testing)
cd ../app
npm install --no-save @lh/ui@../lh-ui/limitless-hoops-ui-0.2.0.tgz
npx tsc -b apps/app/tsconfig.json && npm run build --workspace=@lh/app

# Or in landing-page:
cd ../landing-page
npm install --no-save @lh/ui@../lh-ui/limitless-hoops-ui-0.2.0.tgz
npm run build
```
Remove the `.tgz` file afterward (`rm ../lh-ui/limitless-hoops-ui-*.tgz`).
