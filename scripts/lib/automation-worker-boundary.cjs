'use strict';
const acorn=require('acorn'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const addon=".replace('</body>','<script src=\"/assets/shorts-admin.js\" defer></script></body>')";
function outside(source){source=require('./cycle68-worker-boundary.cjs').restore(source);
 const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'}),functions=ast.body.filter(n=>n.type==='FunctionDeclaration'),admin=functions.find(n=>n.id.name==='handleAdmin'),positions=[...source.matchAll(/\.replace\('<\/body>','<script src="\/assets\/shorts-admin\.js" defer><\/script><\/body>'\)/g)];
 assert.ok(positions.length<=1,'Only one admin addon integration is permitted');for(const m of positions)assert.ok(m.index>=admin.start&&m.index+m[0].length<=admin.end,'Addon must stay in authenticated admin delivery');
 const allowed=functions.filter(n=>['publishYouTubeShort','publishNextShort'].includes(n.id.name));assert.equal(allowed.length,2);
 for(const n of allowed.sort((a,b)=>b.start-a.start))source=source.slice(0,n.start)+source.slice(n.end);
 return source.replace(addon,'');
}
function verify(source){const expected=require('../automation-worker-boundary.json');assert.equal(crypto.createHash('sha256').update(outside(source)).digest('hex'),expected.outsideApprovedFunctionsSha256,'Worker outside YouTube functions and approved served-admin addon changed');return true;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={outside:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return outside(...args);},verify:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return verify(...args);}};
