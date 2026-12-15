from pathlib import Path
import json,re,collections
repo=Path(__file__).resolve().parents[2];out=repo/'deliverables/checkout-reliability-triage';out.mkdir(exist_ok=True)
original=json.loads((repo/'deliverables/checkout-cro-audit/full-suite-summary.json').read_text())['failures']
results=json.loads((repo/'.git/checkout-triage/main/results.json').read_text());lookup={(r['file'],f['name']):f for r in results for f in r['failures']}
brand={'all-brand-layout','brand-expansion18','brand-expansion49','brand-wave4','brand-wave5','priority-brand-pages','cycle50','cycle50-ssr-en','cycle50-ssr-es','cycle51','cycle52','cycle53'}
member={'consolidated-retained-reference','current-collection','published-membership','published-owner-growth','cycle47','cycle48','cycle69-rendered','cycle70-rendered','cycle71-cohorts','cycle87-retained-reference','long-tail-expansion'}
inventory={'guide-library','guide-sitemaps','cycle65-66','cycle66-followup','cycle71-rendered','cycle73-rendered','cycle84-hub-depth'}
reasons={
 'all-brand-layout':'YSL rendered title does not contain the historical Yves Saint Laurent spelling expected by this test.',
 'baseline-remediation':'Legacy guide indexability assertion expects index,follow in generated HTML; observed HTML fails that contract.',
 'catalog-continuity-guard':'Protected snapshot capture already rejects main because wrangler.jsonc differs from the pinned baseline.',
 'catalog-scale':'Prepared PDP/spec or catalog URL/discovery projection differs from the current test expectation; inspect the per-test observed error.',
 'checkout-flow':'Protected wrangler.jsonc hash mismatch; not a checkout route, payment-mount or telemetry assertion failure.',
 'consolidated-retained-reference':'Retained-reference simulation expects no remaining notice/link mismatch (0), but observes 1.',
 'creed-guide':'Spanish Creed editorial title differs from the historical title expectation.',
 'current-collection':'Historical collection count/membership expectations differ: several tests observe 998 rather than 598.',
 'cycle11':'Guide verdict/shortlist copy differs from the test expectation; the isolated optional-video test separately lacks a required helper.',
 'cycle37':'V8 heap exhaustion near 1.9 GB aborts the test file with SIGABRT; not a payment assertion or a successful test run.',
 'cycle47':'Selected historical guide/hub product is absent or no longer linkable under current catalog policy.',
 'cycle48':'Release traversal requires a product that is absent or no longer linkable under current catalog policy.',
 'cycle50':'Brand FAQ/availability aggregates or hydrated text differ from independently computed current-catalog expectations.',
 'cycle50-ssr-en':'EN SSR catalog snapshot HTML differs from the current brand snapshot generator.',
 'cycle50-ssr-es':'ES SSR catalog snapshot HTML differs from the current brand snapshot generator.',
 'cycle51':'4711 availability aggregate observes 45 rather than the test expectation 48.',
 'cycle52':'Current listing displays explicitly out-of-stock evidence where the test expects availability unverified.',
 'cycle53':'Prebuilt 4711 snapshot bytes differ from fresh projection.',
 'cycle58':'Source/bundle brand hydration or historical sitemap inventory differs from pinned expectations; hash-specific failures are classified separately.',
 'cycle61-62':'Historical membership/count assertion differs (24 vs 26 or 13404 vs 12036), before any checkout runtime assertion.',
 'cycle65-66':'A sitemap entry is missing the exact reciprocal hreflang target expected by the parser.',
 'cycle66-followup':'Strict historical sitemap validator fails against the currently built sitemap corpus.',
 'cycle69-rendered':'Rendered Lattafa cohort membership differs from the expected exact set.',
 'cycle70-rendered':'Rendered Armaf cohort membership differs from the expected exact set.',
 'cycle71-cohorts':'Historical cohort contains at least one product that fails current linkability eligibility.',
 'cycle71-rendered':'Historical categorized-guide count expects 286; current corpus has 492 per language.',
 'cycle73-rendered':'Historical guide asset count expects 286; current corpus has 492 per language.',
 'cycle84-hub-depth':'Historical sitemap inventory expects 25004; current inventory is 27740.',
 'cycle87-retained-reference':'Exact-ID return simulation retains an unavailable/reference condition where the test expects false.',
 'cycle88-parity':'Built guide fixture does not contain the one verified footer contact required by the historical test.',
 'cycles-112-116':'Contextual navigation assertion observes 42 edges rather than the expected 40.',
 'guide-library':'Current published guide route corpus differs from the loader/test exact owner inventory.',
 'guide-sitemaps':'Sitemap guide URLs differ from the test exact canonical guide-owner set.',
 'indexnow-publication':'Test expects a bare node publish-indexnow command; build now invokes it through the step wrapper.',
 'long-tail-expansion':'Current substantial/linkable cohort screen returns 19 rather than the expected 22.',
 'published-membership':'Publication membership assertion observes 998 rather than the expected historical 598.',
 'published-owner-growth':'Historical cohort/translation inventory assumptions differ (998/598, 1006/606 or 762/1).',
 'restoration':'Historical guide count or build-command source-pattern expectation differs from current main.',
 'sage-followup':'ASSETS trace shows /assets/organic-growth-hubs.json is answered with index.html (text/html); the brand route fails closed with local 503, not live HTTP.',
 'sitemap-namespace':'Temporary script fixture omits scripts/lib/generated-sitemap-fast-path.cjs, now required by sitemap-urlset.cjs; child process throws MODULE_NOT_FOUND.',
 'spanish-build':'Temporary build fixture omits scripts/lib/build-steps.sh, so bash exits before asset packaging.',
 'spanish-guide-routing':'The /es/guias directory fetches /guide-content-es/; the test fixture maps its empty basename to .html instead of index.html and throws ENOENT, producing local 503.',
 'spanish-workerd':'Historical complete staging Worker fixture no longer equals a freshly assembled current Worker.'
}
def category(row,stem):
 e=row['errorExcerpt'];n=row['name']
 if 'wrangler.jsonc' in e or 'assets/core.js' in e or stem=='catalog-continuity-guard' or stem=='spanish-workerd':return 'Protected-source / historical Worker fingerprint drift'
 if stem=='cycle37':return 'Test runner resource exhaustion'
 if stem in {'sage-followup','spanish-guide-routing'}:return 'Incomplete local Worker asset fixtures (503)'
 if stem in {'indexnow-publication','sitemap-namespace','spanish-build'} or (stem=='cycle11' and 'optional video disabled' in n) or (stem=='restoration' and 'identity corrections' in n):return 'Test harness dependency / source-shape mismatch'
 if stem in brand or (stem=='cycle58' and ('globals' in n or 'hydration' in n)):return 'Brand FAQ / availability / hydration projection drift'
 if stem in member or (stem=='catalog-scale' and ('PDP tables' in n or 'SKU identities' in n)) or (stem=='cycle61-62' and 'evidence tables' in n):return 'Catalog eligibility / retained membership / specification drift'
 if stem in inventory or stem=='cycle58' or stem=='cycle61-62' or (stem=='catalog-scale'):return 'Guide / sitemap inventory or reciprocal-link drift'
 if stem=='restoration' and 'discovery' in n:return 'Guide / sitemap inventory or reciprocal-link drift'
 return 'Editorial / guide presentation or contextual-link contract drift'
