import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "node:path";

// Repo-root + apps/web env (gitignored / cursorignored). Keep in sync with lib/load-app-env.ts.
for (const rel of ["../../.env", "../../.env.local", ".env", ".env.local"] as const) {
  config({ path: resolve(__dirname, rel), override: true });
}

const nextConfig: NextConfig = {};

export default nextConfig;
