'use strict';
// Preserve the previous adapter hash, accepting only this exact new-route block.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function restore(source){source=require('./roadmap-thirty-adapter-boundary.cjs').restore(source);const block=fs.readFileSync(path.join(__dirname,'../data/roadmap-twentyfive-adapter-block.txt'),'utf8'),pin=require('../data/roadmap-twentyfive-adapter-boundary.json');assert.equal(sha(block),pin.blockSHA256);assert.equal(source.split(block).length,2,'Exact new-only adapter addition');const restored=source.replace(block,'');require('./merged-spanish-adapter-boundary.cjs').assertRestored('roadmap-twentyfive',sha(restored),pin.beforeSHA256);return restored;}
module.exports={restore};
