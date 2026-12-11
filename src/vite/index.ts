import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';

export interface LimitlessUiOptions {
  /**
   * Path to a local checkout of lh-ui (for example `process.env.LH_UI_PATH`).
   * When set, aliases `@lh/ui` and `@limitless-hoops/ui` directly to `src/`
   * and `brand/` so edits hot-reload without rebuilding or publishing.
   */
  localPath?: string;
  /**
   * Copy `brand/` into `<outDir>/brand` during `vite build`.
   * Set to `false` when brand assets are hosted on an external CDN.
   * @default true
   */
  copy?: boolean;
  /**
   * URL path prefix where brand assets are served in dev and copied in build.
   * @default '/brand'
   */
  urlPrefix?: string;
}

interface MinimalViteServer {
  middlewares: {
    use: (
      fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void,
    ) => void;
  };
}

interface MinimalResolvedConfig {
  command: 'build' | 'serve';
  root: string;
  build: {
    outDir: string;
  };
}

const MIME_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
};

function resolvePkgRoot(localPath?: string): string {
  if (localPath && localPath.trim().length > 0) {
    const resolved = path.resolve(process.cwd(), localPath.trim());
    if (!fs.existsSync(resolved) || !fs.existsSync(path.join(resolved, 'src', 'index.ts'))) {
      throw new Error(
        `limitlessUi({ localPath }): "${resolved}" does not look like a valid lh-ui checkout (missing src/index.ts).`,
      );
    }
    return resolved;
  }

  // Works identically from both src/vite/index.ts and dist/vite/index.js
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
}

function normalizeUrlPrefix(prefix?: string): string {
  const raw = (prefix ?? '/brand').trim();
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.replace(/\/+$/, '') || '/brand';
}

interface AliasEntry {
  find: string | RegExp;
  replacement: string;
}

interface MinimalUserConfig {
  resolve?: { alias?: AliasEntry[] | Record<string, string> };
  server?: { fs?: { allow?: string[] } };
  optimizeDeps?: { exclude?: string[] };
}

interface ConfigPatch {
  optimizeDeps: { exclude: string[] };
  server: { fs: { allow: string[] } };
  resolve?: { alias: AliasEntry[] };
}

export function limitlessUi(options: LimitlessUiOptions = {}) {
  const pkgRoot = resolvePkgRoot(options.localPath);
  const brandDir = path.join(pkgRoot, 'brand');
  const urlPrefix = normalizeUrlPrefix(options.urlPrefix);
  const shouldCopy = options.copy !== false;
  const isLocalMode = Boolean(options.localPath && options.localPath.trim().length > 0);

  let resolvedConfig: MinimalResolvedConfig | undefined;

  return {
    name: 'limitless-hoops-ui',

    config(userConfig: MinimalUserConfig): ConfigPatch {
      const existingAllow = userConfig?.server?.fs?.allow ?? [
        process.cwd(),
        path.resolve(process.cwd(), '..'),
        path.resolve(process.cwd(), '../..'),
      ];
      const fsAllow = Array.from(new Set([...existingAllow, pkgRoot]));

      const existingExclude = userConfig?.optimizeDeps?.exclude ?? [];
      const optimizeExclude = Array.from(
        new Set([...existingExclude, '@lh/ui', '@limitless-hoops/ui']),
      );

      if (!isLocalMode) {
        return {
          optimizeDeps: { exclude: optimizeExclude },
          server: { fs: { allow: fsAllow } },
        };
      }

      const localAliases: AliasEntry[] = [
        {
          find: /^@(?:lh|limitless-hoops)\/ui\/globals\.css$/,
          replacement: path.join(pkgRoot, 'src', 'styles', 'globals.css'),
        },
        {
          find: /^@(?:lh|limitless-hoops)\/ui\/theme\.css$/,
          replacement: path.join(pkgRoot, 'src', 'styles', 'theme.css'),
        },
        {
          find: /^@(?:lh|limitless-hoops)\/ui\/brand\/(.+)$/,
          replacement: `${brandDir}/$1`,
        },
        {
          find: /^@(?:lh|limitless-hoops)\/ui\/brand$/,
          replacement: path.join(pkgRoot, 'src', 'brand', 'index.ts'),
        },
        {
          find: /^@(?:lh|limitless-hoops)\/ui\/utils$/,
          replacement: path.join(pkgRoot, 'src', 'utils', 'index.ts'),
        },
        {
          find: /^@(?:lh|limitless-hoops)\/ui\/vite$/,
          replacement: path.join(pkgRoot, 'src', 'vite', 'index.ts'),
        },
        {
          find: /^@(?:lh|limitless-hoops)\/ui$/,
          replacement: path.join(pkgRoot, 'src', 'index.ts'),
        },
      ];

      const existingAlias = userConfig?.resolve?.alias;
      let mergedAlias: AliasEntry[];
      if (Array.isArray(existingAlias)) {
        mergedAlias = [...localAliases, ...existingAlias];
      } else if (existingAlias && typeof existingAlias === 'object') {
        const objectAliases: AliasEntry[] = Object.entries(existingAlias).map(
          ([find, replacement]) => ({
            find,
            replacement,
          }),
        );
        mergedAlias = [...localAliases, ...objectAliases];
      } else {
        mergedAlias = localAliases;
      }

      return {
        optimizeDeps: { exclude: optimizeExclude },
        server: { fs: { allow: fsAllow } },
        resolve: { alias: mergedAlias },
      };
    },

    configResolved(config: MinimalResolvedConfig) {
      resolvedConfig = config;
    },

    configureServer(server: MinimalViteServer) {
      const prefixSlash = `${urlPrefix}/`;
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          next();
          return;
        }
        const pathname = decodeURIComponent(req.url.split('?')[0]);
        if (!pathname.startsWith(prefixSlash)) {
          next();
          return;
        }

        const rel = pathname.slice(prefixSlash.length);
        const target = path.resolve(brandDir, rel);
        if (!target.startsWith(brandDir + path.sep)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }

        fs.stat(target, (err, stat) => {
          if (err || !stat.isFile()) {
            next();
            return;
          }
          const ext = path.extname(target).toLowerCase();
          res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
          res.setHeader('Content-Length', String(stat.size));
          if (req.method === 'HEAD') {
            res.statusCode = 200;
            res.end();
            return;
          }
          fs.createReadStream(target).pipe(res);
        });
      });
    },

    async closeBundle() {
      if (!shouldCopy || !resolvedConfig || resolvedConfig.command !== 'build') {
        return;
      }
      const subDir = urlPrefix.replace(/^\/+/, '');
      const outBrandDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir, subDir);
      await fsp.mkdir(outBrandDir, { recursive: true });
      await fsp.cp(brandDir, outBrandDir, { recursive: true });
    },
  };
}

export default limitlessUi;
