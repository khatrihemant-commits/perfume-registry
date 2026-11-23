'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {eligible,delta}=require('../submit-indexnow');
const base='https://www.perfumeregistry.com';
test('IndexNow only submits changed canonical pages, excluding removals, never utility URLs',()=>{
 const before={[base+'/products/a']:'1',[base+'/guides/removed']:'1',[base+'/track-order']:'1'};
 const after={[base+'/products/a']:'1',[base+'/guides/new']:'2',[base+'/track-order']:'2'};
 assert.deepEqual(delta(before,after),[base+'/guides/new']);
 assert.deepEqual(delta(after,after),[]);
 for(const p of ['/','/shop','/catalog/page/1','/privacy','/cart','/checkout','/track-order','/es/track-order','/es/seguimiento-de-pedido','/es/favoritos','/creator','/scent-quiz','/api/video','/products/null','/products.json','/?sort=price','/#frag'])assert.equal(eligible(base+p),false,p);
 assert.equal(eligible('https://perfumeregistry.com/'),false);
 assert.equal(eligible(base+'/guides/changed'),true);
});
