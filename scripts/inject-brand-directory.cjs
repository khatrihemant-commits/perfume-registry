#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {inject,brands}=require('./lib/brand-directory.cjs');
const target=path.resolve(process.argv[2]||'public');
let count=0;
function visit(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const file=path.join(dir,entry.name);
 if(entry.isDirectory()){if(entry.name!=='_private')visit(file);else {const ai=path.join(file,'ai');if(fs.existsSync(ai))visit(ai);}}
 else if(entry.name.endsWith('.html')){const before=fs.readFileSync(file,'utf8'),after=inject(before);if(after!==before)fs.writeFileSync(file,after);count++;}
}}
visit(target);
console.log(`Brand directory: ${brands().length} canonical hubs across ${count} HTML pages`);
