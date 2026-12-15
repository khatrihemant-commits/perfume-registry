"""Compile the 50 individually authored bilingual records; output only Cycle138 files."""
from pathlib import Path
import json
R=Path(__file__).resolve().parents[2];O=Path(__file__).resolve().parent
pairs=[]
for block in (O/'manuscripts.txt').read_text().split('@@ ')[1:]:
 ls=block.strip().splitlines();assert len(ls)==7,(ls[0],len(ls))
 id,en,es=ls[0].split('|');pairs.append({'id':id,'cluster':id[0],'slug':en,'spanishSlug':es,'en':{'title':ls[1],'paragraphs':[ls[3],ls[5]]},'es':{'title':ls[2],'paragraphs':[ls[4],ls[6]]}})
assert len(pairs)==50
for c in 'ABCDEFGHIJ':assert sum(p['cluster']==c for p in pairs)==5
for field in ['slug','spanishSlug']:assert len({p[field] for p in pairs})==50
assert len({s for p in pairs for l in ['en','es'] for s in p[l]['paragraphs']})==200
(R/'scripts/data/cycle138-guides.json').write_text(json.dumps({'version':1,'cycle':138,'scope':'Original narrow procedural guides. No particular fragrance formula, performance, batch authentication, rating, or stock claim. Notes unverified.','pairs':pairs},ensure_ascii=False,indent=2)+'\n')
print('50 pairs / 100 original short-form decision guides compiled')
