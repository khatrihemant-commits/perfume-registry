'use strict';
// Restore only the owner-approved exact brandLinks replacement before older boundary checks.
// withBoutiquePresentation was already an allowed presentation-only boundary.
function restore(source){source=require('./cycle71-worker-boundary.cjs').restore(source);for(const p of require('../data/cycle68-worker-presentation.json').replacements){const n=source.split(p.after).length-1;if(n!==1)throw Error('Cycle68 exact presentation replacement changed');source=source.replace(p.after,p.before);}return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
