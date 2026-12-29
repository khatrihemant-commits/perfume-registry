'use strict';
// Guides that are still published: all slugs minus the approved retired routes.
const retired=new Set(require('../data/retired-guide-routes.json').map(r=>r.slug));
module.exports={retired,liveSlugs:()=>require('../generate-citation-guides.cjs').allSlugs().filter(s=>!retired.has(s))};
