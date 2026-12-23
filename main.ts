// Round 20261223-2000 Boost X entry: sanity-check the quote list, then
// hand an unchanged copy to the output folder the harness reads.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const sourceDir = process.env.MAKEFUN_BOT_DIR ?? root;
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(root, "out");

type PostList = { posts: string[] };

function loadPosts(): string[] {
  const text = readFileSync(join(sourceDir, "POSTS.json"), "utf8");
  const parsed = JSON.parse(text) as Partial<PostList>;
  if (!Array.isArray(parsed.posts)) {
    throw new Error("POSTS.json must hold a posts array");
  }
  return parsed.posts;
}

const posts = loadPosts();
if (posts.length === 0 || posts.length > 4) {
  throw new Error(`expected between 1 and 4 posts, found ${posts.length}`);
}

const addressShape = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const ids = new Set<string>();
let account = "";
for (const address of posts) {
  const match = typeof address === "string" ? address.match(addressShape) : null;
  if (!match) throw new Error(`not an X status address: ${String(address)}`);
  const [, handle, id] = match;
  if (account === "") account = handle;
  if (handle !== account) throw new Error("every post must be from one account");
  if (ids.has(id)) throw new Error(`post ${id} is listed twice`);
  ids.add(id);
}

mkdirSync(targetDir, { recursive: true });
writeFileSync(
  join(targetDir, "POSTS.json"),
  JSON.stringify({ posts }, null, 2) + "\n",
  "utf8",
);
console.log(`checked ${posts.length} quotes by @${account}; copy written`);
