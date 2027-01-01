'use strict';
// Build output only. Adds the consent-gated OpenAI Ads adapter to storefront
// HTML shells that already use the site consent bridge. Admin stays isolated.
const fs = require('node:fs');
const path = require('node:path');
const marker = 'data-openai-ads';
const scriptSrc = '/assets/openai-ads.js';

function inject(html) {
  if (html.includes(scriptSrc) || html.includes(marker)) return html;
  if (!html.includes('G-JDKC89837Y') && !/data-checkout-page/i.test(html)) return html;
  const core = /<script\b[^>]*\bsrc=["']\/assets\/core\.js(?:\?[^"']*)?["'][^>]*><\/script>/i;
  const match = html.match(core);
  if (!match) return html;
  const defer = /\bdefer\b/i.test(match[0]) ? ' defer' : '';
  return html.replace(match[0], match[0] + '<script src="' + scriptSrc + '"' + defer + ' ' + marker + '></script>');
}

function generate(dir = 'public') {
  let changed = 0;
  function walk(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (entry.name === 'admin.html') continue;
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        walk(file);
      } else if (entry.name.endsWith('.html')) {
        const before = fs.readFileSync(file, 'utf8');
        const after = inject(before);
        if (before !== after) {
          fs.writeFileSync(file, after);
          changed++;
        }
      }
    }
  }
  walk(dir);
  return { changed };
}

module.exports = { inject, generate, marker, scriptSrc };
if (require.main === module) console.log(JSON.stringify(generate(process.argv[2] || 'public')));
