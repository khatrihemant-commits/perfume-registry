'use strict';
// Reviewed historical comparisons, retained only for unchanged identities.
// The two supplier-missing listings may be shown solely as explicitly
// unavailable historical comparisons, never as orderable inventory.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),{linkable}=require('./catalog-link-priority.cjs');
const raw=fs.readFileSync(path.join(__dirname,'../data/spanish-ranking-retained-cycle71.json'));
if(crypto.createHash('sha256').update(raw).digest('hex')!=='ec5d7d3d9a841faa7097172a9e28f40e8ddf8649b54266844ecf5c3df70c989f')throw Error('Protected comparison fixture changed');
const owners=JSON.parse(raw).owners,pins=require('../../deliverables/buyer-roadmap-pairs-61-65/retention.json').files;
for(const row of Object.values(owners))if(pins[row.historicalFile]!==row.historicalSHA256)throw Error('Protected comparison historical pin changed');
const identical=(p,r)=>p&&['id','slug','name','type','size','brand'].every(k=>p[k]===r[k]);
function unavailable(p,slug){const records=slug?[owners[slug]].filter(Boolean):Object.values(owners);return records.some(owner=>owner.missing.includes(String(p?.id))&&owner.rows.some(row=>identical(p,row)))&&p.catalog_status==='missing_from_supplier'&&p.orderable===false&&p.in_stock===false;}
function selected(def,catalog){const owner=owners[def.slug];if(!owner)return null;const byId=new Map(catalog.map(p=>[String(p.id),p])),seen=new Set(),items=[];for(const row of owner.rows){const p=byId.get(row.id);if(!identical(p,row)||seen.has(row.id)||!(linkable(p)||unavailable(p,def.slug)))return null;seen.add(row.id);items.push(p);}return items.length===12?items:null;}
module.exports={selected,unavailable};
