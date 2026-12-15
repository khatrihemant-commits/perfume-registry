#!/usr/bin/env node
/* Offline patcher for the owner's private external Worker backup. Never deploys. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';

export function patchOrdersWorker(source) {
  if (source.includes('stripe-webhook-verification:start') || source.includes('stripeWebhookGuard(')) throw Error('Already guarded; review manually');
  const route = "if (path.includes('/stripe-webhook'))";
  const handler = 'async function handleStripeWebhook(request, env, store, ctx) {';
  for (const anchor of [route, handler]) if (source.split(anchor).length !== 2) throw Error('Unexpected source structure; no output written');
  const helper = fs.readFileSync(new URL('../workers/stripe-webhook-verification.mjs', import.meta.url), 'utf8').replace('export async function ', 'async function ');
  let output = source.replace(route, "if (new Set(['/stripe-webhook', '/api/stripe-webhook']).has(path || '/'))");
  output = output.replace(handler, handler + '\n  const signatureFailure = await stripeWebhookGuard(request, env);\n  if (signatureFailure) return signatureFailure;');
  return '// stripe-webhook-verification:start\n' + helper + '// stripe-webhook-verification:end\n\n' + output;
}
function syntaxCheck(source, label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orders-syntax-'));
  try {
    const file = path.join(dir, 'worker.mjs'); fs.writeFileSync(file, source, {mode:0o600});
    const result = spawnSync(process.execPath, ['--check', file], {encoding:'utf8'});
    // No source snippets in errors: the private baseline can contain customer data.
    if (result.status !== 0) throw Error(label + ' is not valid standalone module JavaScript; obtain the exact Cloudflare source. No output written.');
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
}
export function prepare(input, output) {
  if (!input || !output || path.resolve(input) === path.resolve(output) || fs.existsSync(output)) throw Error('Use distinct input and NEW output paths; existing files are never overwritten');
  const source = fs.readFileSync(input, 'utf8'); syntaxCheck(source, 'Input');
  const patched = patchOrdersWorker(source); syntaxCheck(patched, 'Output');
  fs.writeFileSync(output, patched, {mode:0o600, flag:'wx'});
  return {ok:true, deployed:false, sourceSha256:createHash('sha256').update(source).digest('hex'), outputSha256:createHash('sha256').update(patched).digest('hex')};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 4) throw Error('Usage: node scripts/prepare-orders-api-webhook-guard.mjs PRIVATE_INPUT.js PRIVATE_NEW_OUTPUT.mjs');
    console.log(JSON.stringify(prepare(process.argv[2], process.argv[3])));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
