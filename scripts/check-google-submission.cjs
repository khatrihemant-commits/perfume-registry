'use strict';
// Do not treat a legacy submitter's exit 0 / SKIPPED report as API acceptance.
const fs = require('node:fs');
function accepted(report) {
  return report?.status === 'SUCCESS' && Number.isInteger(report.httpStatus) &&
    report.httpStatus >= 200 && report.httpStatus < 300;
}
module.exports = { accepted };
if (require.main === module) {
  try {
    const report = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
    if (!accepted(report)) throw new Error('Google did not accept the sitemap; check the submission report and service-account configuration.');
    console.log('Google sitemap API acceptance verified.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
