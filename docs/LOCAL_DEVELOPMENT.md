# Local Development with Live Reload (`LH_UI_PATH`)

You do **not** need to publish a version or run a build loop in `lh-ui` while iterating on UI components, styles, utilities, or brand assets.

---

## Option 1: Native Dev Server (Recommended)

Assume `lh-ui` and `limitless-hoops` sit side-by-side:
```
limitless_hoops/
├── lh-ui/
└── limitless-hoops/
```

From `limitless-hoops/` root, start the app with `LH_UI_PATH` pointing to your local `lh-ui` checkout:

```bash
# npm workspaces runs Vite with cwd = apps/app, so ../../lh-ui points to ../lh-ui
LH_UI_PATH=../../lh-ui npm run dev --workspace=@lh/app
```
Or using an absolute path from any directory:
```bash
LH_UI_PATH=/Users/aj/Code/limitless_hoops/lh-ui npm run dev --workspace=@lh/app
```

### What happens under the hood
1. `limitlessUi({ localPath: process.env.LH_UI_PATH })` in `apps/app/vite.config.ts` detects `LH_UI_PATH`.
2. It aliases `@lh/ui`, `@lh/ui/brand`, `@lh/ui/utils`, `@lh/ui/globals.css`, `@lh/ui/theme.css`, and `@lh/ui/brand/*` directly to `lh-ui/src/*` and `lh-ui/brand/*`.
3. It adds `lh-ui` to Vite's `server.fs.allow` allowlist and serves `lh-ui/brand/` at `/brand/*`.
4. Editing `lh-ui/src/components/ui/button.tsx` or `lh-ui/src/styles/globals.css` triggers instant **Vite HMR** inside the running app — no `npm run build`, no `npm link`, and no publish step.

> **Adding new teams or assets locally**: If you add/edit files under `lh-ui/brand/`, run `npm run typecheck` (or `node scripts/generate-brand-manifest.mjs`) inside `lh-ui` so `src/brand/manifest.generated.ts` updates immediately.

---

## Option 2: Docker Compose Dev Server

`limitless-hoops` includes `docker-compose.lh-ui.yml`, which mounts `../lh-ui` into `/lh-ui` inside `app-frontend` and sets `LH_UI_PATH=/lh-ui`.

From `limitless-hoops/`:
```bash
GITHUB_TOKEN=$(gh auth token) docker compose -f docker-compose.yml -f docker-compose.lh-ui.yml up
```

Vite inside the container already runs with `CHOKIDAR_USEPOLLING=true`, so edits on the host to `lh-ui/src/**` reload inside the containerized app.

---

## Option 3: Testing the Exact Packaged Tarball (`npm pack`)

Before tagging a release, if you want to verify the exact compiled `dist/` + `brand/` output as consumers will receive it from GitHub Packages:

```bash
# 1. Build and pack in lh-ui
cd /Users/aj/Code/limitless_hoops/lh-ui
npm run build
npm pack   # creates limitless-hoops-ui-0.1.0.tgz

# 2. Test in a consumer (do not commit package-lock.json changes from local tarball testing)
cd /Users/aj/Code/limitless_hoops/limitless-hoops
npm install --no-save @lh/ui@../lh-ui/limitless-hoops-ui-0.1.0.tgz
npx tsc -b apps/app/tsconfig.json && npm run build --workspace=@lh/app
```
Remove the `.tgz` file afterward (`rm ../lh-ui/limitless-hoops-ui-*.tgz`).
