# Publishing `@limitless-hoops/ui`

`lh-ui` publishes automatically to **GitHub Packages** (`@limitless-hoops/ui`) via `.github/workflows/publish.yml` whenever a `v*` tag is pushed.

---

## Release Workflow (Updating the Live Package)

1. Make sure you are on `main` with a clean working tree and all changes committed:
   ```bash
   git checkout main
   git status
   ```
2. Run the local verification gate:
   ```bash
   npm run typecheck && npm run build && npm run verify:brand
   ```
3. Bump the version with `npm version` (this updates `package.json`, `package-lock.json`, creates a release commit, and creates an annotated `vX.Y.Z` tag):
   - **Patch** (`0.1.0` → `0.1.1`): Bug fixes, styling tweaks, non-breaking brand asset additions
     ```bash
     npm version patch
     ```
   - **Minor** (`0.1.0` → `0.2.0`): New components, new utility functions, new cities/teams
     ```bash
     npm version minor
     ```
   - **Major** (`0.1.0` → `1.0.0`): Breaking API changes, removed exports, renamed asset variants or tokens
     ```bash
     npm version major
     ```
4. Push the commit and tag to GitHub:
   ```bash
   git push --follow-tags
   ```
5. Monitor the **Publish Package** GitHub Actions workflow:
   ```bash
   gh run list --repo Limitless-Hoops/lh-ui --limit 5
   gh run watch --repo Limitless-Hoops/lh-ui --exit-status
   ```
   GitHub Actions verifies that the tag matches `package.json`, builds `dist/`, runs `verify:brand`, and publishes `@limitless-hoops/ui@X.Y.Z` using the workflow `GITHUB_TOKEN`.

---

## Updating Consuming Services

Once the Actions workflow is green:

### Patch / Minor Update (within existing `^` semver range)
In each consuming repository (`limitless-hoops`, `landing-page`, etc.):
```bash
npm update @lh/ui
```
Verify the lockfile (`package-lock.json`) updated to the new version and test the build:
```bash
# In limitless-hoops:
npx tsc -b apps/app/tsconfig.json && npm run build --workspace=@lh/app

# In landing-page:
npm run build
```

### Major Update (or jumping across ranges)
```bash
npm install @lh/ui@npm:@limitless-hoops/ui@^1.0.0
```

---

## Checking Published Versions & Deprecation

List published versions via GitHub CLI:
```bash
gh api /orgs/Limitless-Hoops/packages/npm/ui/versions --jq '.[].name'
```

If a broken release was published, publish a fixed patch version right away, or deprecate the broken version:
```bash
npm deprecate @limitless-hoops/ui@0.1.1 "Broken release; upgrade to 0.1.2"
```
(Requires `write:packages` scope on your personal token if run locally via CLI.)
