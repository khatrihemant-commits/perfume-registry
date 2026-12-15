'use strict';
// Disjoint page output task, joined before copying shells or running audits.
const {execFileSync}=require('node:child_process');
for(const file of ['generate-product-pages.js','fix-product-identifiers.js'])execFileSync(process.execPath,[require('node:path').join(__dirname,file)],{cwd:require('node:path').resolve(__dirname,'..'),env:{...process.env,PRODUCTS_OUTPUT_DIR:'public/products'},stdio:'inherit'});
