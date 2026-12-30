'use strict';
// Editorial gates for daily guides. These rules are intentionally strict:
// every published guide needs a hand-approved outline, at least one official
// brand source, 1,200+ body words in both languages, unique headings/FAQs and
// no near-duplicate text with another daily guide.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..', '..');
const MIN_BODY_WORDS = 1200;
const MAX_PAIR_JACCARD = 0.30;
const MAX_MEAN_JACCARD = 0.15;
const MIN_DUPLICATE_PARAGRAPH_WORDS = 25;
const CATALOG_DOMAINS = new Set(['perfumeregistry.com']);
const NON_BRAND_DOMAINS = new Set(['amazon.com','ebay.com','walmart.com','target.com','reddit.com','youtube.com','facebook.com','instagram.com','pinterest.com','tiktok.com','x.com','twitter.com','fragrantica.com','basenotes.com','parfumo.com','fragrance.net','fragrancenet.com']);

const wordCount = s => String(s || '').split(/\s+/).filter(Boolean).length;

function bodyWords(g, lang) {
  const sections = lang === 'en' ? g.sectionsEn : g.sectionsEs;
  const answer = lang === 'en' ? g.directAnswerEn : g.directAnswerEs;
  let n = wordCount(answer);
  for (const section of sections || []) {
    n += wordCount(section.heading);
    for (const paragraph of section.paragraphs || []) n += wordCount(paragraph);
  }
  return n;
}

function normalizeText(s) {
  return String(s || '').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function similarityText(g, lang) {
  const sections = lang === 'en' ? g.sectionsEn : g.sectionsEs;
  const answer = lang === 'en' ? g.directAnswerEn : g.directAnswerEs;
  return [answer, ...(sections || []).flatMap(s => [s.heading, ...(s.paragraphs || [])])].filter(Boolean).join(' ');
}

function shingles(text, n = 5) {
  const words = normalizeText(text).split(' ').filter(Boolean);
  const out = new Set();
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(' '));
  return out;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const s of a) if (b.has(s)) inter++;
  return inter / (a.size + b.size - inter);
}

function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
}

function externalSources(g) {
  return (g.sources || []).filter(s => {
    const host = hostOf(s.url);
    if (!host) return false;
    if (CATALOG_DOMAINS.has(host)) return false;
    for (const bad of NON_BRAND_DOMAINS) if (host === bad || host.endsWith('.' + bad)) return false;
    return true;
  });
}

