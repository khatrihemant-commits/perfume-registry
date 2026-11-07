'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
test('both video rendering paths omit price badges and mark uploads price-free',()=>{
 const admin=fs.readFileSync(path.join(root,'admin.html'),'utf8');
 assert.doesNotMatch(admin,/priceText|RANGOUTLET|parsePrice\(product\)|FREE SHIPPING \$50\+/);
 assert.equal((admin.match(/ctx.fillText\('100% AUTHENTIC • PERFUME REGISTRY'/g)||[]).length,2);
 assert.equal((admin.match(/'X-Video-Price-Free': 'true'/g)||[]).length,2);
 assert.doesNotMatch(admin,/&price=\$\{encodeURIComponent\(p.price/);
 const {parse}=require('acorn');
 for(const script of admin.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))parse(script[1],{ecmaVersion:'latest'});
});
