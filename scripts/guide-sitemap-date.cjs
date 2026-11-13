'use strict';
// Only an explicit editorial modification date is evidence of a guide update.
// Never substitute a build date or a publication date for a missing modifiedDate.
function guideDate(guide) {
  const value = guide?.modifiedDate;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) return null;
  const day = value.slice(0, 10);
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) return null;
  return day;
}
function lastmod(guide) {
  const date = guideDate(guide);
  return date ? `<lastmod>${date}</lastmod>` : '';
}
module.exports = { guideDate, lastmod };
