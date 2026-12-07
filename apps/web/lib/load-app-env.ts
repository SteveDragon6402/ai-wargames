import { config as loadDotenv } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Load monorepo secrets the same way for Séjour / Épicerie / Georgia.
 *
 * Next only auto-loads `.env*` from `apps/web`. Our keys usually live in the
 * repo-root `.env` / `.env.local` (gitignored + cursorignored), which
 * `next.config.ts` also loads. API routes re-call this so workers pick up the
 * same files even if cwd drifts (apps/web vs repo root).
 */
export function loadAppEnv(): void {
  const cwd = process.cwd();
  const candidates = [
    // Typical: next/turbo cwd = apps/web → repo root is ../..
    resolve(cwd, "../../.env"),
    resolve(cwd, "../../.env.local"),
    // cwd itself (apps/web or repo root)
    resolve(cwd, ".env"),
    resolve(cwd, ".env.local"),
    // one level up
    resolve(cwd, "../.env"),
    resolve(cwd, "../.env.local"),
    // cwd = repo root
    resolve(cwd, "apps/web/.env"),
    resolve(cwd, "apps/web/.env.local"),
  ];

  const seen = new Set<string>();
  for (const path of candidates) {
    if (seen.has(path)) continue;
    seen.add(path);
    if (!existsSync(path)) continue;
    loadDotenv({ path, override: true });
  }
}
