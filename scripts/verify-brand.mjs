#!/usr/bin/env node
/**
 * Verifies the integrity of brand/ metadata, asset files, and (when present)
 * src/brand/manifest.generated.ts.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const BRAND_DIR = path.join(ROOT_DIR, 'brand');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'brand', 'manifest.generated.ts');

const EXPECTED_CITIES = {
  aurora: ['gators', 'hornets', 'sharks', 'vikings'],
  broomfield: ['bulls', 'raptors', 'stars', 'warriors'],
  centennial: ['dragons', 'pirates', 'tigers', 'wolves'],
  denver: ['bucks', 'eagles', 'jokers', 'lions'],
};

const TEAM_VARIANTS = [
  'mark-on-primary',
  'mark-color',
  'mark-color-on-black',
  'mark-black',
  'stacked-on-primary',
  'stacked-color-on-white',
  'stacked-color-on-black',
  'horizontal-color',
  'horizontal-bw',
  'slogan',
];

const COMPANY_VARIANTS = TEAM_VARIANTS.filter((v) => v !== 'mark-color');

const HEX_RE = /^#[0-9a-f]{6}$/i;

async function checkAsset(filePath, ext) {
  const buf = await fs.readFile(filePath);
  if (buf.byteLength === 0) {
    throw new Error(`Empty asset file: ${filePath}`);
  }
  if (ext === 'png') {
    if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)) {
      throw new Error(`Invalid PNG magic bytes: ${filePath}`);
    }
  } else if (ext === 'jpg') {
    if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) {
      throw new Error(`Invalid JPEG magic bytes: ${filePath}`);
    }
  } else if (ext === 'svg') {
    const head = buf.toString('utf8', 0, Math.min(buf.byteLength, 512));
    if (!head.includes('<svg') && !head.includes('<?xml')) {
      throw new Error(`Invalid SVG header: ${filePath}`);
    }
  }
}

function validateColors(colors, label) {
  if (!colors?.primary || !colors?.secondary) {
    throw new Error(`Missing primary/secondary colors in ${label}`);
  }
  for (const key of ['primary', 'secondary']) {
    const c = colors[key];
    if (!HEX_RE.test(c.hex)) {
      throw new Error(`Invalid hex "${c.hex}" for ${key} in ${label}`);
    }
    if (!c.name || c.name.trim() !== c.name) {
      throw new Error(`Invalid color name "${c.name}" for ${key} in ${label}`);
    }
  }
}

async function main() {
  let verifiedFiles = 0;

  // 1. Verify company brand
  const companyDir = path.join(BRAND_DIR, 'limitless-hoops');
  const brandJson = JSON.parse(await fs.readFile(path.join(companyDir, 'brand.json'), 'utf8'));
  if (brandJson.id !== 'limitless-hoops' || !brandJson.name || !brandJson.motto) {
    throw new Error('Invalid brand/limitless-hoops/brand.json');
  }
  if (!brandJson.emoji || brandJson.emoji.trim() !== brandJson.emoji) {
    throw new Error('Untrimmed emoji in brand/limitless-hoops/brand.json');
  }
  validateColors(brandJson.colors, 'limitless-hoops');

  for (const variant of COMPANY_VARIANTS) {
    for (const ext of ['svg', 'png']) {
      await checkAsset(path.join(companyDir, `limitless-hoops-${variant}.${ext}`), ext);
      verifiedFiles++;
    }
  }
  await checkAsset(path.join(companyDir, 'limitless-hoops-artwork.jpg'), 'jpg');
  verifiedFiles++;

  // 2. Verify all 16 teams in geography hierarchy
  let teamCount = 0;
  for (const [city, teams] of Object.entries(EXPECTED_CITIES)) {
    for (const team of teams) {
      const teamDir = path.join(BRAND_DIR, 'us', 'colorado', city, team);
      const teamJson = JSON.parse(await fs.readFile(path.join(teamDir, 'team.json'), 'utf8'));
      if (
        teamJson.id !== team ||
        teamJson.city.toLowerCase() !== city ||
        teamJson.state !== 'Colorado' ||
        teamJson.country !== 'US' ||
        !teamJson.motto ||
        !teamJson.font
      ) {
        throw new Error(`Invalid team.json in ${teamDir}`);
      }
      if (!teamJson.emoji || teamJson.emoji.trim() !== teamJson.emoji) {
        throw new Error(`Untrimmed emoji in ${teamDir}/team.json`);
      }
      validateColors(teamJson.colors, `${city}/${team}`);

      for (const variant of TEAM_VARIANTS) {
        for (const ext of ['svg', 'png']) {
          await checkAsset(path.join(teamDir, `${team}-${variant}.${ext}`), ext);
          verifiedFiles++;
        }
      }
      await checkAsset(path.join(teamDir, `${team}-artwork.jpg`), 'jpg');
      verifiedFiles++;
      teamCount++;
    }
  }

  // 3. Verify generated manifest references if it exists
  let manifestChecked = false;
  try {
    const manifestSrc = await fs.readFile(MANIFEST_PATH, 'utf8');
    const relPaths = [...manifestSrc.matchAll(/"((?:limitless-hoops|us\/colorado)\/[^"]+\.(?:svg|png|jpg))"/g)].map(
      (m) => m[1],
    );
    if (relPaths.length !== verifiedFiles) {
      throw new Error(
        `Manifest references ${relPaths.length} assets, expected ${verifiedFiles}`,
      );
    }
    for (const rel of relPaths) {
      await fs.access(path.join(BRAND_DIR, rel));
    }
    manifestChecked = true;
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  console.log(
    `Verified 1 company + ${teamCount} teams, ${verifiedFiles} brand asset files` +
      (manifestChecked ? ', and generated manifest paths.' : ' (manifest not generated yet).'),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
