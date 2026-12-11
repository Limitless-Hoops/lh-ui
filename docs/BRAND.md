# Brand Asset Library

All brand assets and metadata are sourced from `https://limitlesshoops.com/brand.html` (and `https://fiftyallstars.com/brand/`), organized geographically under `brand/`.

---

## Directory Structure

```
brand/
├── limitless-hoops/                  # Company-wide / national brand (non-geographic)
│   ├── brand.json
│   ├── limitless-hoops-mark-on-primary.{svg,png}
│   ├── limitless-hoops-mark-color-on-black.{svg,png}
│   ├── limitless-hoops-mark-black.{svg,png}
│   ├── limitless-hoops-stacked-on-primary.{svg,png}
│   ├── limitless-hoops-stacked-color-on-white.{svg,png}
│   ├── limitless-hoops-stacked-color-on-black.{svg,png}
│   ├── limitless-hoops-horizontal-color.{svg,png}
│   ├── limitless-hoops-horizontal-bw.{svg,png}
│   ├── limitless-hoops-slogan.{svg,png}
│   └── limitless-hoops-artwork.jpg
└── us/
    └── colorado/
        ├── aurora/{gators,hornets,sharks,vikings}/
        ├── broomfield/{bulls,raptors,stars,warriors}/
        ├── centennial/{dragons,pirates,tigers,wolves}/
        └── denver/{bucks,eagles,jokers,lions}/
            ├── team.json
            ├── {team}-mark-on-primary.{svg,png}
            ├── {team}-mark-color.{svg,png}
            ├── {team}-mark-color-on-black.{svg,png}
            ├── {team}-mark-black.{svg,png}
            ├── {team}-stacked-on-primary.{svg,png}
            ├── {team}-stacked-color-on-white.{svg,png}
            ├── {team}-stacked-color-on-black.{svg,png}
            ├── {team}-horizontal-color.{svg,png}
            ├── {team}-horizontal-bw.{svg,png}
            ├── {team}-slogan.{svg,png}
            └── {team}-artwork.jpg
```

*(Grade divisions are not part of the UI folder hierarchy — all grade squads for a city mascot share the same visual identity.)*

---

## Naming Scheme (`{entity}-{form}-{treatment}`)

| Semantic Variant | Original Site Type | Formats | Description |
|---|---|---|---|
| `mark-on-primary` | `teamlogo` | `svg`, `png` | Mascot head / monogram in black line art on primary team background |
| `mark-color` | `colorlogo` | `svg`, `png` | Full-color mascot head on transparent background *(teams only)* |
| `mark-color-on-black` | `blacklogo` | `svg`, `png` | Full-color mascot head / monogram on black background |
| `mark-black` | `bnwlogo` | `svg`, `png` | Black line art mascot head / monogram on transparent background |
| `stacked-on-primary` | `teamsymbol` | `svg`, `png` | Mascot + stacked city/team name on primary background |
| `stacked-color-on-white` | `colorsymbol` | `svg`, `png` | Full-color stacked lockup on white background |
| `stacked-color-on-black` | `blacksymbol` | `svg`, `png` | Full-color / white stacked lockup on black background |
| `horizontal-color` | `coloricon` | `svg`, `png` | Horizontal wordmark + mascot lockup in full color on white |
| `horizontal-bw` | `bnwicon` | `svg`, `png` | Horizontal wordmark + mascot lockup in black & white on white |
| `slogan` | `slogan` | `svg`, `png` | Team motto / company slogan lockup graphic |
| `artwork` | `artwork` | `jpg` | 1024×1024 AI-illustrated mascot scene (JPEG only) |

---

## Metadata Schemas

### `team.json`
```json
{
  "id": "gators",
  "name": "Gators",
  "displayName": "Aurora Gators",
  "city": "Aurora",
  "state": "Colorado",
  "country": "US",
  "motto": "DON'T TAUNT THE GATOR... UNTIL AFTER YOU'VE CROSSED THE CREEK",
  "font": "font-team-staatliches",
  "emoji": "🐊",
  "colors": {
    "primary": { "hex": "#66b447", "name": "Apple" },
    "secondary": { "hex": "#d7837f", "name": "New York Pink" }
  }
}
```

### `brand.json` (`brand/limitless-hoops/brand.json`)
Same identity + colors schema without `city`, `state`, `country`, or `font`.

---

## Re-Syncing & Adding New Cities / Teams

- **Re-sync from `brand.html`**:
  ```bash
  npm run sync:brand
  npm run verify:brand
  ```
- **Adding a new city or team**:
  1. Create `brand/us/{state}/{city}/{team}/team.json` following the schema above.
  2. Place the matching `{team}-{variant}.{svg,png,jpg}` asset files in that folder.
  3. Run `npm run typecheck && npm run build && npm run verify:brand` (or `node scripts/generate-brand-manifest.mjs`) to regenerate `src/brand/manifest.generated.ts`.
  4. Release a new minor version per [PUBLISHING.md](./PUBLISHING.md).
