// Boost make.fun's newest posts on X — entry program.
// Validates the POSTS.json list of X quote posts and copies it to the
// output directory together with a deterministic summary.
// Node 22, stdlib only: no network, no wall clock, no files outside the repo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? '/output';

const POST_URL_RE = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message) {
  throw new Error(message);
}

let postsPath = path.join(BOT_DIR, 'POSTS.json');
if (!fs.existsSync(postsPath)) {
  // Fall back to the directory holding main.ts.
  const here = path.dirname(fileURLToPath(import.meta.url));
  postsPath = path.join(here, 'POSTS.json');
}
const raw = fs.readFileSync(postsPath, 'utf8');
const parsed = JSON.parse(raw);

if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
  fail('POSTS.json must be a JSON object');
}
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  fail('posts must be an array of 1-4 items');
}

const handles = new Set();
for (const item of parsed.posts) {
  if (typeof item !== 'string' || !POST_URL_RE.test(item)) {
    fail(`bad post URL: ${String(item)}`);
  }
  const handle = item.split('/')[3];
  if (handle !== 'huzhangjun21') {
    fail(`post is not from huzhangjun21: ${item}`);
  }
  handles.add(handle);
}
if (handles.size !== 1) {
  fail('all posts must be from the same X account');
}
if (new Set(parsed.posts).size !== parsed.posts.length) {
  fail('duplicate post URLs');
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUTPUT_DIR, 'POSTS.json'), raw, { mode: 0o644 });
const summary = {
  competition: 'boost-x-daily-20261210-2000',
  account: [...handles][0],
  posts: parsed.posts,
  count: parsed.posts.length,
};
fs.writeFileSync(
  path.join(OUTPUT_DIR, 'summary.json'),
  JSON.stringify(summary, null, 2) + '\n',
  { mode: 0o644 },
);
