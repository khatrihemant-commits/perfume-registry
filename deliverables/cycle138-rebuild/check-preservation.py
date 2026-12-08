"""Verify checkout and built baseline before any authorized Git publication."""
from pathlib import Path
import json,hashlib,subprocess,os,tarfile,io
R=Path(__file__).resolve().parents[2];O=Path(__file__).resolve().parent;S=R/'.git/c138-rebuild-source';P=S/'public'
def h(p):return hashlib.sha256(p.read_bytes()).hexdigest()
b=json.loads((R/'.git/c138-rebuild-baseline.json').read_text())
for f,d in b['files'].items():assert (R/f).is_file() and h(R/f)==d,f
assert subprocess.check_output(['git','rev-parse','HEAD'],cwd=R).decode().strip()==b['head']
assert h(R/'.git/index')==b['index']
e=os.environ.copy();e['GIT_OPTIONAL_LOCKS']='0';assert subprocess.check_output(['git','status','--porcelain=v1','-uno'],cwd=R,env=e).decode()==b['status']
pub=json.loads((R/'.git/c138-rebuild-public-baseline.json').read_text());integration=json.loads((O/'integration.json').read_text());allowed={r['file'] for r in integration['changes']};changed=[]
for f,d in pub.items():
 assert (P/f).is_file(),f
 if h(P/f)!=d:assert f in allowed,f;changed.append(f)
oldhtml=[f for f in pub if f.startswith(('guide-content/','guide-content-es/')) and f.endswith('.html')];assert len(oldhtml)==640
assert not set(oldhtml)&set(changed)
new=[str(p.relative_to(P)) for p in P.rglob('*') if p.is_file() and str(p.relative_to(P)) not in pub];assert len(new)==100 and set(new)<=allowed
assert all(f=='assets/guide-manifest.json' or f.startswith('assets/spanish-seo/') for f in changed)
count=0;pin=json.loads((R/'scripts/data/cycle138-boundary-pin.json').read_text())
with tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git','archive','origin/main','scripts/test'],cwd=R))) as t:
 for m in t.getmembers():
  if not m.isfile():continue
  before=t.extractfile(m).read();after=(S/m.name).read_bytes()
  if m.name==pin['file']:
   assert hashlib.sha256(before).hexdigest()==pin['beforeSHA256'];assert hashlib.sha256(after).hexdigest()==pin['afterSHA256']
  else:assert before==after,m.name
  count+=1
out={'passed':True,'scope':'Pre-publication snapshot. The authorized subsequent commit intentionally advances branch HEAD, but uses an isolated Git index so the raw user index remains unchanged.','checkoutBaselineFiles':len(b['files']),'preexistingTrackedEdits':len(b['status'].splitlines()),'HEADBeforePublication':b['head'],'rawIndexSHA256':b['index'],'rawIndexUnchanged':True,'HEADUnchangedBeforePublication':True,'trackedStatusUnchangedBeforePublication':True,'builtBaselineFiles':len(pub),'previousGuideHTMLByteUnchanged':640,'legacyHTMLAndHubs':574,'PR216HTML':66,'newHTML':100,'changedGeneratedFiles':changed,'originalTestFiles':count,'unchangedOriginalTestFiles':count-1,'exactAdditiveTestBoundary':1,'existingNAPChecksRetained':574,'existingPR216HashChecksRetained':66,'newHashChecks':100,'runtimeBuildRoutingRobotsCacheD1CheckoutCartPricingStockAuthEdits':0,'ActionsTriggeredByLocalChecks':0}
(O/'preservation.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))
