import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {buildAtlasBundle,atlasHtml} from './atlas-bundle.mjs';
import {prepareRendering} from './prepare-rendering.mjs';
import {checkPopulation} from './check-population.mjs';
import {prepareFlags} from './prepare-flags.mjs';

// Light web build: the same Atlas component, but data stays in separate files.
// Only coarse borders and small flag textures load first; detail chunks and
// larger textures follow the zoom. Sources and the offline file are unchanged.
const out=path.resolve(process.argv[2]||'site');
await checkPopulation();
await prepareRendering();
await prepareFlags();

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const version=bytes=>digest(bytes).slice(0,10);
async function writeAsset(relative,content){
  const file=path.join(out,relative);
  await fs.mkdir(path.dirname(file),{recursive:true});
  await fs.writeFile(file,content);
  return `${relative}?v=${version(content)}`;
}
const round=(value,digits)=>Math.round(value*10**digits)/10**digits;
const roundBounds=bounds=>bounds&&bounds.map(point=>point.map(v=>round(v,2)));

// Rewrite absolute M/L/Z paths as relative commands on a grid finer than a
// device pixel at the zoom range each level is drawn for.
const LEVEL_DIGITS=[1,2,2,3];
function encodePath(d,digits){
  const scale=10**digits,out=[];
  const text=v=>{if(v===0)return '0';let s=(Math.abs(v)/scale).toFixed(digits);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');if(s.startsWith('0.'))s=s.slice(1);return (v<0?'-':'')+s;};
  const pair=(dx,dy)=>{const a=text(dx),b=text(dy);return a+(b.startsWith('-')?'':',')+b;};
  let x=0,y=0,sx=0,sy=0,open=false;
  for(const [,command,args]of d.matchAll(/([MLZ])([^MLZ]*)/g)){
    if(command==='Z'){out.push('z');x=sx;y=sy;open=false;continue;}
    const numbers=args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi)?.map(Number)??[];
    for(let i=0;i+1<numbers.length;i+=2){
      const nx=Math.round(numbers[i]*scale),ny=Math.round(numbers[i+1]*scale);
      if(command==='M'&&i===0){out.push('m'+pair(nx-x,ny-y));sx=nx;sy=ny;open=true;}
      else{
        if(nx===x&&ny===y)continue;
        const p=pair(nx-x,ny-y);
        // After m or l further pairs are implicit relative line-tos.
        out.push(open?(p.startsWith('-')?p:','+p):'l'+p);open=true;
      }
      x=nx;y=ny;
    }
  }
  return out.join('');
}

const render=JSON.parse(await fs.readFile('public/data/map-render.json','utf8'));
await fs.rm(path.join(out,'data'),{recursive:true,force:true});
const shapes=[
  ...render.regions.map((shape,index)=>({kind:'regions',index,shape})),
  ...render.world.map((shape,index)=>({kind:'world',index,shape})).filter(({shape})=>shape.bounds),
];
const centers=shapes.map(({shape:{bounds:[[x0,y0],[x1,y1]]}})=>[(x0+x1)/2,(y0+y1)/2]);
const extent=[[Math.min(...centers.map(c=>c[0])),Math.min(...centers.map(c=>c[1]))],[Math.max(...centers.map(c=>c[0])),Math.max(...centers.map(c=>c[1]))]];
const GRID={1:3,2:6,3:12},OWN_CHUNK=150_000;
const chunks=[];
for(const level of [1,2,3]){
  const groups=new Map();
  shapes.forEach((item,i)=>{
    const d=encodePath(item.shape.paths[level],LEVEL_DIGITS[level]);
    const [cx,cy]=centers[i],n=GRID[level];
    const col=Math.min(n-1,Math.floor((cx-extent[0][0])/(extent[1][0]-extent[0][0])*n));
    const row=Math.min(n-1,Math.floor((cy-extent[0][1])/(extent[1][1]-extent[0][1])*n));
    // Very large outlines get their own file so neighbours stay light.
    const id=d.length>OWN_CHUNK?`${item.kind[0]}${item.index}`:`${col}-${row}`;
    const group=groups.get(id)??{regions:{},world:{},bounds:null};
    group[item.kind][item.index]=d;
    const [[x0,y0],[x1,y1]]=item.shape.bounds;
    group.bounds=group.bounds?[[Math.min(group.bounds[0][0],x0),Math.min(group.bounds[0][1],y0)],[Math.max(group.bounds[1][0],x1),Math.max(group.bounds[1][1],y1)]]:[[x0,y0],[x1,y1]];
    groups.set(id,group);
  });
  for(const [id,{regions,world,bounds}]of groups){
    const body={};if(Object.keys(regions).length)body.regions=regions;if(Object.keys(world).length)body.world=world;
    chunks.push({level,url:await writeAsset(`data/geo/${level}-${id}.json`,JSON.stringify(body)),bounds:roundBounds(bounds)});
  }
}
const base={
  config:render.config,
  graticule:encodePath(render.graticule,1),
  regions:render.regions.map(({properties,bounds,point,area,paths})=>({properties,bounds:roundBounds(bounds),point:point.map(v=>round(v,2)),area:round(area,1),paths:[encodePath(paths[0],LEVEL_DIGITS[0])]})),
  world:render.world.map(({bounds,paths})=>({bounds:roundBounds(bounds),paths:bounds?[encodePath(paths[0],LEVEL_DIGITS[0])]:[]})),
  chunks,
};
const mapUrl=await writeAsset('data/map.json',JSON.stringify(base));

