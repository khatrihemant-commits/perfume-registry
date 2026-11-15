'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM}=require('jsdom');
const source=fs.readFileSync(path.resolve(__dirname,'../../admin.html'),'utf8');
function helpers(value='cinematic'){
 const start=source.indexOf('  function selectedVideoStyle()'),end=source.indexOf('  async function generateProductVideo()',start);
 const context={document:{getElementById:()=>value===null?null:{value}}};vm.createContext(context);vm.runInContext(source.slice(start,end),context);return context;
}
function canvas(){
 const calls=[],state=[];let depth=0;
 const ctx={globalAlpha:1,shadowBlur:0,save(){depth++;state.push({globalAlpha:this.globalAlpha,shadowBlur:this.shadowBlur});},restore(){depth--;Object.assign(this,state.pop());},createRadialGradient(){return {addColorStop(){}};},fillRect(){},beginPath(){},arc(){},fill(){},drawImage(...args){calls.push(['image',...args]);},fillText(...args){calls.push(['text',...args,this.globalAlpha]);}};
 return {ctx,calls,depth:()=>depth};
}
test('style selector defaults to classic and explains shared behavior without claiming AI generation',()=>{
 const dom=new JSDOM(source);try{const select=dom.window.document.getElementById('videoStyleSelect');assert.equal(select.value,'classic');assert.deepEqual([...select.options].map(o=>o.value),['classic','cinematic']);assert.equal(dom.window.document.querySelector('label[for="videoStyleSelect"]').textContent,'Video style');}finally{dom.window.close();}
 assert.equal(helpers('cinematic').selectedVideoStyle(),'cinematic');for(const value of ['classic','unknown',null])assert.equal(helpers(value).selectedVideoStyle(),'classic');
 assert.match(source,/does not generate AI footage/);
});
test('cinematic reveal preserves the actual photo, fits tall/wide products, and restores canvas state',()=>{
 const {drawCinematicReveal}=helpers();
 for(const [width,height]of [[300,900],[1200,400]])for(const progress of [0,.25,.7,1]){
  const {ctx,calls,depth}=canvas(),img={complete:true,naturalWidth:width,naturalHeight:height};
  drawCinematicReveal(ctx,img,{name:'Exact product name',brand:'Brand',price:999},progress,'2.5 oz');
  assert.equal(depth(),0);assert.equal(ctx.globalAlpha,1);assert.equal(ctx.shadowBlur,0);
  const image=calls.find(c=>c[0]==='image');assert.equal(image[1],img);assert.ok(image[4]<=330&&image[5]<=345);assert.ok(Math.abs(image[4]/image[5]-width/height)<1e-8);
  const labels=calls.filter(c=>c[0]==='text').map(c=>c[1]);assert.ok(labels.includes('Exact product name'));assert.ok(labels.includes('2.5 oz'));assert.ok(!labels.some(s=>/999|\$/.test(s)));
 }
});
test('cinematic animation progresses through reveal and text fades; missing photos do not throw',()=>{
 const {drawCinematicReveal}=helpers(),img={complete:true,naturalWidth:500,naturalHeight:500};
 const first=canvas(),last=canvas();drawCinematicReveal(first.ctx,img,{name:'Name'},0,'Size');drawCinematicReveal(last.ctx,img,{name:'Name'},1,'Size');
 assert.equal(first.calls.find(c=>c[0]==='text'&&c[1]==='EXPLORE THE COLLECTION').at(-1),0);
 assert.equal(last.calls.find(c=>c[0]==='text'&&c[1]==='EXPLORE THE COLLECTION').at(-1),1);
 assert.notDeepEqual(first.calls.find(c=>c[0]==='image'),last.calls.find(c=>c[0]==='image'));
 const missing=canvas();drawCinematicReveal(missing.ctx,{complete:false,naturalWidth:0},{},.5,'');assert.ok(!missing.calls.some(c=>c[0]==='image'));
});
test('both recording paths use the shared cinematic renderer and batch snapshots the selected style',()=>{
 assert.equal((source.match(/drawCinematicReveal\(ctx, img, product, progress, formatPortionSize\(product\)\)/g)||[]).length,2);
 assert.equal((source.match(/videoStyle === 'cinematic' \? progress < 1 : currentFrame < totalFrames/g)||[]).length,2);
 assert.match(source,/async function renderSingleVideoBlob\(product, videoStyle = selectedVideoStyle\(\)\)/);
 assert.match(source,/await renderSingleVideoBlob\(p, videoStyle\)/);
 const batch=source.slice(source.indexOf('async function batchRenderShorts'),source.indexOf('async function renderSingleVideoBlob'));
 assert.ok(batch.indexOf('const videoStyle = selectedVideoStyle()')<batch.indexOf('for (let i ='));
});