def normalize(s):
 s=re.sub(r'/home/user/perfume-registry/.git/checkout-audit/(?:base|candidate)','<ROOT>',s);s=re.sub(r'/tmp/[A-Za-z0-9_-]+','<TMP>',s);return s.strip()
rows=[]
for i,row in enumerate(original,1):
 f=re.search(r'scripts/test/([^:]+)',row['location'])[1];stem=f.removesuffix('.test.js');baseline=lookup.get((f,row['name']));assert baseline,(f,row['name'])
 m=re.search(r'\n  error: ([\s\S]*?)(?:\n  code:|\n  operator:|\n  stack:|$)',baseline['diagnostic']);error=m[1] if m else '';assert normalize(error).startswith(normalize(row['errorExcerpt'])),(f,row['name'])
 cat=category(row,stem);reason=reasons.get(stem,'Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.')
 if 'wrangler.jsonc' in row['errorExcerpt']:reason='wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.'
 if 'assets/core.js' in row['errorExcerpt']:reason='assets/core.js SHA-256 is d3fafc83… instead of historical 2640bd30… on both main and candidate.'
 if stem=='cycle11' and 'optional video disabled' in row['name']:reason='Extracted decorator fixture does not provide withProductOrderClarity, causing ReferenceError before its video fallback assertions.'
 if stem=='catalog-scale':
  if 'PDP tables' in row['name']:reason='Visible Packaging specification row has no matching name/value entry in Product.additionalProperty.'
  elif 'SKU identities' in row['name']:reason='Clarins Eau Extraordinaire projection exposes 2 attribute links; the test requires 4 through 6.'
  elif 'sitemaps' in row['name']:reason='Expected reciprocal/canonical sitemap coverage is absent for the cited 4711 Floral Collection Rose URL.'
  else:reason='Three-click discovery traversal does not reach the cited Lattafa Yara guide URL.'
 rows.append({'id':i,'originalTapNumber':row['number'],'file':f,'test':row['name'],'category':cat,'reason':reason,'classification':'pre-existing; reproduced on untouched main','introducedByE846a13d':False,'primaryErrorPrefixMatches':True,'comparisonMethod':'Same named test fails on main; entire original recorded error excerpt (up to 900 characters) matches the main diagnostic prefix. Paths/temp directory names normalized only. Not proof of every later assertion.','candidateErrorExcerpt':row['errorExcerpt'],'mainDiagnostic':baseline['diagnostic']})
counts=dict(collections.Counter(r['category']for r in rows));data={'base':'4e01bb4cf7f74cd30d18025fae64678ae5fd27d8','candidate':'e846a13d62eadb1d3d5de6ae31dc4467ad9dcc2a','originalFullSuite':{'tests':1087,'passed':994,'failed':93},'targetedBaseline':{'files':len(results),'originalFailureRecords':len(rows),'reproduced':len(rows),'introducedWithinOriginal93':0,'timeouts':sum(r['timeout']for r in results)},'categoryCounts':counts,'failures':rows}
(out/'failures.json').write_text(json.dumps(data,indent=2)+'\n')
lines=['# All 93 original failure records','', 'Each row reproduced on untouched main after a successful independent production build. Classification: **pre-existing**, **not introduced by e846a13d**. The same named test fails with its entire original recorded error excerpt matching (up to 900 characters; paths/temp names normalized); this classifies the observed first failure, not all later assertions. One record is a file-level OOM, not a failed business assertion.','']
for file,items in __import__('itertools').groupby(rows,key=lambda r:r['file']):
 items=list(items);lines += ['## `'+file+'` ('+str(len(items))+')','']
 for r in items:lines += [f"### {r['id']}. {r['test']}",f"- Category: {r['category']}.",f"- Reason: {r['reason']}",'- Main comparison: reproduced, same primary error; introduced by candidate: **no**.','- Observed excerpt: `'+re.sub(r'\s+',' ',r['candidateErrorExcerpt']).replace('`',"'")[:300]+'`','']
(out/'failures-by-file.md').write_text('\n'.join(lines).rstrip()+'\n');print(json.dumps(counts,indent=2));print('Rows',len(rows))
