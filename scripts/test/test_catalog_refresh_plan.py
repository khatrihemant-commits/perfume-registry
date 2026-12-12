import contextlib
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('refresh_plan', ROOT/'scripts/catalog_refresh_plan.py')
plan = importlib.util.module_from_spec(spec)
spec.loader.exec_module(plan)
spec = importlib.util.spec_from_file_location('refresh_updater', ROOT/'update_catalog.py')
updater = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updater)
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
XML = ('<?xml version="1.0" encoding="UTF-8"?>\n'
       '<urlset xmlns="'+NS+'" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
       '<url><loc>https://www.perfumeregistry.com/guides/existing</loc>'
       '<lastmod>2020-01-01</lastmod><xhtml:link rel="alternate" hreflang="es" href="https://www.perfumeregistry.com/es/guias/existente"/></url>\n'
       '<url><loc>https://www.perfumeregistry.com/products/published</loc></url>\n</urlset>\n')
OLD = [{'id':'1','slug':'published'}]

class RefreshPlan(unittest.TestCase):
    def test_existing_sitemap_is_byte_identical_for_same_catalog(self):
        with tempfile.TemporaryDirectory() as tmp:
            f=Path(tmp)/'sitemap.xml';f.write_text(XML)
            self.assertEqual(plan.sitemap_with_products(f,OLD),XML)
            self.assertEqual(f.read_text(),XML)

    def test_append_preserves_all_old_entries_metadata_and_no_duplicates(self):
        with tempfile.TemporaryDirectory() as tmp:
            f=Path(tmp)/'sitemap.xml';f.write_text(XML)
            rows=OLD+[{'id':'2','slug':'new-product'}]
            out=plan.sitemap_with_products(f,rows)
            added=out.replace(XML[:XML.index('</urlset>')],'',1).split('</urlset>')[0]
            self.assertEqual(out.replace(added,'',1),XML)
            root=ET.fromstring(out)
            self.assertEqual(len(root.findall('{'+NS+'}url')),3)
            self.assertIn('lastmod',out);self.assertIn('hreflang="es"',out)
            f.write_text(out);self.assertEqual(plan.sitemap_with_products(f,rows),out)

    def test_prefixed_sitemap_uses_valid_namespaced_additions(self):
        with tempfile.TemporaryDirectory() as tmp:
            f=Path(tmp)/'sitemap.xml';f.write_text('<s:urlset xmlns:s="'+NS+'"><s:url><s:loc>https://www.perfumeregistry.com/</s:loc></s:url></s:urlset>')
            out=plan.sitemap_with_products(f,OLD)
            self.assertEqual(len(ET.fromstring(out).findall('{'+NS+'}url')),2)

    def test_bad_sitemaps_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            f=Path(tmp)/'sitemap.xml'
            for text in ['not xml','<sitemapindex xmlns="'+NS+'"/>','<urlset xmlns="'+NS+'"/>',XML.replace('https://www.perfumeregistry.com/guides/existing','https://foreign.test/a'),XML.replace('</urlset>','<url><loc>https://www.perfumeregistry.com/products/published</loc></url></urlset>')]:
                f.write_text(text)
                with self.assertRaises((ValueError,ET.ParseError)):plan.sitemap_with_products(f,OLD)
                self.assertEqual(f.read_text(),text)

    def test_missing_and_renamed_ids_still_fail(self):
        for rows in [[{'id':'2','slug':'another'}],[{'id':'1','slug':'renamed'}]]:
            with self.assertRaises(plan.IdentityLoss) as error:plan.ensure_identity_continuity(OLD,rows)
            self.assertFalse(error.exception.report['complete'])
            self.assertEqual(error.exception.report['removed_or_renamed'][0]['id'],'1')

    def test_duplicate_empty_and_unsafe_identities_fail(self):
        for rows in [[],OLD+OLD,[{'id':'','slug':'a'}],[{'id':'1','slug':'../a'}],[{'id':'1','slug':'same'},{'id':'2','slug':'same'}]]:
            with self.assertRaises(ValueError):plan.ensure_identity_continuity(OLD,rows)

    def test_additions_pass_without_mutating_rows(self):
        rows=OLD+[{'id':'2','slug':'new','orderable':False,'availability':'out_of_stock','price':17}]
        before=json.dumps(rows,sort_keys=True)
        self.assertTrue(plan.ensure_identity_continuity(OLD,rows)['complete'])
        self.assertEqual(json.dumps(rows,sort_keys=True),before)

    def test_missing_reasons_are_supported_by_supplier_audit(self):
        for audit,reason in [({},'absent_from_candidate'),({'supplier_ids':['2']},'absent_from_supplier_snapshot'),({'supplier_ids':['1','2'],'excluded_ids':{'1':'invalid_wholesale_cost'}},'invalid_wholesale_cost'),({'supplier_ids':['1','2'],'excluded_ids':{'1':'nonpositive_wholesale_cost'}},'nonpositive_wholesale_cost')]:
            with self.assertRaises(plan.IdentityLoss) as error:plan.ensure_identity_continuity(OLD,[{'id':'2','slug':'other'}],audit)
            self.assertEqual(error.exception.report['removed_or_renamed'][0]['reason'],reason)

    def _main_fixture(self,tmp):
        d=Path(tmp);(d/'scripts/data').mkdir(parents=True)
        (d/'products.json').write_text(json.dumps(OLD))
        (d/'scripts/data/product-url-history.json').write_text('{"version":1,"owners":{"published":["1"]}}')
        (d/'sitemap.xml').write_text(XML);(d/'feed.xml').write_text('existing feed')
        return d

    def test_main_rejects_identity_loss_before_all_output_writes(self):
        with tempfile.TemporaryDirectory() as tmp, tempfile.TemporaryDirectory() as diagnostics:
            d=self._main_fixture(tmp);before={str(f.relative_to(d)):f.read_bytes() for f in d.rglob('*') if f.is_file()};cwd=os.getcwd()
            try:
                os.chdir(d)
                with patch.object(updater,'download_feed',return_value=io.BytesIO()),patch.object(updater,'build_catalog',return_value=[{'id':'2','slug':'other'}]),patch.dict(os.environ,{'RUNNER_TEMP':diagnostics}),contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
                    with self.assertRaises(SystemExit) as error:updater.main()
                    self.assertEqual(error.exception.code,1)
                self.assertEqual({str(f.relative_to(d)):f.read_bytes() for f in d.rglob('*') if f.is_file()},before)
                report=json.loads((Path(diagnostics)/'catalog-diagnostics/supplier-preflight.json').read_text())
                self.assertEqual(report['removed_or_renamed'][0]['published_slug'],'published')
            finally:os.chdir(cwd)

    def test_main_rejects_invalid_sitemap_before_catalog_or_history_write(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=self._main_fixture(tmp);(d/'sitemap.xml').write_text('bad xml');before={str(f.relative_to(d)):f.read_bytes() for f in d.rglob('*') if f.is_file()};cwd=os.getcwd()
            try:
                os.chdir(d)
                with patch.object(updater,'download_feed',return_value=io.BytesIO()),patch.object(updater,'build_catalog',return_value=OLD),contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
                    with self.assertRaises(SystemExit):updater.main()
                self.assertEqual({str(f.relative_to(d)):f.read_bytes() for f in d.rglob('*') if f.is_file()},before)
            finally:os.chdir(cwd)

    def test_main_accepted_refresh_preserves_sitemap_exactly(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=self._main_fixture(tmp);cwd=os.getcwd()
            try:
                os.chdir(d)
                with patch.object(updater,'download_feed',return_value=io.BytesIO()),patch.object(updater,'build_catalog',return_value=OLD),patch.object(updater,'write_merchant_feed') as merchant,contextlib.redirect_stdout(io.StringIO()):updater.main()
                self.assertEqual((d/'sitemap.xml').read_text(),XML)
                merchant.assert_called_once_with(OLD)
                self.assertEqual(json.loads((d/'products.json').read_text()),OLD)
            finally:os.chdir(cwd)

    def _csv(self, costs):
        import csv
        stream=io.StringIO()
        fields=['ITEM','Wholesale_USD','BRAND','NAME','TYPE','Size','GENDER','DESCRIPTION','IMAGE','URL']
        writer=csv.DictWriter(stream,fieldnames=fields);writer.writeheader()
        for item,cost in costs:
            writer.writerow(dict(zip(fields,[item,cost,'Fixture','Fixture Product '+item,'Eau De Parfum Spray','1 oz','Women','Synthetic test description','https://example.test/image','https://example.test/item'])))
        stream.seek(0);return stream

    def test_builder_records_cost_exclusions_without_restoring_products(self):
        audit={}
        with patch.dict(os.environ,{'SUPPLIER_STOCK_COLUMN':'','SUPPLIER_STOCK_FORMAT':''}):
            rows=updater.build_catalog(self._csv([('1','10'),('2','0'),('3','not numeric')]),[],{'version':1,'owners':{}},audit=audit)
        self.assertEqual([p['id'] for p in rows],['1'])
        self.assertEqual(audit['supplier_ids'],['1','2','3'])
        self.assertEqual(audit['excluded_ids'],{'2':'nonpositive_wholesale_cost','3':'invalid_wholesale_cost'})
        self.assertEqual(audit['supplier_rows'],3)

    def test_optional_audit_does_not_change_price_stock_or_candidate_rows(self):
        with patch.dict(os.environ,{'SUPPLIER_STOCK_COLUMN':'','SUPPLIER_STOCK_FORMAT':''}):
            a=updater.build_catalog(self._csv([('1','10')]),[],{'version':1,'owners':{}})
            b=updater.build_catalog(self._csv([('1','10')]),[],{'version':1,'owners':{}},audit={})
        self.assertEqual(a,b)
        self.assertEqual(a[0]['price'],updater.price_from_cost(10))
        self.assertNotIn('availability',a[0])

    def test_builder_duplicate_positive_id_still_fails_before_publication(self):
        with patch.dict(os.environ,{'SUPPLIER_STOCK_COLUMN':'','SUPPLIER_STOCK_FORMAT':''}):
            with self.assertRaises(ValueError):updater.build_catalog(self._csv([('1','10'),('1','12')]),[],{'version':1,'owners':{}},audit={})

if __name__=='__main__':unittest.main()
