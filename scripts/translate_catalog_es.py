#!/usr/bin/env python3
"""Resume the offline Spanish catalog translation with atomic Git checkpoints.

Only the independent translation cache is modified; source products, prices,
checkout and URLs remain untouched. Names and numbers are protected and checked;
unsafe outputs are omitted rather than published. No translation API is called.
"""
import argparse, collections, hashlib, html, json, os, re, subprocess, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / 'assets/spanish-catalog-progress.json'

def digest(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
def numbers(s): return [x.replace(',', '').replace('.', '') for x in re.findall(r'\d+(?:[.,]\d+)*', s)]
def includes(term, text): return len(term) >= 2 and bool(re.search(r'(?<!\w)' + re.escape(term) + r'(?!\w)', text))
def product_phrase(product):
    name = str(product.get('name') or '').strip()
    name = re.split(r'\s+(?:eau|ed[ptc]\b|cologne|perfume|gift set|shower|body|deodorant|after shave|aftershave|shave|mini|\d+\s*(?:oz|ml))', name, flags=re.I)[0].strip(' -–')
    brand = str(product.get('brand') or '').strip()
    if brand and name.lower().startswith(brand.lower() + ' '): name = name[len(brand):].strip()
    return name if 4 <= len(name) <= 60 else ''
def protect(text, terms):
    alternatives = [r'(?<!\w)' + re.escape(n) + r'(?!\w)' for n in sorted(terms, key=len, reverse=True) if includes(n,text)]
    alternatives.append(r'\d+(?:[.,]\d+)*')
    mapping = {}
    def replace(m):
        marker = f'ZXQ{len(mapping)}QXZ'; mapping[marker] = m.group(0); return marker
    return re.sub('|'.join(alternatives), replace, text), mapping
def restore(text, mapping):
    for marker,value in mapping.items():
        if text.count(marker) != 1: return None
        text=text.replace(marker,value)
    return None if re.search(r'ZXQ\d+QXZ',text) else text

def groups_for(products):
    grouped=collections.OrderedDict(); seen=set()
    for product in products:
        identifier=str(product.get('id') or '').strip()
        if not identifier or identifier in seen: raise ValueError('Product IDs must be unique and nonempty')
        seen.add(identifier)
        source=str(product.get('desc') or product.get('description') or '').strip()
        if not source: continue
        group=grouped.setdefault(source,{'ids':[],'terms':set()}); group['ids'].append(identifier)
        for term in (str(product.get('brand') or '').strip(),product_phrase(product)):
            if includes(term,source): group['terms'].add(term)
    return grouped

def atomic_save(file, value):
    file.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w', encoding='utf-8', dir=file.parent, delete=False) as f:
        temp=f.name; json.dump(value,f,ensure_ascii=False,separators=(',',':')); f.write('\n'); f.flush(); os.fsync(f.fileno())
    os.replace(temp,file)

def git_checkpoint(file, push=False):
    rel=file.resolve().relative_to(ROOT)
    branch=subprocess.check_output(['git','branch','--show-current'],cwd=ROOT,text=True).strip()
    if branch != 'arena/05ff8eab-perfume-registry': raise RuntimeError('Refusing checkpoint on unexpected branch')
    subprocess.run(['git','add','--',str(rel)],cwd=ROOT,check=True)
    result=subprocess.run(['git','diff','--cached','--quiet','--',str(rel)],cwd=ROOT)
    if result.returncode == 1:
        subprocess.run(['git','commit','--only','-m','[skip ci] checkpoint: offline Spanish catalog','--',str(rel)],cwd=ROOT,check=True,stdout=subprocess.DEVNULL)
    elif result.returncode != 0: raise RuntimeError('Unable to inspect staged checkpoint')
    if push:
        subprocess.run(['git','push','origin','arena/05ff8eab-perfume-registry'],cwd=ROOT,check=True)

def run(products, translate_batch, existing, save, batch_size=25, commit_every=250, overrides=None):
    groups=groups_for(products); old=(existing or {}).get('products',{}); shared={}
    for e in old.values():
        if isinstance(e,dict) and isinstance(e.get('description'),str) and e.get('source_hash'):
            shared[e['source_hash']]=e['description']
    output={}; pending=[]; skipped=[]
    for source,group in groups.items():
        key=digest(source); value=(overrides or {}).get(key) or shared.get(key,'')
        if value and numbers(source)==numbers(value) and all(includes(t,value) for t in group['terms']):
            for identifier in group['ids']:output[identifier]={'source_hash':key,'description':value}
        else: pending.append((source,group))
    def checkpoint(commit=False):
        save({'format':1,'language':'es','products':output,'skipped':skipped,'complete':False},commit)
    checkpoint(False)
    processed=0; start=time.monotonic()
    for offset in range(0,len(pending),batch_size):
        batch=pending[offset:offset+batch_size]
        protected=[protect(source,group['terms']) for source,group in batch]
        result=translate_batch([s for s,_ in protected])
        if len(result)!=len(batch): raise ValueError('Translator returned an incomplete batch')
        for (source,group),(_,mapping),text in zip(batch,protected,result):
            value=restore(html.unescape(text),mapping) if isinstance(text,str) else None
            def valid(v):
                return bool(v and v.strip() and numbers(source)==numbers(v) and all(includes(t,v) for t in group['terms']))
            # If the model damaged a placeholder, retry unprotected text once;
            # the same strict name/number checks still apply before saving it.
            if not valid(value):
                retry=translate_batch([source])
                value=html.unescape(retry[0]) if len(retry)==1 and isinstance(retry[0],str) else None
            if not valid(value):
                skipped.extend(group['ids']); continue
            for identifier in group['ids']:output[identifier]={'source_hash':digest(source),'description':value.strip()}
        processed += len(batch)
        checkpoint(processed % commit_every == 0 or processed == len(pending))
        print(f'Processed {processed}/{len(pending)} distinct descriptions; saved {len(output)}/{len(products)} products; skipped {len(skipped)}; {time.monotonic()-start:.0f}s',flush=True)
    final={'format':1,'language':'es','products':output,'skipped':skipped,'complete':not skipped and len(output)==len(products)}
    save(final,True)
    return final

def failure_diagnostics(products, result):
    """Retain only missing catalog rows, not the entire supplier snapshot.

    Includes blank-source rows (which cannot enter groups_for), since those also
    make complete=False even when the model's explicit skipped list is empty.
    This is evidence only: it must never supply or approve a translation.
    """
    output = result.get('products', {})
    missing = []
    for product in products:
        identifier = str(product.get('id') or '').strip()
        if identifier in output:
            continue
        source = str(product.get('desc') or product.get('description') or '').strip()
        missing.append({'id': identifier, 'name': product.get('name'),
                        'brand': product.get('brand'), 'source': source,
                        'source_hash': digest(source),
                        'reason': 'blank-source' if not source else 'translation-rejected'})
    return {'complete': result['complete'], 'catalog_count': len(products),
            'saved_count': len(output), 'skipped': result.get('skipped', []),
            'missing': missing}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--catalog',type=Path,default=ROOT/'products.json');p.add_argument('--output',type=Path,default=DEFAULT_OUT)
    p.add_argument('--diagnostics',type=Path,help='Write missing source rows for failed-run diagnosis')
    p.add_argument('--overrides',type=Path,default=ROOT/'scripts/spanish-catalog-overrides.json')
    p.add_argument('--model-dir',type=Path,required=True);p.add_argument('--batch-size',type=int,default=25)
    p.add_argument('--commit-every',type=int,default=250);p.add_argument('--git-checkpoint',action='store_true');p.add_argument('--push-checkpoint',action='store_true')
    args=p.parse_args()
    if args.catalog.resolve()==args.output.resolve(): p.error('Refusing to overwrite product catalog')
    if args.diagnostics and args.diagnostics.resolve() in {args.catalog.resolve(), args.output.resolve(), args.overrides.resolve()}:
        p.error('Diagnostics must not overwrite catalog, translations or overrides')
    if args.push_checkpoint and not args.git_checkpoint: p.error('--push-checkpoint requires --git-checkpoint')
    if args.batch_size<1 or args.commit_every<args.batch_size or args.commit_every%args.batch_size: p.error('Invalid batch/commit interval')
    import ctranslate2, sentencepiece
    products=json.loads(args.catalog.read_text(encoding='utf-8'))
    previous=json.loads(args.output.read_text(encoding='utf-8')) if args.output.exists() else None
    tokenizer=sentencepiece.SentencePieceProcessor(model_file=str(args.model_dir/'sentencepiece.model'))
    translator=ctranslate2.Translator(str(args.model_dir/'model'),device='cpu',compute_type='int8',intra_threads=2)
    def translate(items):
        results=translator.translate_batch([tokenizer.encode(s,out_type=str) for s in items],beam_size=4,max_decoding_length=512)
        return [tokenizer.decode(r.hypotheses[0]) if len(r.hypotheses[0])<512 else '' for r in results]
    def save(data,commit):
        atomic_save(args.output,data)
        if commit and args.git_checkpoint: git_checkpoint(args.output,args.push_checkpoint)
    overrides=json.loads(args.overrides.read_text(encoding='utf-8')) if args.overrides.exists() else {}
    final=run(products,translate,previous,save,args.batch_size,args.commit_every,overrides)
    if args.diagnostics:
        atomic_save(args.diagnostics, failure_diagnostics(products, final))
    print('Finished; complete:',final['complete'], 'omitted:',len(final['skipped']),flush=True)

if __name__=='__main__': main()
