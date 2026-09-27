'use strict';
const fs = require('node:fs/promises');
const { collectSitemap, fail } = require('./lib/common');
(async () => {
  if (!process.argv[2]) throw new Error('Usage: node scripts/collect-sitemap.js OUTPUT_PATH');
  await fs.writeFile(process.argv[2], JSON.stringify(await collectSitemap(), null, 2) + '\n');
})().catch(fail);
