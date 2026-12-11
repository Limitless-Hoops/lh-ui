#!/usr/bin/env node
/**
 * Syncs all brand metadata and assets (SVG, PNG, and artwork JPG) from
 * https://limitlesshoops.com/brand.html into brand/.
 *
 * Zero external dependencies — runs on Node 22+.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const BRAND_DIR = path.join(ROOT_DIR, 'brand');
const BRAND_PAGE_URL = 'https://limitlesshoops.com/brand.html';
const ASSET_BASE_URL = 'https://fiftyallstars.com/brand';
const CONCURRENCY = 12;

/** @type {Record<string, { variant: string; formats: Array<'svg' | 'png' | 'jpg'> }>} */
const VARIANT_MAP = {
  teamlogo: { variant: 'mark-on-primary', formats: ['svg', 'png'] },
  colorlogo: { variant: 'mark-color', formats: ['svg', 'png'] },
  blacklogo: { variant: 'mark-color-on-black', formats: ['svg', 'png'] },
  bnwlogo: { variant: 'mark-black', formats: ['svg', 'png'] },
  teamsymbol: { variant: 'stacked-on-primary', formats: ['svg', 'png'] },
  colorsymbol: { variant: 'stacked-color-on-white', formats: ['svg', 'png'] },
  blacksymbol: { variant: 'stacked-color-on-black', formats: ['svg', 'png'] },
  coloricon: { variant: 'horizontal-color', formats: ['svg', 'png'] },
  bnwicon: { variant: 'horizontal-bw', formats: ['svg', 'png'] },
  slogan: { variant: 'slogan', formats: ['svg', 'png'] },
  artwork: { variant: 'artwork', formats: ['jpg'] },
};

/**
 * Canonical motto & typography carried from packages/ui/src/data/denver.ts
 * (not exposed in brand.html text cards).
 */
const TEAM_META = {
  bucks: { font: 'font-team-staatliches', motto: 'RULES OF LIFE: HUNT OR BE HUNTED' },
  bulls: { font: 'font-team-staatliches', motto: 'A STRONG BULL IS SEEN BY ITS SCARS' },
  dragons: { font: 'font-team-flamenco', motto: "LIGHT A FIRE THEY CAN'T PUT OUT!" },
  eagles: { font: 'font-team-staatliches', motto: 'An EAGLE USES THE STORM TO REACH NEW HEIGHTS' },
  gators: { font: 'font-team-staatliches', motto: "DON'T TAUNT THE GATOR... UNTIL AFTER YOU'VE CROSSED THE CREEK" },
  hornets: { font: 'font-team-staatliches', motto: "STIR UP A HORNET'S NEST, NO TELLIN' WHO'S GON' GET STUNG!" },
  jokers: { font: 'font-team-comicNeue', motto: 'HAHA!' },
  lions: { font: 'font-team-staatliches', motto: 'EVERYONE WANTS TO EAT, BUT FEW ARE WILLING TO HUNT' },
  pirates: { font: 'font-team-nanumBrushScript', motto: 'WORK LIKE A CAPTION, PLAY LIKE A PIRATE' },
  raptors: { font: 'font-team-staatliches', motto: 'FEROCITY IS AN ART ITSELF' },
  sharks: { font: 'font-team-staatliches', motto: 'IN A WORLD FULL OF FISH BE A SHARK!' },
  stars: { font: 'font-team-staatliches', motto: "DON'T JUST LOOK AT THE STARS - BE ONE" },
  tigers: { font: 'font-team-staatliches', motto: "THERE'S NO OFF SWITCH ON A TIGER" },
  vikings: { font: 'font-team-skranji', motto: 'BETTER TO FIGHT AND FALL THAN LIVE WITHOUT HOPE' },
  warriors: { font: 'font-team-staatliches', motto: 'THE TWO MOST POWERFUL WARRIORS ARE PATIENCE AND TIME' },
  wolves: { font: 'font-team-staatliches', motto: 'IT NEVER TROUBLES THE WOLF HOW MANY SHEEP MAY BE...' },
};

