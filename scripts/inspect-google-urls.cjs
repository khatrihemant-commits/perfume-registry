'use strict';
// Read-only INDEXED URL Inspection API. This API cannot run "Test live URL"
// or return Google's current rendered screenshot/HTML; manual UI checks remain.
const crypto=require('node:crypto'),fs=require('node:fs');
const urls=['https://www.perfumeregistry.com/shipping-and-returns','https://www.perfumeregistry.com/es/envios-y-devoluciones','https://www.perfumeregistry.com/products/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz','https://www.perfumeregistry.com/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz'];
async function inspect(){
 if(!process.env.GOOGLE_SERVICE_ACCOUNT_JSON)return {status:'SKIPPED',reason:'Existing service-account secret not available; manual Search Console inspection required.'};
 const account=JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON),now=Math.floor(Date.now()/1000);
 const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
 const payload=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iss:account.client_email,scope:'https://www.googleapis.com/auth/webmasters.readonly',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600});
 const signature=crypto.sign('RSA-SHA256',Buffer.from(payload),account.private_key).toString('base64url');
 const tokenResponse=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:payload+'.'+signature}),signal:AbortSignal.timeout(20000)});
 if(!tokenResponse.ok)throw Error('Google authorization failed: HTTP '+tokenResponse.status);
 const {access_token}=await tokenResponse.json();if(!access_token)throw Error('Google authorization returned no token');
 const results=[];
 for(const inspectionUrl of urls){
  const response=await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{method:'POST',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify({inspectionUrl,siteUrl:process.env.GOOGLE_SEARCH_CONSOLE_PROPERTY||'sc-domain:perfumeregistry.com',languageCode:'en-US'}),signal:AbortSignal.timeout(20000)});
  results.push({inspectionUrl,httpStatus:response.status,...(response.ok?{result:await response.json()}:{error:'Inspection request failed; check existing service-account property access.'})});
 }
 return {status:results.every(r=>r.httpStatus===200)?'COMPLETE':'ERROR',scope:'Indexed snapshot only; lastCrawlTime may predate deployment. Not a live rendering test or indexing guarantee.',results};
}
if(require.main===module)inspect().catch(error=>({status:'ERROR',error:error.message})).then(report=>{const data=JSON.stringify(report,null,2)+'\n';if(process.argv[2])fs.writeFileSync(process.argv[2],data);else process.stdout.write(data);if(report.status==='ERROR')process.exitCode=1;});
module.exports={inspect};
