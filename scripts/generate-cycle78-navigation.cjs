'use strict';
const generate=()=>require('./generate-cycle71-navigation.cjs').generate({guides:require('./lib/cycle78-guides.cjs'),marker:'data-cycle78-context',output:'reports/cycle78-contextual-links.json'});
module.exports={generate};if(require.main===module)console.log(JSON.stringify({cycle78ContextualTargets:generate().length}));
