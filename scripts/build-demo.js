import fs from 'node:fs';
import {Script} from 'node:vm';
const dir=new URL('../public/',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,dir),'utf8');
const assets={};
for(const f of fs.readdirSync(new URL('assets/',dir)).filter(f=>f.endsWith('.webp'))){
 assets[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(new URL('assets/'+f,dir)).toString('base64');
}
for(const f of ['lobby','bridge','rift','grove']){
 assets['music_'+f]='data:audio/mpeg;base64,'+fs.readFileSync(new URL('music/'+f+'.mp3',dir)).toString('base64');
}
// Wrap file-local scopes individually, so the standalone build also works on file://.
const modules=['catalog','recall','terrain','research','discoveries','engine','people','audio','performances','matter','skillfx','protection','art','messages','chat','game'],sources=modules.map(k=>read(k+'.js'));
const names=Object.fromEntries(modules.map(m=>[m,new Set()]));
const code=sources.map(src=>src.replace(/^import \{([^}]*)\} from '\.\/(catalog|recall|terrain|research|discoveries|engine|people|audio|performances|matter|skillfx|protection|art|messages|chat)\.js';/gm,(_,bindings,key)=>{
 for(const name of bindings.split(','))names[key].add(name.trim());
 return 'const {'+bindings+'} = '+key+'_MOD;';
}).replace(/^export /gm,''));
const js="(()=>{\n'use strict';\nglobalThis.ARENA_DATA="+JSON.stringify(assets)+";\n"+
 modules.map((key,i)=>'const '+key+'_MOD=(()=>{\n'+code[i]+'\nreturn {'+[...names[key]].join(',')+'};\n})();').join('\n')+'\n})();';
new Script(js);
const html=read('index.html')
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>\n'+read('style.css')+'\n</style>')
 .replace('<script type="module" src="./game.js"></script>',()=>'<script>\n'+js+'\n</script>');
if(!html.includes('globalThis.ARENA_DATA={')||!html.includes('<style>')||html.includes('type="module"'))throw Error('Incomplete build');
const dest=process.argv[2]||'ScienceArena_V20_Demo.html';
fs.writeFileSync(dest,html);
console.log(dest);
