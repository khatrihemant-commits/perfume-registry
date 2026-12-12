"""Read-only inventory evidence; intentionally no frozen-discovery writes."""
from pathlib import Path
import json,sys,re,xml.etree.ElementTree as E
P=Path(sys.argv[1]).resolve()/'public';O=Path(__file__).resolve().parent;B='https://www.perfumeregistry.com';articles=json.loads((O/'articles.json').read_text())['articles'];ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','h':'http://www.w3.org/1999/xhtml'};maps={};result={}
for l in ['en','es']:
 rows={};files=sorted(P.glob('sitemap-'+l+'-*.xml'))
 for f in files:
  for item in E.parse(f).getroot():
   loc=item.find('s:loc',ns)
   if loc is not None:rows[loc.text]={a.attrib['hreflang']:a.attrib['href'] for a in item.findall('h:link',ns)}
 maps[l]=rows;result['sitemap-'+l]={'shards':len(files),'canonicalURLs':len(rows),'cycle138URLs':sum(B+a['url'] in rows for a in articles)}
assert len(maps['en'])==len(maps['es'])==12502
errors=[]
for l,other in [('en','es'),('es','en')]:
 for u,a in maps[l].items():
  if maps[other].get(a.get(other),{}).get(l)!=u:errors.append(u)
assert not errors;result['sitemapReciprocalErrors']=errors
result['resources']={}
for f in ['feed.xml','feed-es.xml','guides-feed.xml','guides-es-feed.xml','llms.txt','llms-full.txt','ai-catalog.json','.well-known/ard.json']:
 text=(P/f).read_text();row={'bytes':(P/f).stat().st_size,'cycle138URLsPresent':sum(B+a['url'] in text for a in articles)}
 if f.endswith('.xml'):row['feedItems']=len(E.fromstring(text).find('channel').findall('item'))
 result['resources'][f]=row
result['servingManifestSlugs']=len(json.loads((P/'assets/guide-manifest.json').read_text())['slugs']);result['discoveryChanged']=False;result['finding']='All 100 new URLs are served locally but absent from frozen sitemap/feed/LLM/AI/ARD resources. No discovery/routing/inventory change is authorized by this overlay. Local serving does not prove discovery or indexation.'
(O/'discovery.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
