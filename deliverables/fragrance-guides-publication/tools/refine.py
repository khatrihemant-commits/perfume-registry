"""Format the reviewed manuscript revision into staged Markdown, HTML and JSON.
No network requests, git mutations, D1 operations or production writes.
Run from repository root: python deliverables/fragrance-guides-publication/tools/refine.py
"""
import collections,hashlib,html,json,re,subprocess,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'deliverables/fragrance-guides-publication';SOURCE=ROOT/'deliverables/fragrance-guides-66';BASE='https://www.perfumeregistry.com'
def git(*args):return subprocess.check_output(['git',*args],cwd=ROOT)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def split_front(text):
 front,body=text.removeprefix('---\n').split('\n---\n\n',1)
 return {k:json.loads(v.strip()) for k,v in (line.split(':',1) for line in front.splitlines())},body
revisions={}
for chunk in (OUT/'tools/revisions.txt').read_text().split('@@')[1:]:
 sid,body=chunk.split('\n',1);en,es=body.split('\n%%\n');entry={}
 for lang,t in [('en',en),('es',es)]:
  entry[lang]={}
  for line in t.strip().splitlines():
   n,h,p=line.split('|',2);entry[lang][int(n)]=(h,p)
 revisions[int(sid)]=entry
labels={int(n):(en,es) for n,en,es in (line.split('\t') for line in (OUT/'tools/related-labels.tsv').read_text().splitlines())}
source_manifest=json.loads((SOURCE/'catalog-and-intent-manifest.json').read_text());assert len(revisions)==33
canon=set();sitemap_source={}
for file in ['sitemap.xml','sitemap-es.xml']:
 data=git('show','origin/main:'+file);canon.update(re.findall(r'<loc>([^<]+)</loc>',data.decode()));sitemap_source[file]=hashlib.sha256(data).hexdigest()
assert source_manifest['catalogCommit']==git('rev-parse','origin/main').decode().strip(),'Recheck source evidence after main moves'
# This small renderer deliberately supports only the authored Markdown subset.
def inline(s):
 parts=re.split(r'(\[[^\]]+\]\([^\s)]+\))',s);result=[]
 for part in parts:
  match=re.fullmatch(r'\[([^\]]+)\]\(([^\s)]+)\)',part)
  if match:
   label,url=match.groups();assert url.startswith(('/products/','/es/productos/','/guides/','/es/guias/'));result.append('<a href="'+html.escape(url,quote=True)+'">'+html.escape(label)+'</a>')
  else:
   part=html.escape(part);part=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',part);result.append(part)
 return ''.join(result)
def render(md):
 blocks=md.strip().split('\n\n');out=[]
 for block in blocks:
  if block.startswith('|'):
   rows=[line.strip().strip('|').split('|') for line in block.splitlines()];head=rows[0];body=rows[2:];assert len(head) in (3,4)
   out.append('<div class="table-scroll"><table><thead><tr>'+''.join('<th scope="col">'+inline(c.strip())+'</th>' for c in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+inline(c.strip())+'</td>' for c in row)+'</tr>' for row in body)+'</tbody></table></div>')
  elif block.startswith('#'):
   line,sep,rest=block.partition('\n');level=len(line)-len(line.lstrip('#'));assert level in [1,2,3];out.append(f'<h{level}>'+inline(line[level:].strip())+f'</h{level}>')
   if rest.strip():out.append('<p>'+inline(rest.strip())+'</p>')
  else:out.append('<p>'+inline(block.replace('\n',' '))+'</p>')
 return '\n'.join(out)
