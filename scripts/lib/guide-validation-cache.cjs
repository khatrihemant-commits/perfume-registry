'use strict';
// Process local only. Every call rehashes every manuscript, so an edited or
// missing file never inherits a successful validation from an earlier call.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cache=new Map();
function memo(root,rows,directory,validate){const h=crypto.createHash('sha256').update(JSON.stringify(rows));for(const row of rows)for(const lang of ['en','es'])h.update(fs.readFileSync(path.join(root,directory,row.files[lang])));const key=path.resolve(root)+'\0'+directory+'\0'+h.digest('hex');if(cache.has(key))return cache.get(key);const value=validate();cache.set(key,value);return value;}
module.exports={memo};
