# @limitless-hoops/ui (`lh-ui`)

Shared React 19 UI primitives, Tailwind CSS v4 design tokens, validation/formatting utilities, Vite integration plugin, and the geographic brand asset library for all Limitless Hoops services.

Published to **GitHub Packages** (`https://npm.pkg.github.com`) under `@limitless-hoops/ui`.

> **Local Workspace Setup:** Clone [`Limitless-Hoops/limitless-hoops`](https://github.com/Limitless-Hoops/limitless-hoops) **first**, and then clone all app repositories (`lh-ui`, `app`, and `landing-page`) into its `apps/` directory (e.g., via `make setup` in `limitless-hoops`). Sibling `lh-ui` live-reloading, `Makefile` commands, and Docker Compose all rely on this `limitless-hoops/apps/` layout.

---

## Subpath Exports

| Import Path | Contents |
|---|---|
| `@limitless-hoops/ui` (aliased as `@lh/ui`) | React 19 UI primitives (`Alert`, `Avatar`, `AvatarMenu`, `Badge`, `BrandLogo`, `Button`, `Card`, `Checkbox`, `Dialog`, `Divider`, `EmptyState`, `Footer`, `FormField`, `Input`, `ListCard`, `LoadingScreen`, `Navbar`, `OtpInput`, `PageShell`, `Pagination`, `ProfileCard`, `SectionHeader`, `Select`, `SelectField`, `SocialLinks`, `SocialProviderIcon`, `StarRating`, `Tabs`, `CustomTooltip`) |
| `@limitless-hoops/ui/brand` (`@lh/ui/brand`) | Typed brand manifest (`company`, `teams`), lookup helpers (`getTeam`, `getTeamsByCity`, `getTeamsByState`), and pluggable CDN URL builder (`configureBrand`, `brandAssetUrl`) |
| `@limitless-hoops/ui/brand/*` (`@lh/ui/brand/*`) | Direct static imports of SVG, PNG, JPG, and JSON files from `brand/` |
| `@limitless-hoops/ui/utils` (`@lh/ui/utils`) | Validators, formatters, and URL/string helpers (`isValidEmail`, `isValidPhone`, `isValidEmailOrPhone`, `isValidName`, `normalizePhoneForAPI`, `formatPhone`, `getDateOfBirthMax`, `sanitizeUrl`, `getYouTubeEmbedUrl`, `toUpperTitle`, `capitalizeFirst`, `getInitials`) |
| `@limitless-hoops/ui/vite` (`@lh/ui/vite`) | `limitlessUi()` Vite plugin (serves `/brand/*` in dev, copies `brand/` on build, enables zero-build `LH_UI_PATH` local live-reload) |
| `@limitless-hoops/ui/globals.css` (`@lh/ui/globals.css`) | Tailwind v4 theme variables, dark-mode base styles, and `@source` directive scanning `@lh/ui` components |
| `@limitless-hoops/ui/theme.css` (`@lh/ui/theme.css`) | Team typography (`Staatliches`, `Skranji`, `Flamenco`, `Nanum Brush Script`, `Comic Neue`) |

---

## Quickstart (Consuming Repo)

See [docs/CONSUMING.md](./docs/CONSUMING.md) for full auth and setup instructions.

1. Add `.npmrc` to your service repository:
   ```ini
   @limitless-hoops:registry=https://npm.pkg.github.com
   ```
2. Install via npm alias so application imports stay `@lh/ui`:
   ```bash
   npm install @lh/ui@npm:@limitless-hoops/ui@^0.1.0
   ```
3. Wire Tailwind v4 and Vite:
   ```css
   /* src/index.css */
   @import "tailwindcss";
   @import "@lh/ui/globals.css";
   ```
   ```ts
   // vite.config.ts
   import { limitlessUi } from '@lh/ui/vite';
   // plugins: [react(), tailwindcss(), limitlessUi({ localPath: process.env.LH_UI_PATH })]
   ```

---

## Documentation

- [docs/CONSUMING.md](./docs/CONSUMING.md) — Installing from GitHub Packages, auth tokens, imports, and future CDN switching
- [docs/PUBLISHING.md](./docs/PUBLISHING.md) — Releasing new versions (`npm version`, tags, GitHub Actions, consumer updates)
- [docs/LOCAL_DEVELOPMENT.md](./docs/LOCAL_DEVELOPMENT.md) — Live-reloading edits in `lh-ui` inside consuming apps (`LH_UI_PATH` & Docker)
- [docs/BRAND.md](./docs/BRAND.md) — Geographic folder tree, asset naming scheme, `team.json` schema, and `sync:brand`
