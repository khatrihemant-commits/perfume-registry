"""Offline publication-package checks. Does not build or modify the site."""
import hashlib,json,re,subprocess,unittest
from html.parser import HTMLParser
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'deliverables/fragrance-guides-publication';BASE='https://www.perfumeregistry.com'
class Document(HTMLParser):
 def __init__(self):super().__init__();self.h1=0;self.tables=0;self.lang=None;self.hrefs=[];self.canonical=[];self.alternates={};self.scripts=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='html':self.lang=a.get('lang')
  if tag=='h1':self.h1+=1
  if tag=='table':self.tables+=1
  if tag=='a':self.hrefs.append(a.get('href'))
  if tag=='script':self.scripts.append(a)
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if tag=='link' and a.get('rel')=='alternate':self.alternates[a.get('hreflang')]=a.get('href')
def assert_known_links(links,inventory):
 for href in links:
  if href is None or BASE+href not in inventory:raise ValueError('Unknown article link: '+str(href))
def assert_document(doc,article,inventory):
 assert doc.lang==article['language'];assert doc.h1==1;assert doc.tables==1
 assert doc.canonical==[BASE+article['url']];assert not doc.scripts
 assert doc.alternates[article['language']]==BASE+article['url'];other='es' if article['language']=='en' else 'en';assert doc.alternates[other]==BASE+article['pairedUrl']
 assert_known_links(doc.hrefs,inventory)
class PackageTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.articles=json.loads((OUT/'articles.json').read_text())['articles'];cls.manifest=json.loads((OUT/'publication-manifest.json').read_text())['articles'];cls.inventory=set()
  for f in ['sitemap.xml','sitemap-es.xml']:cls.inventory.update(re.findall(r'<loc>([^<]+)</loc>',subprocess.check_output(['git','show','origin/main:'+f],cwd=ROOT).decode()))
 def test_exact_active_pair_set_and_languages(self):
  expected=set(range(1,39))-{1,7,8,19,22};self.assertEqual(len(self.articles),66);self.assertEqual({a['pair'] for a in self.articles},expected)
  for pair in expected:self.assertEqual(sorted(a['language'] for a in self.articles if a['pair']==pair),['en','es'])
 def test_unique_new_paths_and_reciprocal_pairing(self):
  by_url={a['url']:a for a in self.articles};self.assertEqual(len(by_url),66)
  for a in self.articles:self.assertNotIn(BASE+a['url'],self.inventory);self.assertEqual(by_url[a['pairedUrl']]['pairedUrl'],a['url'])
 def test_complete_documents_and_direct_inventory_links(self):
  for a in self.articles:
   text=(OUT/a['html']).read_text();d=Document();d.feed(text);assert_document(d,a,self.inventory)
   self.assertEqual(hashlib.sha256((OUT/a['html']).read_bytes()).hexdigest(),a['sha256'])
 def test_negative_unknown_link(self):
  with self.assertRaises(ValueError):assert_known_links(['/products/invented-product'],self.inventory)
 def test_negative_duplicate_heading_and_wrong_locale(self):
  a=self.articles[0];d=Document();d.feed((OUT/a['html']).read_text());d.h1=2
  with self.assertRaises(AssertionError):assert_document(d,a,self.inventory)
  d.h1=1;d.lang='fr'
  with self.assertRaises(AssertionError):assert_document(d,a,self.inventory)
 def test_policy_and_notes_disclosure(self):
  for a in self.articles:
   b=a['bodyHtml'];self.assertIn('$50.00',b);self.assertIn('$7.95',b);self.assertRegex(b,r'(?i)\b(?:30|thirty)\b')
   self.assertIn('unopened' if a['language']=='en' else 'sin abrir',b)
   self.assertIn('Not verified' if a['language']=='en' else 'No verificadas',b)
   self.assertIn('Presentation wording' if a['language']=='en' else 'Presentación indicada',b)
 def test_special_fact_guards(self):
  for a in self.articles:
   b=a['bodyHtml']
   if a['pair']==13:self.assertIn('Jean Paul Gaultier',b);self.assertIn('Carolina Herrera',b)
   if a['pair']==29:self.assertIn('.84 oz',b);self.assertIn('8.4 oz',b)
   if a['pair']==31:self.assertIn('20 ml',b);self.assertIn('No 20 ml' if a['language']=='en' else 'No apareció',b)
   if a['pair']==37:self.assertIn('.8 oz',b);self.assertIn('25 ml',b)
 def test_json_and_manifest_same_records(self):
  self.assertEqual({a['url'] for a in self.articles},{a['url'] for a in self.manifest})
  for a in self.articles:self.assertTrue((OUT/a['markdown']).is_file());self.assertEqual(a['state'],'staged_not_published')
if __name__=='__main__':unittest.main(verbosity=2)
