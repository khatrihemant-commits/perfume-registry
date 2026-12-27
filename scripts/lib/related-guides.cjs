'use strict';
// Navigation only: no generated prose, URLs, identities or recommendation claims.
const retained = require('../data/historical-related-guide-owners.json').owners;
const ignored = new Set(('a an and are as at be best buying by choosing cologne colognes de eau for fragrance fragrances guide guides how in is it of on or parfum perfume perfumes questions spray the to unisex what which with your men mens women womens').split(' '));
function terms(guide) {
 return new Set(String(guide.title || '').toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu)?.filter(t => t.length > 2 && !ignored.has(t)) || []);
}
function relatedGuides(guide, library, allowedSlugs, limit = 6) {
 const historical=retained[guide.slug];
 if(historical){
  const allowed=new Set(allowedSlugs);
  return historical.slugs.slice(0,limit).map(slug=>{const target=library[slug];if(!allowed.has(slug)||!target||target.editorialWithdrawn||slug===guide.slug)throw Error('Retained related guide is no longer an eligible audited target: '+guide.slug+' / '+slug);return target;});
 }
 const topic = terms(guide), skus = new Set((guide.featuredSkus || []).map(String));
 return [...new Set(allowedSlugs)].map(slug => library[slug])
  .filter(g => g && g.slug !== guide.slug && !g.editorialWithdrawn)
  .map(g => ({guide:g, score:[...terms(g)].filter(t => topic.has(t)).length +
    (g.featuredSkus || []).filter(id => skus.has(String(id))).length * 10}))
  .filter(g => g.score > 0)
  .sort((a,b) => b.score - a.score || a.guide.slug.localeCompare(b.guide.slug))
  .slice(0, limit).map(g => g.guide);
}
module.exports = {relatedGuides};
