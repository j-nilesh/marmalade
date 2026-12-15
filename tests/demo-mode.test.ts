import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createMarmaladeApp } from '../src/server/app.js';
import {
  DEMO_CREDENTIALS,
  formatDemoBanner,
  isDemoModeEnabled,
  resolveDemoDbPath,
} from '../src/server/demo.js';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('Local Demo Mode (MARMALADE_DEMO)', () => {
  it('detects MARMALADE_DEMO flag accurately', () => {
    expect(isDemoModeEnabled({ MARMALADE_DEMO: 'true' })).toBe(true);
    expect(isDemoModeEnabled({ MARMALADE_DEMO: '1' })).toBe(true);
    expect(isDemoModeEnabled({ MARMALADE_DEMO: 'false' })).toBe(false);
    expect(isDemoModeEnabled({})).toBe(false);
  });

  it('refuses to start demo mode when a non-temp database already exists', () => {
    const fakeProjectDir = join(process.cwd(), '.tmp-demo-guard-test');
    tempDirs.push(fakeProjectDir);
    const dbFile = join(fakeProjectDir, 'marmalade.db');
    // Create directory & dummy file outside os.tmpdir()
    const { mkdirSync } = require('node:fs');
    mkdirSync(fakeProjectDir, { recursive: true });
    writeFileSync(dbFile, 'existing-family-db');

    expect(() => resolveDemoDbPath(dbFile)).toThrow(
      /Refusing to start MARMALADE_DEMO=true/
    );
  });

  it('returns an ephemeral path inside tmpdir when no existing DB blocks it', () => {
    const missingPath = join(process.cwd(), 'nonexistent-dir', 'marmalade.db');
    const resolved = resolveDemoDbPath(missingPath);
    expect(resolved.startsWith(tmpdir())).toBe(true);
    expect(resolved.endsWith('.db')).toBe(true);
  });

  it('seeds a demo family, auto-logs into child treehouse, and supports role switching', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'marmalade-demo-test-'));
    tempDirs.push(dir);
    const { app, db } = createMarmaladeApp({
      dbPath: join(dir, 'demo.db'),
      demoMode: true,
    });

    try {
      // 1. Bootstrap auto-signs visitor into Juniper's child treehouse
      const bootRes = await app.request('/api/bootstrap');
      expect(bootRes.status).toBe(200);
      const setCookieHeader = bootRes.headers.get('set-cookie') || '';
      expect(setCookieHeader).toContain('marmalade_session=');
      const boot = (await bootRes.json()) as any;
      expect(boot.initialized).toBe(true);
      expect(boot.demoMode).toBe(true);
      expect(boot.user?.role).toBe('child');
      expect(boot.user?.username).toBe(DEMO_CREDENTIALS.childUsername);
      expect(boot.artifacts.length).toBeGreaterThanOrEqual(2);
      expect(boot.csrfToken).toBeTruthy();

      const cookiePair = setCookieHeader.split(';')[0];

      // 2. Switch to Parent Dashboard with one call
      const switchRes = await app.request('/api/demo/switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiePair,
          'X-Marmalade-CSRF': boot.csrfToken,
        },
        body: JSON.stringify({ role: 'parent' }),
      });
      expect(switchRes.status).toBe(200);
      const parentCookie = (switchRes.headers.get('set-cookie') || '').split(';')[0];
      const switchData = (await switchRes.json()) as any;
      expect(switchData.user?.role).toBe('parent');
      expect(switchData.user?.username).toBe(DEMO_CREDENTIALS.parentUsername);

      // 3. Parent onboarding is marked completed so dashboard opens directly
      const expRes = await app.request('/api/parent/experience', {
        headers: { Cookie: parentCookie },
      });
      expect(expRes.status).toBe(200);
      const exp = (await expRes.json()) as any;
      expect(exp.completed).toBe(true);

      // 4. Logout sets signed-out marker so bootstrap does not immediately re-login
      const logoutRes = await app.request('/api/auth/logout', {
        method: 'POST',
        headers: {
          Cookie: parentCookie,
          'X-Marmalade-CSRF': switchData.csrfToken,
        },
      });
      expect(logoutRes.status).toBe(200);
      const logoutCookies = logoutRes.headers.getSetCookie
        ? logoutRes.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
        : (logoutRes.headers.get('set-cookie') || '');

      const afterLogoutBoot = await app.request('/api/bootstrap', {
        headers: { Cookie: logoutCookies },
      });
      const afterLogoutData = (await afterLogoutBoot.json()) as any;
      expect(afterLogoutData.user).toBeNull();
      expect(afterLogoutData.demoMode).toBe(true);

      // 5. Demo credentials work via normal login
      const loginRes = await app.request('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: DEMO_CREDENTIALS.parentUsername,
          password: DEMO_CREDENTIALS.parentPassword,
        }),
      });
      expect(loginRes.status).toBe(200);
    } finally {
      db.close();
    }
  });

  it('does not expose /api/demo/switch when demoMode is disabled', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'marmalade-nodemo-test-'));
    tempDirs.push(dir);
    const { app, db } = createMarmaladeApp({
      dbPath: join(dir, 'normal.db'),
      demoMode: false,
    });
    try {
      const res = await app.request('/api/demo/switch', { method: 'POST' });
      expect(res.status).toBe(404);
    } finally {
      db.close();
    }
  });

  it('formats demo banner with URL and both logins', () => {
    const banner = formatDemoBanner(4120);
    expect(banner).toContain('http://localhost:4120');
    expect(banner).toContain(DEMO_CREDENTIALS.childUsername);
    expect(banner).toContain(DEMO_CREDENTIALS.childPassword);
    expect(banner).toContain(DEMO_CREDENTIALS.parentUsername);
    expect(banner).toContain(DEMO_CREDENTIALS.parentPassword);
  });
});
