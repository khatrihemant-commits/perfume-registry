import importlib.util, unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('catalog',Path(__file__).resolve().parents[1]/'translate_catalog_es.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Checkpoints(unittest.TestCase):
 def test_preserve_names_numbers_resume_and_skip_stale(self):
  old={'id':'1','name':'Brand Scent','brand':'Brand','desc':'Brand Scent was created in 2020.'}
  new={'id':'2','name':'Other','brand':'Brand','desc':'Brand Other launched in 2024.'}
  cache={'products':{'1':{'source_hash':m.digest(old['desc']),'description':'Brand Scent fue creada en 2020.'}}}
  saved=[];calls=[]
  def translate(batch): calls.extend(batch);return ['Fragancia '+x for x in batch]
  out=m.run([old,new],translate,cache,lambda d,c:saved.append((dict(d['products']),c)),batch_size=1,commit_every=1)
  self.assertEqual(len(calls),1);self.assertTrue(out['complete']);self.assertIn('Brand',out['products']['2']['description']);self.assertIn('2024',out['products']['2']['description']);self.assertTrue(any(commit for _,commit in saved))
 def test_unrestored_tokens_or_numbers_are_omitted(self):
  p={'id':'1','name':'Brand Scent','brand':'Brand','desc':'Brand Scent launched in 2025.'}
  out=m.run([p],lambda x:['Fragancia inválida'],{},lambda *_:None,batch_size=1,commit_every=1)
  self.assertFalse(out['complete']);self.assertNotIn('1',out['products']);self.assertEqual(out['skipped'],['1'])
 def test_all_cached_translations_match_source_numbers_and_names(self):
  import json
  root=Path(__file__).resolve().parents[2]
  products=json.loads((root/'products.json').read_text())
  cache=json.loads((root/'assets/spanish-catalog-progress.json').read_text())
  self.assertTrue(cache['complete']);self.assertEqual(len(cache['products']),len(products))
  for source,group in m.groups_for(products).items():
   for identifier in group['ids']:
    entry=cache['products'][identifier];self.assertEqual(entry['source_hash'],m.digest(source));self.assertEqual(m.numbers(source),m.numbers(entry['description']))
    self.assertTrue(all(m.includes(term,entry['description']) for term in group['terms']),identifier)
 def test_failure_diagnostics_retain_rejected_and_blank_source_rows(self):
  rows=[{'id':'1','name':'Brand Scent','brand':'Brand','desc':'Brand Scent launched in 2025.'},
        {'id':'2','name':'Empty','desc':''},
        {'id':'3','name':'Cached','desc':'Catalog description.'}]
  cached={'products':{'3':{'source_hash':m.digest(rows[2]['desc']),'description':'Descripción del catálogo.'}}}
  out=m.run(rows,lambda batch:['Invalid']*len(batch),cached,lambda *_:None,batch_size=1,commit_every=1)
  evidence=m.failure_diagnostics(rows,out)
  self.assertFalse(out['complete']);self.assertEqual(out['skipped'],['1'])
  self.assertEqual(evidence['catalog_count'],3);self.assertEqual(evidence['saved_count'],1)
  self.assertEqual([r['id'] for r in evidence['missing']],['1','2'])
  self.assertEqual(evidence['missing'][0]['source'],rows[0]['desc'])
  self.assertEqual(evidence['missing'][0]['source_hash'],m.digest(rows[0]['desc']))
  self.assertEqual(evidence['missing'][1]['reason'],'blank-source')
  self.assertNotIn('3',[r['id'] for r in evidence['missing']])
 def test_complete_diagnostics_are_empty(self):
  self.assertEqual(m.failure_diagnostics([{'id':'1'}],{'complete':True,'products':{'1':{}},'skipped':[]})['missing'],[])
 def test_exact_545577_translation_regression_uses_source_hash_override(self):
  import json
  source='First released in 2017, La Vie Est Belle L’Eclat by Lancome Paris is a casually elegant, feminine fragrance that beautifully balances powdery and white floral accords with bright hints of fruit. Lovely shimmering…'
  product={'id':'545577','name':"Lancome La Vie Est Belle L'eclat L'eau de Toilette Spray 1.7 oz",'brand':'Lancome','desc':source}
  key='2d24dfd2c676de9969d251c40e2d872ccf6e2a99387389fe804ac324c76473a7'
  self.assertEqual(m.digest(source),key)
  overrides=json.loads((Path(__file__).resolve().parents[1]/'spanish-catalog-overrides.json').read_text())
  def no_model(_): self.fail('Exact reviewed override must not call the model')
  out=m.run([product],no_model,{},lambda *_:None,overrides=overrides)
  self.assertTrue(out['complete']);self.assertEqual(out['skipped'],[])
  entry=out['products']['545577'];self.assertEqual(entry['source_hash'],key)
  self.assertIn('La Vie Est Belle L’Eclat',entry['description'])
  self.assertIn('Lancome Paris',entry['description'])
  self.assertEqual(m.numbers(source),m.numbers(entry['description']))
  # A changed source must not inherit the reviewed translation. Missing year or
  # brand in a proposed override must still fail the existing validation gates.
  for changed,override in [(dict(product,desc=source+' Changed.'),overrides),
                           (product,{key:'Fragancia de Lancome Paris.'}),
                           (product,{key:'Fragancia de 2017.'}),
                           (product,{key:'   '})]:
   rejected=m.run([changed],lambda batch:[''],{},lambda *_:None,overrides=override)
   self.assertFalse(rejected['complete']);self.assertEqual(rejected['skipped'],['545577'])
 def test_prevents_duplicate_ids(self):
  with self.assertRaises(ValueError):m.groups_for([{'id':1,'desc':'x'},{'id':1,'desc':'y'}])
if __name__=='__main__':unittest.main()
