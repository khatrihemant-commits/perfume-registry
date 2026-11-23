'use strict';
const fs=require('node:fs'),path=require('node:path');
const {createSeoPresentation,loadData}=require('./lib/seo-presentation.cjs');
const root=path.resolve(__dirname,'..'),file=path.join(root,'_worker.js'),source=fs.readFileSync(file,'utf8');
const marker=/\/\/ generated-seo-presentation:start[\s\S]*?\/\/ generated-seo-presentation:end/;
if(!marker.test(source))throw Error('Missing edge presentation markers');
const data=loadData();fs.writeFileSync(file,source.replace(marker,()=> '// generated-seo-presentation:start\nconst SEO_PRESENTATION=('+createSeoPresentation.toString()+')('+JSON.stringify(data)+');\n// generated-seo-presentation:end'));
console.log('Generated exact-SKU/brand discovery and bounded edge metadata.');