function contentHash(g) {
  const payload = JSON.stringify({
    titleEn: g.titleEn, titleEs: g.titleEs,
    descriptionEn: g.descriptionEn, descriptionEs: g.descriptionEs,
    directAnswerEn: g.directAnswerEn, directAnswerEs: g.directAnswerEs,
    sectionsEn: g.sectionsEn, sectionsEs: g.sectionsEs,
    faqsEn: g.faqsEn, faqsEs: g.faqsEs,
    sources: g.sources
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

function outline(g, lang) {
  return (lang === 'en' ? g.sectionsEn : g.sectionsEs || []).map(s => s.heading);
}

function reviewsPath() { return process.env.DAILY_GUIDE_REVIEWS_FILE || path.join(root, 'scripts/data/daily-guide-reviews.json'); }

function loadReviews(file = reviewsPath()) {
  if (!fs.existsSync(file)) return {};
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error('daily-guide-reviews.json must be an object keyed by slug');
  return parsed;
}

function buildReviewEntry(g, { reviewedBy, reviewedAt }) {
  if (!reviewedBy || !String(reviewedBy).trim()) throw Error('reviewedBy is required');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(reviewedAt || ''))) throw Error('reviewedAt must be YYYY-MM-DD');
  return {
    reviewedBy: String(reviewedBy).trim(),
    reviewedAt: String(reviewedAt),
    outlineEn: outline(g, 'en'),
    outlineEs: outline(g, 'es'),
    sources: (g.sources || []).map(s => s.url),
    contentSha256: contentHash(g)
  };
}

function validateEditorial(guides, { reviews = loadReviews() } = {}) {
  const errors = [];
  const headings = new Map();
  const questions = new Map();
  const paragraphs = new Map();
  for (const g of guides) {
    const slug = g.slug || '?';
    for (const lang of ['en', 'es']) {
      const n = bodyWords(g, lang);
      if (n < MIN_BODY_WORDS) errors.push(`${slug}: ${lang} body under ${MIN_BODY_WORDS} words (${n})`);
    }
    if (!externalSources(g).length) errors.push(`${slug}: needs at least one official brand source outside PerfumeRegistry`);
    const review = reviews[slug];
    if (!review) errors.push(`${slug}: missing approved editorial review in scripts/data/daily-guide-reviews.json`);
    else {
      if (!review.reviewedBy) errors.push(`${slug}: review is missing reviewedBy`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(review.reviewedAt || ''))) errors.push(`${slug}: review is missing a valid reviewedAt date`);
      if (review.contentSha256 !== contentHash(g)) errors.push(`${slug}: content changed after review; run the review step again`);
      if (JSON.stringify(review.outlineEn || []) !== JSON.stringify(outline(g, 'en'))) errors.push(`${slug}: English outline differs from the reviewed outline`);
      if (JSON.stringify(review.outlineEs || []) !== JSON.stringify(outline(g, 'es'))) errors.push(`${slug}: Spanish outline differs from the reviewed outline`);
      if (JSON.stringify(review.sources || []) !== JSON.stringify((g.sources || []).map(s => s.url))) errors.push(`${slug}: source list differs from the reviewed sources`);
    }
    for (const lang of ['en', 'es']) {
      const sections = lang === 'en' ? g.sectionsEn : g.sectionsEs;
      for (const section of sections || []) {
        const key = normalizeText(section.heading);
        if (headings.has(key)) errors.push(`${slug}: heading "${section.heading}" is shared with ${headings.get(key)}`);
        else headings.set(key, slug);
        for (const paragraph of section.paragraphs || []) {
          if (wordCount(paragraph) < MIN_DUPLICATE_PARAGRAPH_WORDS) continue;
          const pkey = normalizeText(paragraph);
          if (paragraphs.has(pkey)) errors.push(`${slug}: a long paragraph is shared with ${paragraphs.get(pkey)}`);
          else paragraphs.set(pkey, slug);
        }
      }
      for (const faq of (lang === 'en' ? g.faqsEn : g.faqsEs) || []) {
        const qkey = normalizeText(faq.q);
        if (questions.has(qkey)) errors.push(`${slug}: FAQ question "${faq.q}" is shared with ${questions.get(qkey)}`);
        else questions.set(qkey, slug);
      }
    }
  }
  for (const lang of ['en', 'es']) {
    const sets = guides.map(g => ({ slug: g.slug, value: shingles(similarityText(g, lang)) }));
    const pairs = [];
    for (let i = 0; i < sets.length; i++) {
      for (let j = i + 1; j < sets.length; j++) {
        const sim = jaccard(sets[i].value, sets[j].value);
        pairs.push(sim);
        if (sim >= MAX_PAIR_JACCARD) errors.push(`${sets[i].slug} and ${sets[j].slug}: ${lang} 5-gram similarity ${sim.toFixed(3)} is at or above ${MAX_PAIR_JACCARD}`);
      }
    }
    if (pairs.length) {
      const mean = pairs.reduce((a, b) => a + b, 0) / pairs.length;
      if (mean >= MAX_MEAN_JACCARD) errors.push(`daily guides ${lang}: mean 5-gram similarity ${mean.toFixed(3)} is at or above ${MAX_MEAN_JACCARD}`);
    }
  }
  return errors;
}

module.exports = {
  MIN_BODY_WORDS, MAX_PAIR_JACCARD, MAX_MEAN_JACCARD, MIN_DUPLICATE_PARAGRAPH_WORDS,
  wordCount, bodyWords, normalizeText, similarityText, shingles, jaccard, hostOf,
  externalSources, contentHash, outline, reviewsPath, loadReviews, buildReviewEntry, validateEditorial
};
