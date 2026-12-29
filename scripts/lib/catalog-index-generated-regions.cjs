'use strict';
// Read-only historical audit: validate current bodies with their existing pure
// generators, then restore the historical bodies. All other bytes stay pinned.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function restore(source,expected){
 if(sha(source)===expected)return source;
 const pin=require('../data/catalog-index-generated-regions.json');assert.equal(pin.historicalSHA256,expected);
 const catalog=require('../../products.json'),featured=require('../../assets/featured-picks.js'),hubs=Object.fromEntries(require('./brand-directory.cjs').brands().map(b=>[b.slug,{name:b.name}]));
 const generated={categoryGrid:require('../../assets/home-categories.js').cards(catalog),featuredScroll:featured.cards(catalog,false,true),moreGrid:featured.cards(featured.more(catalog),false,true),brandPills:require('../../assets/storefront-ui.js').brandLinks(catalog,hubs)};
 for(const row of pin.regions){const matches=[...source.matchAll(new RegExp(row.pattern,'g'))];assert.equal(matches.length,1,'Unreviewed integrated index change: '+row.name);assert.equal(matches[0][2],generated[row.name],'Unreviewed integrated index change: '+row.name);source=source.replace(new RegExp(row.pattern),(_,open,body,close)=>open+row.before+close);}
 assert.equal(sha(source),expected,'Unreviewed integrated index change outside generated bodies');return source;
}
module.exports={restore};
