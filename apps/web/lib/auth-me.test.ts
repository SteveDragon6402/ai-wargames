import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { NextRequest } from "next/server";
import { DELETE, GET, POST } from "@/app/api/auth/me/route";
import { SESSION_COOKIE, createSession, getUserBySessionToken } from "@/lib/auth/session";
import { clearDbCacheForTesting, upsertUserWithInvite } from "@/lib/db";

const originalDataDir = process.env.DATA_DIR;
let currentTmpDir: string | null = null;

beforeEach(async () => {
  currentTmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "auth-me-"));
  process.env.DATA_DIR = currentTmpDir;
  clearDbCacheForTesting();
});

afterEach(async () => {
  if (currentTmpDir) {
    await fs.rm(currentTmpDir, { recursive: true, force: true }).catch(() => {});
    currentTmpDir = null;
  }
  process.env.DATA_DIR = originalDataDir;
  clearDbCacheForTesting();
});

function meRequest(method: string, token?: string) {
  const headers = new Headers();
  if (token) headers.set("cookie", `${SESSION_COOKIE}=${token}`);
  return new NextRequest("http://localhost/api/auth/me", { method, headers });
}

test("DELETE /api/auth/me signs the user out the same way POST does", async () => {
  const created = await upsertUserWithInvite({
    email: "logout@testers.local",
    name: "Logout",
    inviteCode: "SEJOUR2026",
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const token = await createSession(created.user.id);
  assert.ok(await getUserBySessionToken(token));

  const signedIn = await GET(meRequest("GET", token));
  const signedInBody = (await signedIn.json()) as { user: { email: string } | null };
  assert.equal(signedInBody.user?.email, "logout@testers.local");

  const deleted = await DELETE(meRequest("DELETE", token));
  assert.equal(deleted.status, 200);
  assert.equal((await deleted.json()).ok, true);
  assert.equal(await getUserBySessionToken(token), null);

  const after = await GET(meRequest("GET", token));
  const afterBody = (await after.json()) as { user: unknown };
  assert.equal(afterBody.user, null);

  const token2 = await createSession(created.user.id);
  const posted = await POST(meRequest("POST", token2));
  assert.equal(posted.status, 200);
  assert.equal(await getUserBySessionToken(token2), null);
});
