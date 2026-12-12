'use strict';
const generate=()=>require('./generate-cycle71-navigation.cjs').generate({guides:require('./lib/cycle75-guides.cjs'),marker:'data-cycle75-context',output:'reports/cycle75-contextual-links.json'});
module.exports={generate};if(require.main===module)console.log(JSON.stringify({cycle75ContextualTargets:generate().length}));
