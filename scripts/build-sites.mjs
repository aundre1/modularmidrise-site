import { mkdir, readdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.webp':'image/webp','.avif':'image/avif','.jpg':'image/jpeg','.xml':'application/xml'};
async function files(dir){
  const result=[];
  for (const entry of await readdir(dir,{withFileTypes:true})){
    const name=path.join(dir,entry.name);
    if(entry.isDirectory()) result.push(...await files(name));
    else result.push(name);
  }
  return result;
}
const assets={};
for(const file of await files('dist')){
  const type=mime[path.extname(file)];
  if(!type||file.startsWith('dist/server/')) continue;
  assets['/'+path.relative('dist',file)]=[type,(await readFile(file)).toString('base64')];
}
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/assets.mjs','export const assets='+JSON.stringify(assets)+';');
await writeFile('dist/server/index.js',await readFile('server/sites-preview.mjs'));
await writeFile('dist/server/contact.mjs',await readFile('server/contact.mjs'));
