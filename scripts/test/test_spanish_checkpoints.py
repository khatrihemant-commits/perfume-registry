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
 def test_prevents_duplicate_ids(self):
  with self.assertRaises(ValueError):m.groups_for([{'id':1,'desc':'x'},{'id':1,'desc':'y'}])
if __name__=='__main__':unittest.main()
