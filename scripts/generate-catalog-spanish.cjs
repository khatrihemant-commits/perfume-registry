'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),products=JSON.parse(fs.readFileSync(path.join(root,'products.json'))),translations=JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-catalog-progress.json')));
const generated=require('./lib/catalog-spanish-products.cjs').records(products,translations),report=require('./lib/catalog-refresh-spanish.cjs').publish(root,products,generated);
console.log('Catalog-only Spanish publication: '+JSON.stringify({products:products.length,...report}));
