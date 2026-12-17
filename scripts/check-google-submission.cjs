'use strict';
// Do not treat a legacy submitter's exit 0 / SKIPPED report as API acceptance.
const fs = require('node:fs');
const path = require('node:path');
const sitemaps = {
  'google-master-status.json': 'https://www.perfumeregistry.com/sitemap.xml',
  'google-es-status.json': 'https://www.perfumeregistry.com/sitemap-es.xml'
};
function accepted(report, expectedSitemap) {
  return report?.status === 'SUCCESS' && Number.isInteger(report.httpStatus) &&
    report.httpStatus >= 200 && report.httpStatus < 300 &&
    (expectedSitemap ? report.sitemapUrl === expectedSitemap : (!report.sitemapUrl || Object.values(sitemaps).includes(report.sitemapUrl)));
}
function check(files) {
  if (!files.length) throw new Error('At least one Google submission report is required.');
  let failed = false;
  for (const file of files) {
    const name = path.basename(file), expected = Object.hasOwn(sitemaps,name) ? sitemaps[name] : undefined;
    try {
      if (!expected && name !== 'google-status.json') throw new Error('Unrecognized Google report: '+file);
      const report = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!accepted(report, expected)) throw new Error('Google did not accept the sitemap; check the submission report and service-account configuration.');
      console.log(`Google sitemap API acceptance verified: ${report.sitemapUrl || file}`);
    } catch (error) {
      console.error(`${file}: ${error.message}`);
      failed = true;
    }
  }
  return !failed;
}
module.exports = { accepted, check };
if (require.main === module) {
  try {
    if (!check(process.argv.slice(2))) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
