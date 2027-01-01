'use strict';
// Single pause switch for new guide publication. Missing state fails closed.
const fs=require('node:fs'),path=require('node:path');
const defaultFile=path.join(__dirname,'../data/guide-publishing-state.json');
function stateFile(){return process.env.GUIDE_PUBLISHING_STATE_FILE||defaultFile;}
function load(){
 const file=stateFile();
 if(!fs.existsSync(file)){
  return {paused:true,reason:'Guide publishing state file is missing; publishing is blocked until the owner restores it.',pausedAt:'',file};
 }
 let raw;
 try{raw=JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){throw new Error('Cannot parse guide publishing state '+file+': '+e.message);}
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Guide publishing state must be an object: '+file);
 return {paused:raw.paused===true,reason:String(raw.reason||''),pausedAt:String(raw.pausedAt||''),file};
}
function pauseMessage(state){
 return 'GUIDE PUBLISHING PAUSED: '+(state.reason||'No reason recorded.')+' State file: '+state.file;
}
module.exports={load,pauseMessage,defaultFile,stateFile};
