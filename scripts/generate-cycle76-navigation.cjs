'use strict';
const generate=()=>require('./generate-cycle71-navigation.cjs').generate({guides:require('./lib/cycle76-guides.cjs'),marker:'data-cycle76-context',output:'reports/cycle76-contextual-links.json'});
module.exports={generate};if(require.main===module)console.log(JSON.stringify({cycle76ContextualTargets:generate().length}));
