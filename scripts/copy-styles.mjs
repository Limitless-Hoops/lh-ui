#!/usr/bin/env node
/**
 * Copies stylesheet entrypoints from src/styles/ to dist/styles/.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_STYLES = path.join(ROOT_DIR, 'src', 'styles');
const DIST_STYLES = path.join(ROOT_DIR, 'dist', 'styles');

await fs.mkdir(DIST_STYLES, { recursive: true });
for (const file of ['globals.css', 'theme.css']) {
  await fs.copyFile(path.join(SRC_STYLES, file), path.join(DIST_STYLES, file));
}
console.log('Copied styles to dist/styles/.');
