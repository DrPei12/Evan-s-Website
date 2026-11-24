import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';

// Pack the retained decimal measurements losslessly, by column and byte plane.
// Nearby catalogue rows have similar right ascensions; their deltas compress well.
const rows=JSON.parse(await readFile('neighbors.json','utf8'));
const scales=[10000,10000,100,100,100],planes=Buffer.alloc(rows.length*20);
for(const [column,scale] of scales.entries()){
 let previous=0;
 for(const [i,row] of rows.entries()){
  const value=Math.round(row[column]*scale);
  if(value/scale!==row[column])throw Error('Catalogue precision changed in column '+column);
  const delta=value-previous;
  for(let b=0;b<4;b++)planes[(column*4+b)*rows.length+i]=(delta>>>(8*b))&255;
  previous=value;
 }
}
const packedNeighbors=gzipSync(planes,{level:9}).toString('base64');
const bundle=await build({entryPoints:['main.js'],define:{NEIGHBOR_DATA:JSON.stringify(packedNeighbors)},bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'inline',loader:{'.glsl':'text','.png':'dataurl'}});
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
for(const file of await readdir('close-maps')) assets[file.split('.')[0]]=await split('close-maps',file);
for(const file of await readdir('atlas')) assets[file.split('.')[0]]=await split('atlas',file);
const previews={};for(const file of await readdir('previews'))previews[file.split('.')[0]]='data:image/webp;base64,'+(await readFile('previews/'+file)).toString('base64');
const page=await readFile('shell.html','utf8'),license=await readFile('node_modules/three/LICENSE','utf8');
const fflateLicense=await readFile('provenance/FFLATE-LICENSE.txt','utf8');
const css=await readFile('atlas.css','utf8');
const credits=await readFile('observation-sources.json','utf8');
const plates=await readFile('plates.json','utf8');
const cover='data:image/jpeg;base64,'+(await readFile('cover.jpg')).toString('base64');
const final=page.replace('/*ATLAS_STYLE*/',()=>css)
 .replace('CREDIT_MAP_JSON',()=>credits).replace('PLATE_CREDIT_JSON',()=>plates)
 .replace('ASSETS_JSON',()=>JSON.stringify(assets)).replace('PREVIEWS_JSON',()=>JSON.stringify(previews))
 .replace('/*COVER*/',()=>`background-image:url("${cover}");`)
 .replace('THREE_LICENSE',()=>license).replace('FFLATE_LICENSE',()=>fflateLicense).replace('/*SCRIPT*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
await writeFile('dist/index.html',final);
await writeFile('dist/THREE-LICENSE.txt',license);
// Do not ship project branding, Credits UI, existing observations, or source notices as player UI.
