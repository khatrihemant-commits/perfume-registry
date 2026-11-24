#!/usr/bin/env node
// Offline helper-only refresh. Never alters original business handlers or receipts.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {integrationSnippet} from './prepare-orders-api-integration.mjs';
const [input,output]=process.argv.slice(2);
if(process.argv.length!==4||!input||!output||path.resolve(input)===path.resolve(output)||fs.existsSync(output))throw Error('Use private current integrated input and a NEW output path');
const source=fs.readFileSync(input,'utf8'),start='// orders-review-integration:start',end='// orders-review-integration:end';
if(source.split(start).length!==2||source.split(end).length!==2||!source.startsWith(start))throw Error('Expected exactly one integrated helper block at start');
const offset=source.indexOf(end)+end.length;
const updated=integrationSnippet().trimEnd()+source.slice(offset);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'review-refresh-'));
try{for(const [name,body] of [['input',source],['output',updated]]){const file=path.join(dir,name+'.mjs');fs.writeFileSync(file,body,{mode:0o600});if(spawnSync(process.execPath,['--check',file],{stdio:'ignore'}).status!==0)throw Error('Syntax check failed; no output written');}
fs.writeFileSync(output,updated,{mode:0o600,flag:'wx'});console.log(JSON.stringify({ok:true,businessHandlersUnchanged:true,deployed:false,emailsSent:0}));
}finally{fs.rmSync(dir,{recursive:true,force:true});}
