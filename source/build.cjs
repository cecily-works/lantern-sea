'use strict';
// Rebuild the portable edition using only Node's standard library.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
function bundle(){
  const page=read('page.in');
  const pattern=/<script src="(.+?\.js)"><\/script>\s*/g;
  const parts=Array.from(page.matchAll(pattern),([_,file])=>{
    const code=read(file);
    if(/<\/script/i.test(code))throw Error('Unexpected closing tag in '+file);
    return '// ---- '+file+' ----\n'+code;
  });
  const inline='<script>\n(function lanternSea(){\n\'use strict\';\n'+parts.join('\n')+'\n})();\n</script>\n';
  return page.slice(0,page.indexOf('<script src='))+inline+page.slice(page.indexOf('</body>'));
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'..','index.html'),bundle());
module.exports=bundle;
