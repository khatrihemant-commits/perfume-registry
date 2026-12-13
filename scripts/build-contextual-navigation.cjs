'use strict';
// Ordered mutations, shared immutable catalog plan; never parallelize these writers.
const fs=require('node:fs'),{performance}=require('node:perf_hooks');
for(const name of ['generate-cycle71-navigation','generate-cycle74-navigation','generate-cycle75-navigation','generate-cycle76-navigation','generate-cycle78-navigation']){
 const start=performance.now();require('./'+name+'.cjs').generate();
 if(process.env.BUILD_TIMINGS_FILE)fs.appendFileSync(process.env.BUILD_TIMINGS_FILE,((performance.now()-start)/1000).toFixed(6)+'\t0\tcontext-substep '+name+'\n');
 console.log('Context navigation complete: '+name);
}
