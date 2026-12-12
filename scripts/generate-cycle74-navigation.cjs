'use strict';
const generate=()=>require('./generate-cycle71-navigation.cjs').generate({guides:require('./lib/cycle74-guides.cjs'),marker:'data-cycle74-context',output:'reports/cycle74-contextual-links.json'});
module.exports={generate};if(require.main===module)console.log(JSON.stringify({cycle74ContextualTargets:generate().length}));
