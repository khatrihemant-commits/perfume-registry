'use strict';
// Run against an unchanged baseline build, before applying this integration.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),root=path.resolve(__dirname,'../..');
const out={files:{},manifest:JSON.parse(fs.readFileSync(path.join(root,'public/assets/sitemap-manifest.json'))),sitemaps:{}};
for(const dir of ['public/guide-content','public/guide-content-es'])for(const f of fs.readdirSync(path.join(root,dir))){const file=dir+'/'+f;out.files[file]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');}
for(const file of ['sitemap.xml','sitemap-es.xml'])out.sitemaps[file]=require('../../scripts/lib/sitemap-urlset.cjs').entries(fs.readFileSync(path.join(root,file),'utf8'),{serialize:false}).map(e=>e.location);
if(!process.argv[2])throw Error('Supply an external baseline JSON output path');fs.writeFileSync(process.argv[2],JSON.stringify(out));
