import concurrent.futures,subprocess,json,re,time,sys
from pathlib import Path
repo=Path(__file__).resolve().parents[2]
root=Path(sys.argv[1]).resolve(); label=sys.argv[2]; out=repo/'.git/checkout-triage'/label;out.mkdir(exist_ok=True)
original=json.loads((repo/'deliverables/checkout-cro-audit/full-suite-summary.json').read_text())['failures'];groups={}
for row in original:
 f=re.search(r'scripts/test/([^:]+)',row['location'])[1];groups.setdefault(f,[]).append(row)
def run(pair):
 f,rows=pair;cmd=['node','--test']
 if not any(r['name']=='scripts/test/'+f for r in rows):cmd+=['--test-name-pattern=^(?:'+'|'.join(re.escape(r['name']) for r in rows)+')$']
 cmd+=['scripts/test/'+f];start=time.monotonic();timeout=False
 with (out/(f+'.log')).open('w') as log:
  try:p=subprocess.run(cmd,cwd=root,stdout=log,stderr=subprocess.STDOUT,timeout=300);code=p.returncode
  except subprocess.TimeoutExpired:code=None;timeout=True
 text=(out/(f+'.log')).read_text();fails=[]
 for m in re.finditer(r'^not ok (\d+) - ([^\n]+)',text,re.M):
  block=text[m.end():];block=block[:block.find('\n  ...')];fails.append({'name':m[2],'diagnostic':block[:4000]})
 result={'file':f,'exitCode':code,'timeout':timeout,'seconds':round(time.monotonic()-start,2),'failures':fails,'originalNames':[r['name'] for r in rows],'tapCounts':{k:int(v) for k,v in re.findall(r'^# (tests|pass|fail|skipped|cancelled) (\d+)$',text,re.M)}}
 (out/(f+'.json')).write_text(json.dumps(result,indent=2)+'\n');print(f,code,'failed',len(fails),flush=True);return result
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(run,groups.items()))
(out/'results.json').write_text(json.dumps(results,indent=2)+'\n')
print('COMPLETE',len(results),'files',sum(len(r['failures'])for r in results),'failure records',flush=True)
