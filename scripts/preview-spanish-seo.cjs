#!/usr/bin/env node
/* Isolated review preview: uses repository Worker, NOT the current live Worker. */
'use strict';
const http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),{Miniflare}=require('miniflare');
const root=path.resolve(__dirname,'..'),port=Number(process.env.PORT||8769);const types={'.html':'text/html; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
async function asset(req){
 let pathname;try{pathname=decodeURIComponent(new URL(req.url).pathname)}catch(_){return new Response('Bad request',{status:400})}
 if(!['GET','HEAD'].includes(req.method))return new Response('Disabled',{status:403});
 if(pathname==='/sw.js')return new Response('Disabled',{status:404});
 const allowed=pathname==='/index.html'||pathname.startsWith('/assets/')||['/products.json','/sitemap.xml','/sitemap-es.xml','/robots.txt'].includes(pathname);
 if(!allowed){if(path.extname(pathname))return new Response('Not found',{status:404});pathname='/index.html'}
 const file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep)||pathname.split('/').some(part=>part==='..'||part.startsWith('.')))return new Response('Forbidden',{status:403});
 try{const content=await fs.readFile(file);return new Response(req.method==='HEAD'?null:content,{headers:{'content-type':types[path.extname(file).toLowerCase()]||'application/octet-stream'}})}catch(_){return new Response('Not found',{status:404})}
}
(async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'spanish-worker-preview-')),file=path.join(temp,'worker.mjs');
 execFileSync(process.execPath,[path.join(__dirname,'seo-ssr/wrap-spanish-worker.cjs'),path.join(root,'scripts/seo-ssr/worker-with-current-guide.js'),file]);let script=await fs.readFile(file,'utf8');
 if(process.env.PREVIEW_WORKER==='production'){
  const adapter=(await fs.readFile(path.join(root,'scripts/seo-ssr/spanish-seo-adapter.js'),'utf8')).replace(/export async function /g,'async function ');
  script=require('./lib/catalog-worker-source.cjs').inlineCatalogData((await fs.readFile(path.join(root,'_worker.js'),'utf8')),root)
   .replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';",(await fs.readFile(path.join(root,'assets/brand-faqs-worker.mjs'),'utf8')).replace('export const','const'))
   .replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';",()=>adapter);
 }

 const mf=new Miniflare({modules:true,script,compatibilityDate:'2025-01-01',serviceBindings:{ASSETS:asset}});
 const server=http.createServer(async(req,res)=>{try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(403);res.end('Orders disabled in preview');return}
  const target=new URL(req.url,'https://www.perfumeregistry.com');
  if (/^\/(?:scripts|node_modules|\.git|\.github)(?:\/|$)/i.test(target.pathname)){res.writeHead(404);res.end('Not found');return}
  const response=await mf.dispatchFetch(target.toString(),{method:req.method,redirect:'manual',headers:{'user-agent':req.headers['user-agent']||'',accept:req.headers.accept||'*/*'}});
  res.statusCode=response.status;const redirect=response.headers.get('location');if(redirect){const url=new URL(redirect,target);if(url.hostname==='www.perfumeregistry.com')res.setHeader('Location',url.pathname+url.search+url.hash)}for(const [k,v] of response.headers)if(!['content-length','content-encoding','transfer-encoding','set-cookie','location','content-security-policy','x-robots-tag'].includes(k))res.setHeader(k,v);
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self'; img-src 'self' https: data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'self'");res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500);res.end('Preview error')}});
 server.listen(port,'0.0.0.0',()=>console.log(`Spanish SEO review preview on port ${port}: orders disabled; uses local Worker snapshot, not a verified production deployment.`));
 process.on('SIGTERM',async()=>{server.close();await mf.dispose();await fs.rm(temp,{recursive:true,force:true});process.exit(0)});
})().catch(e=>{console.error(e);process.exit(1)});
