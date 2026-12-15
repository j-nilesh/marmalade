import { randomBytes } from 'node:crypto';
import { serve } from '@hono/node-server';
import { createMarmaladeApp } from './app.js';
import { resolveDefaultDbPath } from './db/sqlite.js';
import {
  formatDemoBanner,
  isDemoModeEnabled,
  resolveDemoDbPath,
} from './demo.js';

const DEMO_MODE = isDemoModeEnabled();

if (DEMO_MODE) {
  if (!process.env.SESSION_SECRET?.trim() && !process.env.APP_KEY?.trim()) {
    process.env.SESSION_SECRET = randomBytes(32).toString('hex');
  }
} else if (
  process.env.NODE_ENV === 'production' &&
  !process.env.SESSION_SECRET?.trim() &&
  !process.env.APP_KEY?.trim()
) {
  throw new Error(
    'SESSION_SECRET or APP_KEY must be set in production. See SELF_HOSTING.md before upgrading.'
  );
}

const PORT = Number(
  process.env.MARMALADE_PORT ?? process.env.PORT ?? process.env.SPROUT_PORT ?? 4120
);
const HOST =
  process.env.MARMALADE_HOST ??
  process.env.SPROUT_HOST ??
  (process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1');
const CONFIGURED_DB_PATH =
  process.env.MARMALADE_DB_PATH ??
  process.env.SPROUT_DB_PATH ??
  resolveDefaultDbPath();
const DB_PATH = DEMO_MODE
  ? resolveDemoDbPath(CONFIGURED_DB_PATH)
  : CONFIGURED_DB_PATH;

const { app } = createMarmaladeApp({
  dbPath: DB_PATH,
  serveStaticClient: true,
  demoMode: DEMO_MODE,
});

serve(
  {
    fetch: app.fetch,
    port: PORT,
    hostname: HOST,
  },
  (info) => {
    if (DEMO_MODE) {
      console.log(formatDemoBanner(info.port));
    } else {
      console.log(
        `[Marmalade] Self-hosted server listening at http://${info.address}:${info.port} (DB: ${DB_PATH})`
      );
    }
  }
);
