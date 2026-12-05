import fs from 'node:fs/promises';
import path from 'node:path';
import {buildAtlasBundle,atlasHtml} from './atlas-bundle.mjs';
import {prepareRendering} from './prepare-rendering.mjs';
import {checkPopulation} from './check-population.mjs';
import {checkGdp} from './check-gdp.mjs';
import {prepareFlags} from './prepare-flags.mjs';

// Use the same React/D3 component and production styles in a self-contained file.
await checkPopulation();
await checkGdp();
await prepareRendering();
await prepareFlags();
const {css,javascript}=await buildAtlasBundle(`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import Atlas from '../app/atlas';
    import render from '../public/data/map-render.json';
    import sources from '../public/data/sources.json';
    import population from '../public/data/population.json';
    import gdp from '../public/data/gdp.json';
    import flags from '../public/data/flags.json';
    const assets={'/data/map-render.json':render,'/data/sources.json':sources,'/data/population.json':population,'/data/gdp.json':gdp,'/data/flags.json':flags};
    const originalFetch=globalThis.fetch.bind(globalThis);
    globalThis.fetch=async(input,options)=>{
      const url=typeof input==='string'?input:input.url;
      if(Object.prototype.hasOwnProperty.call(assets,url)){
        if(options?.signal?.aborted)throw new DOMException('Aborted','AbortError');
        return new Response(JSON.stringify(assets[url]),{headers:{'Content-Type':'application/json'}});
      }
      return originalFetch(input,options);
    };
    createRoot(document.getElementById('root')).render(<Atlas/>);
  `);
const html=await atlasHtml({css,javascript});
const destination=path.resolve(process.argv[2]||'atlas-europe.html');
await fs.writeFile(destination,html);
console.log(`Standalone atlas saved: ${destination} (${Buffer.byteLength(html)} bytes)`);
