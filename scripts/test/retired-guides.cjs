'use strict';
// Guides retired by scripts/data/retired-guide-routes.json 301 to a replacement and publish no page.
const retired=require('../data/retired-guide-routes.json');
const slugs=new Set(retired.map(r=>r.slug)),paths=new Set(retired.flatMap(r=>[r.en,r.es]));
module.exports={retired,isRetired:slug=>slugs.has(slug),live:list=>list.filter(slug=>!slugs.has(slug)),isRetiredPath:p=>paths.has(p)};
