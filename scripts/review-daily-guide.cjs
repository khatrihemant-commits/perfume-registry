'use strict';
// Records the editorial review step for one daily guide. Run this only after
// a reviewer has checked the guide's facts, outline, and sources. It fails if
// any editorial gate is unmet, and writes a content hash so later edits need
// another review.
//
// Usage: node scripts/review-daily-guide.cjs --slug=<slug> --reviewer="Name" [--date=YYYY-MM-DD]
const fs = require('node:fs');
const engine = require('./generate-daily-guides.cjs');
const editorial = require('./lib/daily-guide-editorial.cjs');
const args = process.argv.slice(2);
const opt = { slug: null, reviewer: null, date: null };
for (const a of args) {
  if (a.startsWith('--slug=')) opt.slug = a.slice(7);
  else if (a.startsWith('--reviewer=')) opt.reviewer = a.slice(11);
  else if (a.startsWith('--date=')) opt.date = a.slice(7);
}
if (!opt.slug || !opt.reviewer) {
  console.error('Usage: node scripts/review-daily-guide.cjs --slug=<slug> --reviewer="Name" [--date=YYYY-MM-DD]');
  process.exit(2);
}
const date = opt.date || new Date().toISOString().slice(0, 10);
const guides = engine.loadData();
let queue = [];
try { queue = JSON.parse(fs.readFileSync('scripts/data/daily-guides-queue.json', 'utf8')); } catch { queue = []; }
const pending = (Array.isArray(queue) ? queue : []).filter(g => !guides.some(p => p.slug === g.slug));
const guide = [...guides, ...pending].find(g => g.slug === opt.slug);
if (!guide) { console.error('Guide not found in daily-guides.json or daily-guides-queue.json: ' + opt.slug); process.exit(2); }
const file = editorial.reviewsPath();
const reviews = editorial.loadReviews(file);
reviews[opt.slug] = editorial.buildReviewEntry(guide, { reviewedBy: opt.reviewer, reviewedAt: date });
const errors = editorial.validateEditorial([...guides, ...pending], { reviews });
if (errors.length) {
  console.error('Review not recorded. Fix these gates first:\n' + errors.join('\n'));
  process.exit(1);
}
fs.writeFileSync(file, JSON.stringify(reviews, null, 2) + '\n');
console.log('Recorded editorial review for ' + opt.slug + ' (' + opt.reviewer + ', ' + date + ').');
