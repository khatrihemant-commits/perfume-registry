'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
function fail(err) { console.error(err.message); process.exitCode = 1; }
(async () => {
  const directory = process.argv[2];
  if (!directory) throw new Error('Pass the FINAL static-assets output directory');
  const sha = process.env.GITHUB_SHA || process.env.CF_PAGES_COMMIT_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error('Invalid deployment commit SHA');
  const dest = path.join(directory, '.well-known');
  await fs.mkdir(dest, { recursive: true });
  await fs.writeFile(path.join(dest, 'indexing-deployment.txt'), sha + '\n');
  console.log(`Deployment marker written for ${sha}`);
})().catch(fail);