// Flag textures: WebP widths for the map and cards; originals stay in public/flags.
const catalog=JSON.parse(await fs.readFile('data/flags/catalog.json','utf8'));
const prepared=JSON.parse(await fs.readFile('public/data/flags.json','utf8'));
const manifestFile=path.join(out,'flags/manifest.json');
let manifest={};try{manifest=JSON.parse(await fs.readFile(manifestFile,'utf8'));}catch{}
const nextManifest={},records={};
let rendered=0;
for(const [key,entry]of Object.entries(catalog.records)){
  const source=await fs.readFile('public/'+entry.file);
  const isSvg=entry.file.endsWith('.svg');
  const meta=await sharp(source).metadata();
  // Vectors have no native size: larger tiers keep them sharp when zoomed in.
  // Raster originals are never enlarged beyond their 1280 px copies.
  const top=isSvg?3072:Math.min(meta.width,1280);
  const widths=[128,256,512,1024,2048].filter(w=>w<top).concat(top);
  const sha=digest(source);
  const files=widths.map(w=>`flags/${w}/${key}.webp`);
  const cached=manifest[key]?.sha===sha&&(await Promise.all(files.map(f=>fs.access(path.join(out,f)).then(()=>true,()=>false)))).every(Boolean);
  const tiers=[];
  for(const [i,w]of widths.entries()){
    const file=path.join(out,files[i]);
    let bytes;
    if(cached)bytes=await fs.readFile(file);
    else{
      // Rasterise vectors at the target width instead of upscaling.
      const input=isSvg?sharp(source,{density:Math.min(2400,Math.max(72,Math.ceil(72*w/meta.width))),limitInputPixels:false}):sharp(source);
      bytes=await input.resize({width:w,withoutEnlargement:!isSvg}).webp({quality:88,alphaQuality:90,effort:5}).toBuffer();
      await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);rendered++;
    }
    tiers.push([w,`${files[i]}?v=${version(bytes)}`]);
  }
  nextManifest[key]={sha,widths};
  const {image,mapImage,...metadata}=prepared.records[key];
  records[key]={...metadata,image:'../public/'+entry.file,aspect:round(meta.width/meta.height,4),tiers};
}
// Drop textures of flags that no longer exist or changed width set.
for(const [key,{widths}]of Object.entries(manifest))for(const w of widths)if(!nextManifest[key]?.widths.includes(w))await fs.rm(path.join(out,`flags/${w}/${key}.webp`),{force:true});
await fs.writeFile(manifestFile,JSON.stringify(nextManifest));
const flagsUrl=await writeAsset('data/flags.json',JSON.stringify({updated:prepared.updated,description:prepared.description,records,colors:prepared.colors}));
const sourcesUrl=await writeAsset('data/sources.json',JSON.stringify(JSON.parse(await fs.readFile('public/data/sources.json','utf8'))));
const populationUrl=await writeAsset('data/population.json',JSON.stringify(JSON.parse(await fs.readFile('public/data/population.json','utf8'))));
const gdpUrl=await writeAsset('data/gdp.json',JSON.stringify(JSON.parse(await fs.readFile('public/data/gdp.json','utf8'))));

const assets={'/data/map-render.json':mapUrl,'/data/sources.json':sourcesUrl,'/data/population.json':populationUrl,'/data/gdp.json':gdpUrl,'/data/flags.json':flagsUrl};
const {css,javascript}=await buildAtlasBundle(`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import Atlas from '../app/atlas';
    const assets=${JSON.stringify(assets)};
    const originalFetch=globalThis.fetch.bind(globalThis);
    globalThis.fetch=(input,options)=>{
      const url=typeof input==='string'?input:input.url;
      return originalFetch(Object.prototype.hasOwnProperty.call(assets,url)?assets[url]:input,options);
    };
    createRoot(document.getElementById('root')).render(<Atlas/>);
  `);
const head=Object.values(assets).map(url=>`<link rel="preload" href="${url}" as="fetch" crossorigin>`).join('');
const html=await atlasHtml({css,javascript,head});
await fs.writeFile(path.join(out,'index.html'),html);

const sizes={};
for(const [name,url]of Object.entries({map:mapUrl,flags:flagsUrl,sources:sourcesUrl,population:populationUrl,gdp:gdpUrl}))sizes[name]=(await fs.stat(path.join(out,url.split('?')[0]))).size;
console.log(JSON.stringify({site:out,html:Buffer.byteLength(html),...sizes,chunks:chunks.length,flags:Object.keys(records).length,texturesRendered:rendered}));
