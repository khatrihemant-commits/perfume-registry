'use strict';
// Catalog-dependent editorial projections are build inputs, not authored source.
const fs=require('node:fs'),path=require('node:path');
function configPath(root=path.resolve(__dirname,'../..')){
 const generated=path.join(root,'.generated/catalog-config.js');
 return fs.existsSync(generated)?generated:path.join(root,'assets/config.js');
}
function initialize(root=path.resolve(__dirname,'../..')){
 const source=path.join(root,'assets/config.js'),target=path.join(root,'.generated/catalog-config.js');
 const pinned=require(path.join(root,'scripts/cycle58-protected.json'))['assets/config.js'];
 if(require('node:crypto').createHash('sha256').update(fs.readFileSync(source)).digest('hex')!==pinned)throw Error('Protected config baseline drifted before build');
 for(const file of [path.dirname(target),target])if(fs.existsSync(file)&&fs.lstatSync(file).isSymbolicLink())throw Error('Generated config must not be a symlink');
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,fs.readFileSync(source));return target;
}
module.exports={configPath,initialize};
if(require.main===module)console.log(initialize());
