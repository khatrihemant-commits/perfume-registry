'use strict';
// Only completed bilingual articles belong in this dataset.
const {sync} = require('./sync-reddit-customer-guides.cjs');
function syncScentGuides() {
  sync({
    entries: require('./data/scent-exploration-guides.json'),
    marker: 'authored scent exploration guides',
    category: ['Scent exploration', 'Exploración de aromas']
  });
}
module.exports = {sync: syncScentGuides};
if (require.main === module) syncScentGuides();
