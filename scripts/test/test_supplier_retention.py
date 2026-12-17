"""True absence retains URLs; invalid supplier rows never bypass publication guards."""
import contextlib
import copy
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from scripts.test import test_catalog_refresh_plan as fixture_module
from scripts.catalog_refresh_plan import retain_supplier_absent, ensure_identity_continuity, IdentityLoss
updater = fixture_module.updater
OLD = [{'id':'1','slug':'published','name':'Original','title':'Original','desc':'Exact description',
        'translation':{'es':'Descripción exacta'},'price':19.99,'cost':10,'brand':'Fixture','image':'https://example.test/photo'}]
NEW = {'id':'2','slug':'new-product'}
def audit(ids):
    return {'supplier_rows':len(ids),'supplier_ids':ids,'excluded_ids':{}}
class SupplierRetention(unittest.TestCase):
    def test_omission_preserves_content_and_inputs_without_purchase_permission(self):
        before=copy.deepcopy(OLD);incoming=[NEW.copy()]
        rows=retain_supplier_absent(OLD,incoming,audit(['2']));p=rows[-1]
        self.assertEqual({k:v for k,v in p.items() if k not in {'availability','in_stock','orderable','catalog_status'}},OLD[0])
        self.assertEqual((p['availability'],p['in_stock'],p['orderable'],p['catalog_status']),('out_of_stock',False,False,'missing_from_supplier'))
        self.assertEqual(OLD,before);self.assertEqual(incoming,[NEW]);self.assertTrue(ensure_identity_continuity(OLD,rows)['complete'])
    def test_repeated_omission_is_idempotent(self):
        first=retain_supplier_absent(OLD,[NEW.copy()],audit(['2']))
        self.assertEqual(retain_supplier_absent(first,[NEW.copy()],audit(['2'])),first)
    def test_supplier_reordering_does_not_reorder_published_rows(self):
        previous=[{'id':'1','slug':'first'},{'id':'2','slug':'second'},{'id':'3','slug':'third'}]
        incoming=[{'id':'3','slug':'third'},{'id':'1','slug':'first'},{'id':'2','slug':'second'}]
        result=retain_supplier_absent(previous,incoming,audit(['1','2','3']))
        self.assertEqual([p['id'] for p in result],['1','2','3'])
        self.assertEqual(retain_supplier_absent(result,list(reversed(incoming)),audit(['1','2','3'])),result)
    def test_present_invalid_published_row_blocks_even_with_other_omissions(self):
        evidence=audit(['1','2']);evidence['excluded_ids']={'1':'nonpositive_wholesale_cost'}
        with self.assertRaises(IdentityLoss) as error:retain_supplier_absent(OLD+[{'id':'3','slug':'third'}],[NEW.copy()],evidence)
        self.assertEqual(error.exception.report['removed_or_renamed'][0]['reason'],'nonpositive_wholesale_cost')
    def test_rename_collision_and_empty_candidate_fail_closed(self):
        for rows,evidence in [([{'id':'1','slug':'renamed'}],audit(['1'])),([{'id':'2','slug':'published'}],audit(['2'])),([],audit(['2']))]:
            with self.assertRaises(ValueError):retain_supplier_absent(OLD,rows,evidence)
    def test_raw_evidence_is_required_for_retention_and_must_be_consistent(self):
        self.assertEqual(retain_supplier_absent(OLD,[NEW.copy()],{}),[NEW])
        for evidence in [audit([]),audit(['2','2']),audit(['3']),{'supplier_ids':['2']},audit([''])]:
            with self.assertRaises(ValueError):retain_supplier_absent(OLD,[NEW.copy()],evidence)
    def test_exact_id_returns_use_validated_new_data_with_existing_slug(self):
        previous=retain_supplier_absent(OLD,[NEW.copy()],audit(['2']));evidence={}
        with patch.dict(os.environ,{'SUPPLIER_STOCK_COLUMN':'','SUPPLIER_STOCK_FORMAT':''}):
            rows=updater.build_catalog(fixture_module.RefreshPlan()._csv([('1','12'),('2','9')]),previous,{'version':1,'owners':{}},audit=evidence)
        result=retain_supplier_absent(previous,rows,evidence);p=next(p for p in result if p['id']=='1')
        self.assertEqual(p['slug'],'published');self.assertEqual(p['catalog_status'],'active_feed');self.assertTrue(p['orderable']);self.assertNotIn('in_stock',p);self.assertEqual(p['cost'],12)
    def test_return_with_explicit_zero_stock_stays_unorderable(self):
        text=fixture_module.RefreshPlan()._csv([('1','12')]).read().splitlines();csv=io.StringIO(text[0]+',STOCK\n'+text[1]+',0\n')
        with patch.dict(os.environ,{'SUPPLIER_STOCK_COLUMN':'STOCK','SUPPLIER_STOCK_FORMAT':'quantity'}):
            rows=updater.build_catalog(csv,OLD,{'version':1,'owners':{}},audit={})
        self.assertFalse(rows[0]['orderable']);self.assertEqual(rows[0]['availability'],'out_of_stock')
    def test_real_main_csv_preserves_old_url_translation_and_merchant_stock(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=fixture_module.RefreshPlan()._main_fixture(tmp);(d/'products.json').write_text(json.dumps(OLD));(d/'translation.json').write_text('{"es":"sin cambios"}');oldxml=(d/'sitemap.xml').read_text();cwd=os.getcwd()
            try:
                os.chdir(d)
                with patch.object(updater,'download_feed',return_value=fixture_module.RefreshPlan()._csv([('2','10')])),contextlib.redirect_stdout(io.StringIO()):updater.main()
                rows=json.loads((d/'products.json').read_text());p=next(p for p in rows if p['id']=='1');self.assertFalse(p['orderable']);self.assertEqual(p['desc'],OLD[0]['desc']);self.assertEqual((d/'translation.json').read_text(),'{"es":"sin cambios"}');self.assertIn(oldxml[:oldxml.index('</urlset>')],(d/'sitemap.xml').read_text())
                import xml.etree.ElementTree as ET
                ns='{http://base.google.com/ns/1.0}';items=ET.parse(d/'feed.xml').findall('channel/item');states={i.find(ns+'id').text:i.find(ns+'availability').text for i in items};self.assertEqual(states['1'],'out_of_stock');self.assertEqual(states['2'],'in_stock')
            finally:os.chdir(cwd)
    def test_invalid_published_cost_blocks_all_output_writes(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=fixture_module.RefreshPlan()._main_fixture(tmp);before={str(p.relative_to(d)):p.read_bytes() for p in d.rglob('*') if p.is_file()};cwd=os.getcwd()
            try:
                os.chdir(d)
                with patch.object(updater,'download_feed',return_value=fixture_module.RefreshPlan()._csv([('1','0'),('2','10')])),contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
                    with self.assertRaises(SystemExit):updater.main()
                self.assertEqual({str(p.relative_to(d)):p.read_bytes() for p in d.rglob('*') if p.is_file()},before)
            finally:os.chdir(cwd)
if __name__=='__main__':unittest.main()
