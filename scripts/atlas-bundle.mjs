import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {build} from 'vite';
import react from '@vitejs/plugin-react';

// Build production CSS with the app, then bundle the Atlas component from a
// generated entry into one IIFE. Shared by the offline file and the light site.
export async function buildAtlasBundle(entrySource){
  const result=spawnSync(process.execPath,['scripts/run-framework.mjs','build'],{stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
  const cssDirectory=path.resolve('dist/client/_next/static/css');
  const cssFiles=(await fs.readdir(cssDirectory)).filter(name=>name.endsWith('.css'));
  const css=(await Promise.all(cssFiles.map(name=>fs.readFile(path.join(cssDirectory,name),'utf8')))).join('\n');
  const entry=path.resolve('.sites-runtime/offline-entry.tsx');
  await fs.mkdir(path.dirname(entry),{recursive:true});
  await fs.writeFile(entry,entrySource);
  const bundle=await build({
    configFile:false,publicDir:false,logLevel:'warn',
    plugins:[react(),{name:'atlas-geojson',transform(code,id){if(id.endsWith('.geojson'))return `export default ${code};`;}}],
    resolve:{alias:{'@':process.cwd()}},define:{'process.env.NODE_ENV':'"production"'},
    build:{write:false,minify:true,target:'es2020',lib:{entry,name:'EuropeAtlas',formats:['iife']}},
  });
  await fs.rm(entry);
  const outputs=Array.isArray(bundle)?bundle.flatMap(item=>item.output):bundle.output;
  const javascript=outputs.find(item=>item.type==='chunk');
  if(!javascript)throw Error('Atlas JavaScript bundle missing');
  return {css,javascript:javascript.code};
}

export async function atlasHtml({css,javascript,head=''}){
  const icon=await fs.readFile('public/favicon.svg','utf8');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atlas of European Regions</title><link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">${head}<style>${css.replaceAll('</style','<\\/style')}</style></head><body><div id="root"></div><script>${javascript.replaceAll('</script','<\\/script')}</script></body></html>`;
}
