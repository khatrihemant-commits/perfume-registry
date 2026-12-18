'use strict';
const assert=require('node:assert/strict'),change=require('../data/cycle81-worker-category-boundary.json');
function restore(source){source=require('./cycle96-worker-boundary.cjs').restore(source);if(source.includes(change.after)){assert.equal(source.split(change.after).length-1,1,'Exact Cycle81 category hook');return source.replace(change.after,change.before);}assert.equal(source.split(change.before).length-1,1,'Exact baseline category hook');return source;}
const __captureBoundary=require('./checkout-capture-boundary.cjs');
module.exports={restore:(...args)=>{if(typeof args[0]==='string')args[0]=__captureBoundary.strip(args[0]);return restore(...args);}};
