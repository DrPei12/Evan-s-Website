import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
const bundle=await build({entryPoints:['main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'inline',loader:{'.glsl':'text','.png':'dataurl'}});
await rm('dist',{recursive:true,force:true});
await mkdir('dist/assets',{recursive:true});
async function split(dir,file){
 const bytes=await readFile(dir+'/'+file);
 const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
 const name=file.replace(/(?=\.[^.]+$)/,'.'+hash);
 const path='assets/'+name;await writeFile('dist/'+path,bytes);return './'+path;
}
const assets={};
for(const file of await readdir('maps')) assets[file.split('.')[0]]=await split('maps',file);
for(const file of await readdir('atlas')) assets[file.split('.')[0]]=await split('atlas',file);
const previews={};for(const file of await readdir('previews'))previews[file.split('.')[0]]='data:image/webp;base64,'+(await readFile('previews/'+file)).toString('base64');
const page=await readFile('shell.html','utf8'),license=await readFile('node_modules/three/LICENSE','utf8');
const css=await readFile('atlas.css','utf8');
const credits=await readFile('observation-sources.json','utf8');
const plates=await readFile('plates.json','utf8');
const cover='data:image/jpeg;base64,'+(await readFile('cover.jpg')).toString('base64');
const final=page.replace('/*ATLAS_STYLE*/',()=>css)
 .replace('CREDIT_MAP_JSON',()=>credits).replace('PLATE_CREDIT_JSON',()=>plates)
 .replace('ASSETS_JSON',()=>JSON.stringify(assets)).replace('PREVIEWS_JSON',()=>JSON.stringify(previews))
 .replace('/*COVER*/',()=>`background-image:url("${cover}");`)
 .replace('THREE_LICENSE',()=>license).replace('/*SCRIPT*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
await writeFile('dist/index.html',final);
await writeFile('dist/THREE-LICENSE.txt',license);
// Do not ship project branding, Credits UI, existing observations, or source notices as player UI.
