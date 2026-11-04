#!/usr/bin/env python3
"""Create a resumable exact-text dictionary using the local offline model."""
import argparse, html, json, re, time
from pathlib import Path
import translate_catalog_es as common

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--input',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--model-dir',type=Path,required=True);p.add_argument('--batch-size',type=int,default=25);a=p.parse_args()
 import ctranslate2, sentencepiece
 source=json.loads(a.input.read_text(encoding='utf8')); names={x for x in source['protectedNames'] if len(x)>=4}
 previous=json.loads(a.output.read_text(encoding='utf8')) if a.output.exists() else {}; pending=[t for t in source['texts'] if t not in previous];sp=sentencepiece.SentencePieceProcessor(model_file=str(a.model_dir/'sentencepiece.model'));engine=ctranslate2.Translator(str(a.model_dir/'model'),device='cpu',compute_type='int8',intra_threads=2)
 def translate(items):
  result=engine.translate_batch([sp.encode(x,out_type=str) for x in items],beam_size=4,max_decoding_length=512)
  return [html.unescape(sp.decode(r.hypotheses[0])) if len(r.hypotheses[0])<512 else '' for r in result]
 failed=[];start=time.monotonic()
 for start_idx in range(0,len(pending),a.batch_size):
  batch=pending[start_idx:start_idx+a.batch_size]; guarded=[]
  for text in batch:
   relevant={name for name in names if name in text and common.includes(name,text)}
   guarded.append((relevant,common.protect(text,relevant)))
  values=translate([text for _,(text,_) in guarded])
  for source_text,(terms,(_,mapping)),value in zip(batch,guarded,values):
   output=common.restore(value,mapping)
   def valid(v):return bool(v and v.strip() and common.numbers(source_text)==common.numbers(v) and all(common.includes(n,v) for n in terms))
   if not valid(output): output=translate([source_text])[0]
   if valid(output):previous[source_text]=output.strip()
   else: failed.append(source_text)
  common.atomic_save(a.output,previous)
  print(f'Site strings: {min(start_idx+len(batch),len(pending))}/{len(pending)}; saved {len(previous)}; skipped {len(failed)}; {time.monotonic()-start:.0f}s',flush=True)
 if failed:
  common.atomic_save(a.output.with_name('spanish-ui-skipped.json'),failed)
 print('Site dictionary complete; skipped',len(failed),flush=True)
if __name__=='__main__':main()
