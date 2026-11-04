#!/usr/bin/env node
/* Builds a reviewable wrapper from an explicitly supplied current Worker source.
   This script never deploys, and refuses ambiguous or already wrapped sources. */
const fs=require('node:fs'),path=require('node:path');const [input,output]=process.argv.slice(2);
if(!input||!output||path.resolve(input)===path.resolve(output))throw Error('Usage: node scripts/seo-ssr/wrap-spanish-worker.cjs LIVE_WORKER_SOURCE OUTPUT_FILE (different paths)');
let source=fs.readFileSync(input,'utf8'),matches=[...source.matchAll(/\bexport\s+default\s*\{/g)];if(matches.length!==1||source.includes('handleSpanishSEO(')||!/function\s+getFetcher\s*\(/.test(source))throw Error('Unexpected Worker structure. Review manually; no output written.');
const adapter=fs.readFileSync(path.join(__dirname,'spanish-seo-adapter.js'),'utf8').replace(/export async function /g,'async function ');
source=source.replace(/\bexport\s+default\s*\{/,'const originalSpanishWrappedWorker = {');
const wrapper=`\n\n${adapter}\n\nexport default {\n  async fetch(request, env, ctx) {\n    if (new URL(request.url).hostname !== 'www.perfumeregistry.com') return originalSpanishWrappedWorker.fetch(request, env, ctx);\n    const fetcher = getFetcher(env);\n    const localized = await handleSpanishSEO(request, fetcher);\n    if (localized) return localized;\n    const original = await originalSpanishWrappedWorker.fetch(request, env, ctx);\n    return addEnglishSpanishAlternates(request, original, fetcher);\n  }\n};\n`;
fs.writeFileSync(output,source+wrapper);console.log('Generated review-only Worker:',output);
