# Consuming `@limitless-hoops/ui`

Every Limitless Hoops service (`app`, `landing-page`, future `admin`, `play`, `shop`) installs `@limitless-hoops/ui` as an ordinary versioned dependency from **GitHub Packages**.

---

## 1. One-Time Developer Auth Setup

Even for public packages, GitHub Packages requires an authenticated token with the `read:packages` scope to download npm tarballs.

1. Refresh your GitHub CLI token with `read:packages`:
   ```bash
   gh auth refresh -h github.com -s read:packages
   ```
2. Store the token in your user-level `~/.npmrc` (never commit tokens into repo `.npmrc` files):
   ```bash
   npm config set //npm.pkg.github.com/:_authToken "$(gh auth token)"
   ```

> **Note for CI / Docker**: Pass `GITHUB_TOKEN` (or `NODE_AUTH_TOKEN`) in the environment and configure npm in the container entrypoint or CI step (for example `npm config set //npm.pkg.github.com/:_authToken "$GITHUB_TOKEN"`).

---

## 2. Repository Configuration & Install

1. Add a project `.npmrc` to the consuming repository so npm routes `@limitless-hoops` to GitHub Packages:
   ```ini
   @limitless-hoops:registry=https://npm.pkg.github.com
   ```
   Do **not** put `_authToken=${GITHUB_TOKEN}` inside the committed `.npmrc`, because npm 10+ errors on unset `${VAR}` references during unrelated `npm` commands.
2. Install using the `@lh/ui` npm alias so application imports remain concise:
   ```bash
   npm install @lh/ui@npm:@limitless-hoops/ui@^0.1.0
   ```
   In `package.json`:
   ```json
   "dependencies": {
     "@lh/ui": "npm:@limitless-hoops/ui@^0.1.0"
   }
   ```

---

## 3. Fonts, CSS & Vite Setup

### Fonts (`index.html`)
Add `Inter`, `Outfit`, and `JetBrains Mono` in your consuming app's `index.html` `<head>` (avoid external `@import url(...)` inside nested CSS files):
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Outfit:wght@600;700;800&display=swap"
  rel="stylesheet"
/>
```

### Tailwind CSS v4 (`src/index.css`)
```css
@import "tailwindcss";
@import "@lh/ui/globals.css";
/* Optional: include team Google Fonts & --font-team-* tokens */
/* @import "@lh/ui/theme.css"; */
```
`@lh/ui/globals.css` includes `@source "../components";`, so Tailwind v4 automatically discovers utility classes inside `@lh/ui` components without manual `@source` paths into `node_modules`.

### Dynamic Variants & Overrides
Every component provides clean preset `variant` and `size` defaults, plus conflict-free overrides via `cn()` (`clsx` + `tailwind-merge`), shared `font`, `motion`, `radius`, `accentColor`, `className`, `style`, and slot-level `classNames` / `styles` props.

### Vite Plugin (`vite.config.ts`)
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { limitlessUi } from '@lh/ui/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    limitlessUi({ localPath: process.env.LH_UI_PATH }),
  ],
});
```
The `limitlessUi()` plugin:
- Serves `brand/` at `/brand/*` during `vite dev`
- Copies `brand/` to `<outDir>/brand/` during `vite build` (unless `copy: false`)
- Excludes `@lh/ui` from Rolldown/esbuild dependency pre-bundling so SVG/image imports inside components resolve cleanly
- Enables instant source live-reloading when `LH_UI_PATH` is set (see [LOCAL_DEVELOPMENT.md](./LOCAL_DEVELOPMENT.md))

---

## 4. Usage Examples

### UI Components
```tsx
import {
  Alert,
  AvatarMenu,
  Badge,
  BrandLogo,
  Button,
  Card,
  CardContent,
  Footer,
  Navbar,
  PageShell,
  SectionHeader,
} from '@lh/ui';
```

### Utilities
```ts
import {
  formatPhone,
  getInitials,
  getYouTubeEmbedUrl,
  isValidEmailOrPhone,
  normalizePhoneForAPI,
  sanitizeUrl,
} from '@lh/ui/utils';
```

### Direct Static Brand Imports
```tsx
import Logo from '@lh/ui/brand/limitless-hoops/limitless-hoops-horizontal-color.svg';
import BucksMark from '@lh/ui/brand/us/colorado/denver/bucks/bucks-mark-color.svg';
```

### Dynamic Team Data & Asset URLs
```ts
import {
  company,
  teams,
  getTeam,
  getTeamsByCity,
  brandAssetUrl,
} from '@lh/ui/brand';

const gators = getTeam('gators');
if (gators) {
  const iconUrl = brandAssetUrl(gators, 'mark-color', 'svg');
  const artworkUrl = brandAssetUrl(gators, 'artwork'); // defaults to .jpg
  const primaryHex = gators.colors.primary.hex;       // "#66b447"
}
```

---

## 5. Switching to a CDN Later (S3 / GCS)

When you are ready to host `brand/` on S3, Google Cloud Storage, or CloudFront/Cloud CDN:

1. Upload the `brand/` folder from `lh-ui` (or from `node_modules/@lh/ui/brand`) to your bucket/CDN path (for example `https://assets.limitlesshoops.com/brand`).
2. Call `configureBrand()` once at app startup (before rendering):
   ```ts
   import { configureBrand } from '@lh/ui/brand';

   configureBrand({
     baseUrl: import.meta.env.VITE_BRAND_BASE_URL ?? '/brand',
   });
   ```
3. Disable copying `brand/` into the frontend `dist/` bundle when building for production:
   ```ts
   limitlessUi({
     localPath: process.env.LH_UI_PATH,
     copy: !process.env.VITE_BRAND_BASE_URL,
   });
   ```
No component or `brandAssetUrl()` call sites need to change.