const COMPANY_META = {
  id: 'limitless-hoops',
  name: 'Limitless Hoops',
  displayName: 'Limitless Hoops',
  motto: 'BE YOUR OWN HERO',
};

function decodeHtmlEntities(str) {
  return str
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function parseColorField(raw) {
  const match = raw.match(/^(.*?)\s*\((#[0-9a-fA-F]{3,8})\)$/);
  if (!match) {
    throw new Error(`Unable to parse color field: "${raw}"`);
  }
  return {
    hex: match[2].toLowerCase(),
    name: match[1].trim(),
  };
}

function parseEmojiField(raw) {
  // Strip trailing parenthetical HTML entity display like "(&#129420;)"
  const cleaned = raw.replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (!cleaned) {
    throw new Error(`Unable to parse emoji from "${raw}"`);
  }
  return cleaned;
}

function parseBrandHtml(html) {
  const cardRegex = /<div class="gallery (\S+) design">([\s\S]*?)<\/table>/g;
  const entities = [];
  let match;

  while ((match = cardRegex.exec(html)) !== null) {
    const slug = match[1].trim();
    const cardHtml = match[2];

    const cityMatch = cardHtml.match(/class="cityname">([\s\S]*?)<\/span>/);
    const nameMatch = cardHtml.match(/class="teamname">([\s\S]*?)<\/span>/);
    if (!cityMatch || !nameMatch) {
      throw new Error(`Missing city or name in card for "${slug}"`);
    }

    const city = stripTags(cityMatch[1]);
    const name = stripTags(nameMatch[1]);

    const squares = [];
    const squareRegex = /<div class="square"[^>]*>([\s\S]*?)<\/div>/g;
    let sq;
    while ((sq = squareRegex.exec(cardHtml)) !== null) {
      squares.push(stripTags(sq[1]));
    }

    let primaryRaw = '';
    let secondaryRaw = '';
    let emojiRaw = '';
    for (const s of squares) {
      if (s.startsWith('Primary:')) primaryRaw = s.slice('Primary:'.length).trim();
      else if (s.startsWith('Secondary:')) secondaryRaw = s.slice('Secondary:'.length).trim();
      else if (s.startsWith('Emoji:')) emojiRaw = s.slice('Emoji:'.length).trim();
    }

    if (!primaryRaw || !secondaryRaw || !emojiRaw) {
      throw new Error(`Missing Primary/Secondary/Emoji for "${slug}"`);
    }

    const galleryTypes = new Set();
    const typeRegex = new RegExp(`class="gallery ${slug} (\\w+)"`, 'g');
    let tm;
    while ((tm = typeRegex.exec(html)) !== null) {
      if (tm[1] !== 'design') {
        galleryTypes.add(tm[1]);
      }
    }

    entities.push({
      slug,
      city,
      name,
      colors: {
        primary: parseColorField(primaryRaw),
        secondary: parseColorField(secondaryRaw),
      },
      emoji: parseEmojiField(emojiRaw),
      galleryTypes: Array.from(galleryTypes).sort(),
    });
  }

  return entities;
}

async function runWithConcurrency(items, limit, worker) {
  const results = [];
  let idx = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await worker(items[current]);
    }
  });
  await Promise.all(runners);
  return results;
}

function validateAssetBytes(buf, ext, url) {
  if (!buf || buf.byteLength === 0) {
    throw new Error(`Empty response body for ${url}`);
  }
  if (ext === 'png') {
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    if (!isPng) throw new Error(`Invalid PNG header for ${url}`);
  } else if (ext === 'jpg') {
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (!isJpg) throw new Error(`Invalid JPEG header for ${url}`);
  } else if (ext === 'svg') {
    const text = buf.toString('utf8', 0, Math.min(buf.byteLength, 512));
    if (!text.includes('<svg') && !text.includes('<?xml')) {
      throw new Error(`Invalid SVG content for ${url}`);
    }
  }
}

async function main() {
  console.log(`Fetching ${BRAND_PAGE_URL}...`);
  const res = await fetch(BRAND_PAGE_URL, {
    headers: { 'User-Agent': 'limitless-hoops-lh-ui-sync/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${BRAND_PAGE_URL}: HTTP ${res.status}`);
  }
  const html = await res.text();
  const entities = parseBrandHtml(html);

  if (entities.length !== 17) {
    throw new Error(`Expected 17 entities (1 company + 16 teams), found ${entities.length}`);
  }

  /** @type {Array<{ url: string; dest: string; ext: 'svg' | 'png' | 'jpg' }>} */
  const downloads = [];
  let jsonCount = 0;

  for (const entity of entities) {
    const isCompany = entity.slug === 'lhhoops';
    const remoteName = isCompany ? 'LH' : entity.slug;
    const filePrefix = isCompany ? 'limitless-hoops' : entity.slug;
    const targetDir = isCompany
      ? path.join(BRAND_DIR, 'limitless-hoops')
      : path.join(BRAND_DIR, 'us', 'colorado', entity.city.toLowerCase(), entity.slug);

    await fs.mkdir(targetDir, { recursive: true });

    if (isCompany) {
      const brandJson = {
        id: COMPANY_META.id,
        name: COMPANY_META.name,
        displayName: COMPANY_META.displayName,
        motto: COMPANY_META.motto,
        emoji: entity.emoji,
        colors: entity.colors,
      };
      await fs.writeFile(
        path.join(targetDir, 'brand.json'),
        JSON.stringify(brandJson, null, 2) + '\n',
        'utf8',
      );
      jsonCount++;
    } else {
      const meta = TEAM_META[entity.slug];
      if (!meta) {
        throw new Error(`Missing TEAM_META entry for team "${entity.slug}"`);
      }
      const teamJson = {
        id: entity.slug,
        name: entity.name,
        displayName: `${entity.city} ${entity.name}`,
        city: entity.city,
        state: 'Colorado',
        country: 'US',
        motto: meta.motto,
        font: meta.font,
        emoji: entity.emoji,
        colors: entity.colors,
      };
      await fs.writeFile(
        path.join(targetDir, 'team.json'),
        JSON.stringify(teamJson, null, 2) + '\n',
        'utf8',
      );
      jsonCount++;
    }

    for (const siteType of entity.galleryTypes) {
      const mapping = VARIANT_MAP[siteType];
      if (!mapping) {
        throw new Error(`Unmapped gallery type "${siteType}" on "${entity.slug}"`);
      }
      for (const ext of mapping.formats) {
        const url =
          siteType === 'artwork'
            ? `${ASSET_BASE_URL}/artwork/${remoteName}.jpg`
            : `${ASSET_BASE_URL}/${siteType}/${ext}/${remoteName}.${ext}`;
        const filename = `${filePrefix}-${mapping.variant}.${ext}`;
        downloads.push({
          url,
          dest: path.join(targetDir, filename),
          ext,
        });
      }
    }
  }

  console.log(`Downloading ${downloads.length} brand assets (concurrency ${CONCURRENCY})...`);
  await runWithConcurrency(downloads, CONCURRENCY, async (item) => {
    const assetRes = await fetch(item.url, {
      headers: { 'User-Agent': 'limitless-hoops-lh-ui-sync/1.0' },
    });
    if (!assetRes.ok) {
      throw new Error(`HTTP ${assetRes.status} downloading ${item.url}`);
    }
    const buf = Buffer.from(await assetRes.arrayBuffer());
    validateAssetBytes(buf, item.ext, item.url);
    await fs.writeFile(item.dest, buf);
  });

  console.log(`Sync complete: ${jsonCount} metadata JSON files and ${downloads.length} asset files written.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
