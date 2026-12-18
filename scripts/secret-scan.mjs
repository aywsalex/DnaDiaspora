#!/usr/bin/env node
// Secret scan. Usage:
//   node scripts/secret-scan.mjs            -> every file tracked by git (run before committing and in CI)
//   node scripts/secret-scan.mjs <dir>      -> every file under <dir> (used on dist/ before publishing)
// Exits 1 when anything that looks like a credential is found.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

export const SECRET_PATTERNS = [
  ['Supabase secret key', /\bsb_secret_[A-Za-z0-9_-]{10,}/],
  ['Resend API key', /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/],
  ['GitHub token', /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{40,}/],
  ['Private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Postgres URL with password', /postgres(?:ql)?:\/\/[^:\s/]+:[^@\s]{6,}@(?!localhost|127\.0\.0\.1)/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Secret assigned in env style', /^(?:RESEND_API_KEY|NOTIFY_WEBHOOK_SECRET|SUPABASE_SERVICE_ROLE_KEY|SUPABASE_DB_PASSWORD)[ \t]*=[ \t]*[^\s#]{8,}/m],
];

// A JWT whose payload says role=service_role is a Supabase service-role key.
function serviceRoleJwt(text) {
  for (const m of text.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g)) {
    try {
      const payload = JSON.parse(Buffer.from(m[1], 'base64url').toString('utf8'));
      if (payload.role === 'service_role') return true;
    } catch { /* not a JWT */ }
  }
  return false;
}

const BINARY = /\.(webp|png|jpe?g|gif|woff2?|ico|zip|pdf)$/i;
const FORBIDDEN_FILES = [/(^|\/)\.env(\.(?!example$)[^/]*)?$/, /(^|\/)\.env$/, /\.pem$/, /\.key$/, /(^|\/)supabase\/\.temp\//];

export function scanFiles(files, root = '.') {
  const findings = [];
  for (const rel of files) {
    if (FORBIDDEN_FILES.some((re) => re.test(rel))) findings.push([rel, 'file type that must never be committed or published']);
    if (BINARY.test(rel)) continue;
    let text;
    try { text = fs.readFileSync(path.join(root, rel), 'utf8'); } catch { continue; }
    for (const [name, re] of SECRET_PATTERNS) if (re.test(text)) findings.push([rel, name]);
    if (serviceRoleJwt(text)) findings.push([rel, 'Supabase service-role JWT']);
  }
  return findings;
}

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full, base) : [path.relative(base, full)];
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2];
  const files = dir ? walk(dir) : execSync('git ls-files -z', { encoding: 'utf8' }).split('\0').filter(Boolean);
  const findings = scanFiles(files, dir || '.');
  if (findings.length) {
    console.error(`Secret scan FAILED (${findings.length}):`);
    for (const [f, why] of findings) console.error(`  ${f}: ${why}`);
    process.exit(1);
  }
  console.log(`Secret scan passed: ${files.length} files, no credentials found.`);
}