CSS='body{font:18px/1.65 system-ui,sans-serif;color:#25211c;background:#faf8f4;margin:0}main{max-width:960px;margin:auto;padding:3rem 1.25rem}h1{font-family:Georgia,serif;font-size:2.3rem;line-height:1.2}h2{margin-top:2rem;font-size:1.35rem}a{color:#604520;text-underline-offset:3px}table{width:100%;border-collapse:collapse;font-size:.9rem;background:white}th,td{text-align:left;vertical-align:top;padding:.75rem;border:1px solid #ded8ce}.table-scroll{overflow-x:auto}p{max-width:76ch}.status{font-size:.85rem;color:#62584a}li{margin:.5rem 0}code{overflow-wrap:anywhere}'
title_refinements=json.loads((OUT/'tools/title-refinements.json').read_text())
policy_refinements=json.loads((OUT/'tools/policy-refinements.json').read_text())
records=[];review=[];editorial=[];old_editorial=[];book=['# Refined bilingual fragrance guide collection\n\n33 pairs · 66 staged manuscripts. No live changes. See README.md for publication boundaries.\n'];changed=0
for pair in source_manifest['pairs']:
 sid=pair['pair'];assert sid not in {1,7,8,19,22};assert sid in revisions
 for lang,item in pair['manuscripts'].items():
  old_file=SOURCE/item['path'];assert digest(old_file)==item['sha256'];meta,body=split_front(old_file.read_text());assert BASE+meta['proposed_url'] not in canon
  boundary=('## Exact listings to compare' if lang=='en' else '## Referencias que puedes contrastar')
  editorial_part,tail=body.split(boundary,1);chunks=re.split(r'^## ',editorial_part.strip(),flags=re.M);assert len(chunks)==4
  intro=chunks[0].strip();original_title=meta['title']
  if str(sid)+':'+lang in title_refinements:
   meta['title']=title_refinements[str(sid)+':'+lang];intro='# '+meta['title']+'\n\n'+intro.split('\n\n',1)[1]
  sections=[]
  for n,s in enumerate(chunks[1:]):
   h,p=s.strip().split('\n',1)
   if n==2:p,policy=p.strip().rsplit('\n\n',1)
   sections.append((h,p.strip()))
  for h,p in sections:old_editorial.append((sid,lang,p))
  old_editorial.append((sid,lang,intro.split('\n\n',1)[1]));old_editorial.append((sid,lang,policy))
  details=[]
  for n,(h,p) in revisions[sid][lang].items():
   before=sections[n];assert before!=(h,p);sections[n]=(h,p);changed+=1;details.append({'section':n+1,'removedFocus':before[0],'revisedFocus':h,'before':before[1],'after':p})
  policy_change=None
  if str(sid)+':'+lang in policy_refinements:
   old_policy=policy;policy=policy_refinements[str(sid)+':'+lang];policy_change={'before':old_policy,'after':policy};changed+=1
  revised=intro+'\n\n'+'\n\n'.join('## '+h+'\n'+p for h,p in sections)+'\n\n'+policy+'\n\n'+boundary+tail
  # Expose literal presentation qualifiers without inferring a seal or missing accessories.
  table_lines=revised.splitlines();in_table=False
  for tn,line in enumerate(table_lines):
   if not line.startswith('|'):continue
   cells=line.strip().strip('|').split('|');assert len(cells)==3
   if all(re.fullmatch(r'\s*-+\s*',cell) for cell in cells):extra='---'
   elif 'Exact listing' in line or 'Referencia literal' in line:extra='Presentation wording' if lang=='en' else 'Presentación indicada'
   else:
    lower=line.lower()
    if 'unboxed' in lower:extra='Unboxed' if lang=='en' else 'Sin caja'
    elif 'tester' in lower:extra='Tester'
    else:extra='Not designated tester/unboxed; packaging unverified' if lang=='en' else 'Sin designación tester/sin caja; embalaje no verificado'
   table_lines[tn]=line.rstrip()+' '+extra+' |'
  revised='\n'.join(table_lines)+'\n'
  # Replace the raw slug-derived related-guide anchor with an idiomatic editorial label.
  related_url=pair['existingGuideBoundary'][lang].removeprefix(BASE);anchor=labels[sid][0 if lang=='en' else 1]
  revised=re.sub(r'\[[^\]]+\]\('+re.escape(related_url)+r'\)',lambda _:f'[{anchor}]({related_url})',revised)
  # Clarify factual absence as an edition-specific disclosure rather than an inferred pyramid.
  paragraphs=[intro.split('\n\n',1)[1],*[p for h,p in sections],policy]
  editorial.extend((sid,lang,p) for p in paragraphs)
  new_intro=paragraphs[0];sentences=re.split(r'(?<=[.!?])\s+',new_intro);description=sentences[0]
  if len(description)<85 and len(sentences)>1:description+=' '+sentences[1]
  meta['description']=description;meta['publication_status']='Staged publication content; not deployed';meta['editorial_scope']=sections[0][0]
  new_rel=Path('markdown')/lang/old_file.name;destination=OUT/new_rel;destination.parent.mkdir(parents=True,exist_ok=True)
  front='---\n'+'\n'.join(k+': '+json.dumps(v,ensure_ascii=False) for k,v in meta.items())+'\n---\n\n';destination.write_text(front+revised)
  article=render(revised);assert article.count('<h1>')==1
  rel_html=Path('html')/lang/(old_file.stem+'.html');dest_html=OUT/rel_html;dest_html.parent.mkdir(parents=True,exist_ok=True)
  title=html.escape(meta['title']);canonical=BASE+meta['proposed_url'];other=BASE+meta['paired_draft_url'];english=canonical if lang=='en' else other;spanish=canonical if lang=='es' else other
  document='<!doctype html>\n<html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><meta name="description" content="'+html.escape(description,quote=True)+'"><link rel="canonical" href="'+canonical+'"><link rel="alternate" hreflang="en" href="'+english+'"><link rel="alternate" hreflang="es" href="'+spanish+'"><style>'+CSS+'</style></head><body><main><article>'+article+'</article></main></body></html>\n'
  dest_html.write_text(document)
  for target in re.findall(r'href="(/[^\"]+)"',article):assert BASE+html.unescape(target) in canon,target
  record={'pair':sid,'language':lang,'url':meta['proposed_url'],'pairedUrl':meta['paired_draft_url'],'title':meta['title'],'description':description,'notesStatus':meta['verified_notes'],'bodyHtml':article,'markdown':str(new_rel),'html':str(rel_html),'sourceCatalogCommit':source_manifest['catalogCommit'],'state':'staged_not_published','sha256':digest(dest_html)};records.append(record)
  review.append({'pair':sid,'language':lang,'url':meta['proposed_url'],'sourceSHA256':digest(old_file),'titleBefore':original_title,'titleAfter':meta['title'],'revisedMarkdownSHA256':digest(destination),'revisedSections':details,'policyClarification':policy_change,'retainedDistinctFocus':[h for n,(h,p) in enumerate(sections) if n not in revisions[sid][lang]],'existingGuideBoundary':pair['existingGuideBoundary'][lang]})
  book.append(f'\n---\n\nPair {sid} · {lang.upper()} · `{meta["proposed_url"]}`\n\n'+revised)
