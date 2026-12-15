import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectLocalOllama } from '../src/server/providers/ollama.js';
import { createMarmaladeApp } from '../src/server/app.js';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('Opt-in Local Ollama Detection', () => {
  it('detects running Ollama and recommends a preferred installed model', async () => {
    const mockFetch = (async (url: string | URL) => {
      if (String(url).startsWith('http://127.0.0.1:11434/api/tags')) {
        return new Response(
          JSON.stringify({
            models: [{ name: 'phi3:mini' }, { name: 'llama3.2:3b' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      throw new Error('ECONNREFUSED');
    }) as typeof fetch;

    const result = await detectLocalOllama('http://127.0.0.1:11434', mockFetch);
    expect(result.ok).toBe(true);
    expect(result.reachable).toBe(true);
    expect(result.baseUrl).toBe('http://127.0.0.1:11434');
    expect(result.models).toEqual(['phi3:mini', 'llama3.2:3b']);
    expect(result.recommendedModel).toBe('llama3.2:3b');
  });

  it('reports reachable but empty when Ollama has no models pulled', async () => {
    const mockFetch = (async () =>
      new Response(JSON.stringify({ models: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch;

    const result = await detectLocalOllama('http://127.0.0.1:11434', mockFetch);
    expect(result.ok).toBe(false);
    expect(result.reachable).toBe(true);
    expect(result.models).toEqual([]);
    expect(result.details).toContain('ollama pull');
  });

  it('reports unreachable cleanly when no Ollama server responds', async () => {
    const mockFetch = (async () => {
      throw new Error('ECONNREFUSED');
    }) as typeof fetch;

    const result = await detectLocalOllama('http://127.0.0.1:11434', mockFetch);
    expect(result.ok).toBe(false);
    expect(result.reachable).toBe(false);
    expect(result.baseUrl).toBeNull();
    expect(result.models).toEqual([]);
  });

  it('requires parent auth + CSRF on POST /api/parent/providers/local_ollama/detect', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'marmalade-ollama-route-'));
    tempDirs.push(dir);
    const { app, db } = createMarmaladeApp({
      dbPath: join(dir, 'test.db'),
      demoMode: true,
    });
    try {
      // Unauthenticated request fails
      const unauthRes = await app.request(
        '/api/parent/providers/local_ollama/detect',
        { method: 'POST' }
      );
      expect(unauthRes.status).toBe(401);

      // Child session is forbidden
      const bootRes = await app.request('/api/bootstrap');
      const childCookie = (bootRes.headers.get('set-cookie') || '').split(';')[0];
      const boot = (await bootRes.json()) as any;

      const childRes = await app.request(
        '/api/parent/providers/local_ollama/detect',
        {
          method: 'POST',
          headers: {
            Cookie: childCookie,
            'X-Marmalade-CSRF': boot.csrfToken,
          },
        }
      );
      expect(childRes.status).toBe(403);
    } finally {
      db.close();
    }
  });
});
