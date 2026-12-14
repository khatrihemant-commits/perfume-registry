'use strict';
// One bounded child process for strictly ordered new-only overlays. Sharing the
// immutable catalog plan avoids rebuilding it once per historical guide batch.
// Every original collision, manuscript hash, marker and byte guard still runs.
const fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..');
for(const name of ['integrate-buyer-qa','integrate-delivered-budget','integrate-buyer-intent','integrate-comparison-release','integrate-roadmap-five','integrate-roadmap-ten','integrate-roadmap-fifteen','integrate-roadmap-twenty','integrate-roadmap-twentyfive','integrate-roadmap-thirty','integrate-roadmap-thirtyfive','integrate-roadmap-forty','integrate-roadmap-fortyfive','integrate-roadmap-fifty','integrate-roadmap-fiftyfive','integrate-roadmap-sixty','integrate-roadmap-sixtyfive']){
 const start=performance.now();require('./'+name+'.cjs').integrate(root);
 if(process.env.BUILD_TIMINGS_FILE)fs.appendFileSync(process.env.BUILD_TIMINGS_FILE,((performance.now()-start)/1000).toFixed(6)+'\t0\toverlay-substep '+name+'\n');
}

require('./generate-wave-buyer-guide-links.cjs').generate(root);

require('./generate-pdp-buyer-guides.cjs').generate(root);

require('./generate-wave6-hub-links.cjs').generate(root);

require('./generate-wave7-hub-links.cjs').generate(root);

require('./generate-wave8-hub-links.cjs').generate(root);

require('./generate-wave9-authority.cjs').generate(root);

require('./audit-wave9-url-stability.cjs').audit(root);
