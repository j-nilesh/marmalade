import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { MarmaladeDatabase } from './db/sqlite.js';
import type { UserPublic } from '../shared/types.js';

export const DEMO_CREDENTIALS = {
  parentUsername: 'parent',
  parentDisplayName: 'Parent',
  parentPassword: 'demo-parent',
  childUsername: 'juniper',
  childDisplayName: 'Juniper',
  childPassword: 'demo-child',
} as const;

export function isDemoModeEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  const raw = env.MARMALADE_DEMO?.trim().toLowerCase();
  return raw === 'true' || raw === '1';
}

/**
 * Resolves an ephemeral database path for demo mode.
 * Safety guardrail: refuses to start if an existing non-demo database already
 * exists at the configured path, preventing accidental auth bypass or data mix-up.
 */
export function resolveDemoDbPath(configuredDbPath?: string): string {
  const tempRoot = resolve(tmpdir());
  if (configuredDbPath && configuredDbPath !== ':memory:') {
    const resolvedConfigured = resolve(configuredDbPath);
    const isInsideTemp =
      resolvedConfigured === tempRoot ||
      resolvedConfigured.startsWith(`${tempRoot}/`) ||
      resolvedConfigured.startsWith(`${tempRoot}\\`);
    if (!isInsideTemp && existsSync(resolvedConfigured)) {
      throw new Error(
        `Refusing to start MARMALADE_DEMO=true while an existing database exists at "${resolvedConfigured}". Demo mode uses an ephemeral database and must not run against a family installation.`
      );
    }
  }
  return join(tempRoot, `marmalade-demo-${randomBytes(6).toString('hex')}.db`);
}

export interface SeededDemoFamily {
  parentUser: UserPublic;
  childUser: UserPublic;
}

export function seedDemoFamily(
  db: MarmaladeDatabase,
  nowMs = Date.now()
): SeededDemoFamily {
  if (db.isInitialized()) {
    const parentUser = findUserByRole(db, 'parent');
    const childUser = findUserByRole(db, 'child');
    if (parentUser && childUser) {
      return { parentUser, childUser };
    }
  }

  let timezone = 'UTC';
  try {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (detected) timezone = detected;
  } catch {
    timezone = 'UTC';
  }

  const { parentUser, childUser } = db.initializeFamilySetup({
    parentUsername: DEMO_CREDENTIALS.parentUsername,
    parentDisplayName: DEMO_CREDENTIALS.parentDisplayName,
    parentPassword: DEMO_CREDENTIALS.parentPassword,
    childUsername: DEMO_CREDENTIALS.childUsername,
    childDisplayName: DEMO_CREDENTIALS.childDisplayName,
    childPassword: DEMO_CREDENTIALS.childPassword,
    timezone,
    globalDailyMinutes: 60,
    playDailyMinutes: 30,
    nowMs,
  });

  // Mark parent onboarding complete so evaluators land on the live dashboard
  db.raw
    .prepare(
      'UPDATE experience_settings SET onboarding_completed = 1 WHERE id = 1'
    )
    .run();

  // Seed two sample Treasure Chest items so the chest feels lived-in
  db.saveArtifact({
    title: 'The Lantern Keeper of Moss Creek',
    mode: 'play',
    activityType: 'story_relay',
    content: [
      'Scene 1: Juniper followed the tiny brass lantern floating above the stepping stones at Moss Creek.',
      'Scene 2: An otter wearing a rain hat popped up and asked for help finding three missing river bells.',
      'Scene 3: Together they mapped the creek bends and heard the first bell chiming under the willow roots.',
    ].join('\n\n'),
    nowMs: nowMs - 1000 * 60 * 90,
  });

  db.saveArtifact({
    title: 'How Octopuses Change Color',
    mode: 'research',
    activityType: 'research_note',
    content: [
      'Key findings:',
      '- Octopuses use tiny color sacs called chromatophores to shift shades in less than a second.',
      '- Reflective cells underneath called iridophores help match ocean light and coral textures.',
      '- Scientists still study how their skin senses light directly without using their eyes.',
    ].join('\n'),
    nowMs: nowMs - 1000 * 60 * 45,
  });

  return { parentUser, childUser };
}

export function findUserByRole(
  db: MarmaladeDatabase,
  role: 'parent' | 'child'
): UserPublic | null {
  const row = db.raw
    .prepare(
      'SELECT id, username, display_name, role, seen_first_run_explainer FROM users WHERE role = ? ORDER BY id ASC LIMIT 1'
    )
    .get(role) as
    | {
        id: number;
        username: string;
        display_name: string;
        role: 'parent' | 'child';
        seen_first_run_explainer: number;
      }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    seenFirstRunExplainer: Boolean(row.seen_first_run_explainer),
  };
}

export function formatDemoBanner(port: number): string {
  const url = `http://localhost:${port}`;
  return [
    '',
    '============================================================',
    '  Marmalade Local Demo Mode (ephemeral database)',
    '============================================================',
    `  Open in browser:  ${url}`,
    '  (Opens directly into Juniper’s Child Treehouse)',
    '',
    `  Child login:      ${DEMO_CREDENTIALS.childUsername}  /  ${DEMO_CREDENTIALS.childPassword}`,
    `  Parent login:     ${DEMO_CREDENTIALS.parentUsername}   /  ${DEMO_CREDENTIALS.parentPassword}`,
    '',
    '  All demo data is temporary and cleared when you stop this container.',
    '============================================================',
    '',
  ].join('\n');
}
