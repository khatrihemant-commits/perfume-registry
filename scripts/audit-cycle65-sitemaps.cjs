'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),base='https://www.perfumeregistry.com';
async function audit(){const manifest=JSON.parse(fs.readFileSync('public/assets/sitemap-manifest.json')),files=['sitemap.xml','sitemap-es.xml',...manifest.shards.map(s=>s.file)],worker=require('./audit-route-rendering.cjs').createWorker(),statuses={};try{for(const file of files){const r=await worker.dispatchFetch(base+'/'+file,{redirect:'manual'});assert.equal(r.status,200,file);assert.match(r.headers.get('content-type'),/xml/);assert.equal(await r.text(),fs.readFileSync('public/'+file,'utf8'));statuses[file]=r.status;}}finally{await worker.dispose();}
 const code=`import json,xml.etree.ElementTree as E
from pathlib import Path
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','h':'http://www.w3.org/1999/xhtml'}
base='https://www.perfumeregistry.com'
m=json.loads(Path('public/assets/sitemap-manifest.json').read_text())
root=E.parse('public/sitemap.xml').getroot()
assert root.tag=='{'+ns['s']+'}sitemapindex'
assert [n.text for n in root.findall('s:sitemap/s:loc',ns)]==[base+'/'+s['file'] for s in m['shards']]
spanish=E.parse('public/sitemap-es.xml').getroot()
assert [n.text for n in spanish.findall('s:sitemap/s:loc',ns)]==[base+'/'+s['file'] for s in m['shards'] if s['language']=='es']
seen=set()
for shard in m['shards']:
 p=Path('public')/shard['file']; assert p.stat().st_size<50000000
 r=E.parse(p).getroot(); assert r.tag=='{'+ns['s']+'}urlset'
 nodes=r.findall('s:url',ns);assert 0<len(nodes)<50000;assert len(nodes)==shard['urls']
 for n in nodes:
  u=n.find('s:loc',ns).text;assert u.startswith(base+'/') and '?' not in u and '#' not in u and u not in seen
  seen.add(u);links={x.attrib['hreflang']:x.attrib['href'] for x in n.findall('h:link',ns)}
  assert set(links)=={'en','es','x-default'} and links['x-default']==links['en']
  assert links[shard['language']]==u
  assert all(x.startswith(base+'/') for x in links.values())
source=set()
for file in ['sitemap.xml','sitemap-es.xml']:
 source.update(n.text for n in E.parse(file).getroot().findall('s:url/s:loc',ns))
assert source==seen
assert set(json.loads(Path('scripts/cycle63-64-legacy-urls.json').read_text())['urls'])<=seen
assert len(seen)==m['total']
print(json.dumps({'xmlParser':'Python ElementTree (no external dependency)','canonicalUrls':len(seen),'errors':[]}))
`;
 const parsed=spawnSync('python3',['-c',code],{encoding:'utf8',timeout:30000});assert.equal(parsed.status,0,parsed.stderr);return {...manifest,httpStatuses:statuses,validation:JSON.parse(parsed.stdout)};
}
module.exports={audit};if(require.main===module)audit().then(r=>{fs.writeFileSync('docs/seo-cycle-65-66-sitemap-verification.json',JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r));}).catch(e=>{console.error(e);process.exitCode=1;});