assert len(records)==66;assert len({r['url'] for r in records})==66
(OUT/'articles.json').write_text(json.dumps({'formatVersion':1,'scope':'Content-only records; not a D1 schema or executable import','articles':records},ensure_ascii=False,indent=2)+'\n')
(OUT/'editorial-review.json').write_text(json.dumps({'method':'Human-authored pair-specific replacement of redundant decisions, separately worded EN/ES. Required policy meanings and bilingual counterpart intent intentionally retained.','reviewedOriginalParagraphs':len(old_editorial),'revisedEditorialParagraphsIncludingPolicy':changed,'entries':review},ensure_ascii=False,indent=2)+'\n')
(OUT/'all-66-refined-guides.md').write_text('\n'.join(book))
# Lexical review supports, but cannot replace, conceptual editorial judgment.
def metrics(paras):
 duplicates=collections.defaultdict(list)
 for sid,lang,p in paras:duplicates[p.strip()].append((sid,lang))
 grams=collections.defaultdict(set)
 for sid,lang,p in paras:
  # Required shipping/returns statements repeat facts by instruction; do not use them to infer duplicate editorial intent.
  if '$50.00' in p and '$7.95' in p:continue
  words=re.findall(r'\w+',p.lower())
  for n in range(len(words)-11):grams[tuple(words[n:n+12])].add((sid,lang))
 return {'paragraphs':len(paras),'exactDuplicateParagraphGroups':[ids for ids in duplicates.values() if len(ids)>1],'repeated12WordSequencesExcludingPolicy':sum(len(ids)>1 for ids in grams.values())}
check={'passed':True,'manuscripts':66,'pairs':33,'heldPairsPresent':False,'before':metrics(old_editorial),'after':metrics(editorial),'revisedEditorialParagraphsIncludingPolicy':changed,'canonicalInventoryURLs':len(canon),'sitemapSHA256':sitemap_source,'linkScope':'Article hrefs checked against merged canonical inventory; not fresh live HTTP requests. Proposed bilingual paths are head metadata only.','internalArticleLinkOccurrences':sum(len(re.findall(r'href="(/[^\"]+)"',r['bodyHtml'])) for r in records),'unresolvedArticleLinks':0,'semanticScope':'Reviewed all original editorial paragraphs and assigned pair-specific boundaries. Absolute zero conceptual similarity is neither claimed nor compatible with bilingual counterparts and required policy facts.','structuredData':'No Product, FAQPage or other JSON-LD created or modified. No product objects changed.','infrastructureChanges':0,'published':False}
assert not check['after']['exactDuplicateParagraphGroups']
(OUT/'validation.json').write_text(json.dumps(check,ensure_ascii=False,indent=2)+'\n')
# Human-facing preview links to local staged documents, never deploys them.
nav=['<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Fragrance guide publication review</title><style>'+CSS+'</style></head><body><main><p class="status">STAGED CONTENT · NOT PUBLISHED</p><h1>Bilingual fragrance guide review</h1><p>33 pairs, 66 manuscripts. Existing guides and infrastructure unchanged. These files require the owner’s publication process; opening this preview does not deploy anything.</p><table><thead><tr><th>Pair</th><th>English</th><th>Español</th></tr></thead><tbody>']
for sid in sorted(revisions):
 a=next(r for r in records if r['pair']==sid and r['language']=='en');b=next(r for r in records if r['pair']==sid and r['language']=='es');nav.append(f'<tr><th scope="row">{sid}</th><td><a href="{a["html"]}">{html.escape(a["title"])}</a></td><td><a href="{b["html"]}">{html.escape(b["title"])}</a></td></tr>')
nav.append('</tbody></table></main></body></html>');(OUT/'index.html').write_text('\n'.join(nav))
manifest={'formatVersion':1,'notDeploymentConfiguration':True,'articles':[{'url':r['url'],'language':r['language'],'pair':r['pair'],'pairedUrl':r['pairedUrl'],'html':r['html'],'markdown':r['markdown'],'sha256':r['sha256']} for r in records]};(OUT/'publication-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in check.items() if k!='sitemapSHA256'},indent=2))
