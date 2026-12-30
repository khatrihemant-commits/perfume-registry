'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../generate-daily-guides.cjs');
const editorial = require('../lib/daily-guide-editorial.cjs');

const clone = x => JSON.parse(JSON.stringify(x));

test('Published daily guides pass review, source, word-count, uniqueness and duplication gates', () => {
  const guides = engine.loadData();
  const reviews = editorial.loadReviews();
  assert.deepEqual(editorial.validateEditorial(guides, { reviews }), []);
  for (const g of guides) {
    assert.ok(editorial.bodyWords(g, 'en') >= 1200, g.slug + ' EN body >= 1200 words');
    assert.ok(editorial.bodyWords(g, 'es') >= 1200, g.slug + ' ES body >= 1200 words');
    assert.ok(editorial.externalSources(g).length >= 1, g.slug + ' has an official brand source');
    assert.ok(reviews[g.slug] && reviews[g.slug].reviewedBy, g.slug + ' has a review record');
  }
});

test('Editorial gates reject missing review, changed content, short body and catalog-only sources', () => {
  const guides = engine.loadData();
  const reviews = editorial.loadReviews();
  const slug = guides[0].slug;

  const missing = clone(reviews); delete missing[slug];
  assert.ok(editorial.validateEditorial(guides, { reviews: missing }).some(e => e.includes('missing approved editorial review')));

  const changed = clone(guides); changed[0].directAnswerEn += ' Extra words after review.';
  assert.ok(editorial.validateEditorial(changed, { reviews }).some(e => e.includes('content changed after review')));

  const short = clone(guides); short[0].directAnswerEn = 'Short answer.'; short[0].sectionsEn = [{ heading: 'Only section', paragraphs: ['Tiny body.'] }];
  assert.ok(editorial.validateEditorial(short, { reviews }).some(e => e.includes('en body under 1200 words')));

  const catalogOnly = clone(guides); catalogOnly[0].sources = [{ url: 'https://www.perfumeregistry.com/catalog/x', labelEn: 'Catalog' }];
  assert.ok(editorial.validateEditorial(catalogOnly, { reviews }).some(e => e.includes('needs at least one official brand source')));
});

test('Editorial gates reject shared headings, shared FAQs, shared long paragraphs and near-duplicate guides', () => {
  const guides = engine.loadData();
  const reviews = editorial.loadReviews();
  const a = guides[0], b = guides[1];

  const sameHeading = clone(guides); sameHeading[1].sectionsEn[0].heading = sameHeading[0].sectionsEn[0].heading;
  assert.ok(editorial.validateEditorial(sameHeading, { reviews }).some(e => e.startsWith(b.slug + ': heading')));

  const sameFaq = clone(guides); sameFaq[1].faqsEn[0].q = sameFaq[0].faqsEn[0].q;
  assert.ok(editorial.validateEditorial(sameFaq, { reviews }).some(e => e.includes('FAQ question')));

  const longParagraph = clone(guides).find(g => g.slug === a.slug).sectionsEn.find(s => s.paragraphs.some(p => editorial.wordCount(p) >= 25)).paragraphs.find(p => editorial.wordCount(p) >= 25);
  const sameParagraph = clone(guides); sameParagraph[1].sectionsEn[0].paragraphs.push(longParagraph);
  assert.ok(editorial.validateEditorial(sameParagraph, { reviews }).some(e => e.includes('long paragraph is shared')));

  const copy = clone(guides); copy[1] = { ...clone(copy[0]), slug: copy[1].slug };
  const copyReviews = clone(reviews); copyReviews[copy[1].slug] = editorial.buildReviewEntry(copy[1], { reviewedBy: 'test', reviewedAt: '2026-12-29' });
  const errs = editorial.validateEditorial(copy, { reviews: copyReviews });
  assert.ok(errs.some(e => e.includes('5-gram similarity') || e.includes('is shared')));
  assert.ok(errs.length > 0);
});
