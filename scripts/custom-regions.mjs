import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import ms from 'mapshaper';
import {geoArea,geoCentroid,geoDistance} from 'd3';
import {localizeData} from './localize.mjs';

const base=new URL('../data/region-layouts/',import.meta.url);
const read=async file=>JSON.parse(await fs.readFile(new URL(file,base),'utf8'));
const fc=features=>({type:'FeatureCollection',features});
export function orient(feature){
  const polygons=feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates;
  for(const coordinates of polygons)if(geoArea({type:'Polygon',coordinates})>2*Math.PI)coordinates.forEach(r=>r.reverse());
  return feature;
}
export async function command(input,commands){
  const result=await ms.applyCommands(`-i input.geojson ${commands} -o output.geojson format=geojson precision=0.000001`,{'input.geojson':JSON.stringify(input)});
  return JSON.parse(result['output.geojson']);
}

// Keep the existing country outline. Source masks determine the interior;
// reconcile discrepancies at the coast without moving the national edge.
export async function partition(country,masks){
  const outline=await command(country,'-dissolve countryCode');
  outline.features[0].properties={key:'__COUNTRY__'};
  const vertices=masks.features.flatMap(f=>{
    const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
    return polygons.flatMap(p=>p[0].map(point=>({key:f.properties.key,point})));
  });
  const nearest=point=>{
    let key=null,distance=Infinity;
    for(const vertex of vertices){const d=geoDistance(point,vertex.point);if(d<distance){distance=d;key=vertex.key;}}
    return key;
  };
  const tiles=await command(fc([...masks.features,...outline.features]),'-mosaic calc="keys=collect(key)" -filter "!!keys&&keys.indexOf(\'__COUNTRY__\')>=0" -explode');
  tiles.features=tiles.features.filter(f=>f.geometry);
  let assignedArea=0,overlapArea=0;
  for(const tile of tiles.features){
    orient(tile);
    const keys=tile.properties.keys.filter(key=>key!=='__COUNTRY__');
    if(!keys.length)assignedArea+=geoArea(tile)*6371.0088**2;
    if(keys.length>1)overlapArea+=geoArea(tile)*6371.0088**2;
    tile.properties={key:keys.length===1?keys[0]:nearest(geoCentroid(tile))};
  }
  const result=await command(tiles,'-dissolve key');
  // Overlay slivers may collapse when coordinates are rounded to six decimals.
  result.features=result.features.filter(f=>f.geometry);
  result.features.forEach(orient);
  const area=geoArea(orient(outline.features[0]))*6371.0088**2;
  const mergedArea=result.features.reduce((sum,f)=>sum+geoArea(f)*6371.0088**2,0);
  if(Math.abs(mergedArea-area)>.5)throw Error('Region partition changed national area');
  console.log(JSON.stringify({partition:masks.features[0].properties.countryCode,regions:result.features.length,edgeReconciliationKm2:Math.round(assignedArea),sourceOverlapKm2:Math.round(overlapArea),nationalAreaDifferenceKm2:mergedArea-area}));
  return result;
}

// A partial layout names the features it replaces: a group with a parent splits
// that feature by masks; a group without one merges its whole member features.
const memberOf=(layout,g,f)=>g.parent!==undefined?g.parent===f.properties[layout.parentField]:g.members.includes(f.properties[layout.memberField??'sourceId']);
const replaced=(layout,f)=>layout.groups.some(g=>memberOf(layout,g,f));

// A full layout is applied when the country has exactly its groups; a partial
// one when the features it replaces are gone and every group feature exists.
export function isApplied(layout,features){
  if(layout.partial)return !features.some(f=>replaced(layout,f))&&layout.groups.every(g=>features.some(f=>f.properties.id===`${layout.iso}-${g.key}`));
  return features.length===layout.groups.length&&features.every(f=>layout.groups.some(g=>g.key===f.properties.sourceId));
}

export async function applyCustomRegions(regions,sources,population){
  const [layouts,historical,statistics]=await Promise.all(['layouts.json','historical-masks.geojson','population.json'].map(read));
  for(const layout of layouts){
    const all=regions.features.filter(f=>f.properties.countryCode===layout.iso);
    // An added layout brings a country that the national sources do not cover.
    if(!all.length&&layout.added&&!sources.sources.some(s=>s.iso===layout.iso)){
      sources.sources.push({iso:layout.iso,country:layout.country});
      sources.sources.sort((a,b)=>a.iso.localeCompare(b.iso));
    }
    if(!all.length&&!layout.added)throw Error(`Missing country ${layout.iso}`);
    // Applying newly added layouts must not dissolve countries already grouped.
    if(isApplied(layout,all))continue;
    // A partial layout replaces only the features named as group parents;
    // the country's other features, identifiers and records stay unchanged.
    const old=layout.partial?all.filter(f=>replaced(layout,f)):all;
    if(layout.partial&&layout.parentField&&new Set(layout.groups.map(g=>g.parent)).size!==old.length)throw Error(`${layout.iso}: partial parents`);
    if(layout.partial&&!layout.parentField&&old.length!==layout.groups.reduce((n,g)=>n+g.members.length,0))throw Error(`${layout.iso}: partial members`);
    const source=sources.sources.find(s=>s.iso===layout.iso);
    let grouped;
    if(layout.nested){
      // Regions assembled from whole départements must stay inside the current
      // region that holds them, so each current region is partitioned on its own.
      // A current region with a single group keeps its geometry unchanged.
      const masks=historical.features.filter(f=>f.properties.countryCode===layout.iso);
      const parts=[];
      for(const parent of old){
        const code=parent.properties[layout.parentField];
        const groups=layout.groups.filter(g=>g.parent===code);
        if(!groups.length)throw Error(`${layout.iso}: no groups for ${code}`);
        if(groups.length===1){parts.push({type:'Feature',properties:{key:groups[0].key},geometry:parent.geometry});continue;}
        const own=masks.filter(f=>f.properties.parent===code);
        if(own.length!==groups.length||!groups.every(g=>own.some(f=>f.properties.key===g.key)))throw Error(`${layout.iso}: masks of ${code}`);
        parts.push(...(await partition(fc([parent]),fc(own))).features);
      }
      grouped=fc(parts);
    }else if(layout.added){
      grouped=fc(historical.features.filter(f=>f.properties.countryCode===layout.iso).map(f=>({type:'Feature',properties:{key:f.properties.key},geometry:f.geometry})));
    }else if(layout.historical||layout.masked){
      grouped=await partition(fc(old),fc(historical.features.filter(f=>f.properties.countryCode===layout.iso)));
    }else{
      const input=structuredClone(old);
      for(const f of input){
        const matches=layout.groups.filter(g=>g.members.includes(f.properties[layout.memberField??'sourceId']));
        if(matches.length!==1)throw Error(`${layout.iso}: unmapped administrative unit ${f.properties.name}`);
        f.properties.key=matches[0].key;
      }
      grouped=await command(fc(input),'-dissolve key');
    }
    if(grouped.features.length!==layout.groups.length)throw Error(`${layout.iso}: region count`);
    // Merged whole features keep the parent they all share, such as England.
    const parent=g=>{
      if(!layout.partial||layout.parentField)return {};
      const members=old.filter(f=>memberOf(layout,g,f)),first=members[0].properties;
      return first.parentCode&&members.every(f=>f.properties.parentCode===first.parentCode)?{parentCode:first.parentCode,parentName:first.parentName}:{};
    };
    const replacement=grouped.features.map(f=>{
      const g=layout.groups.find(g=>g.key===f.properties.key);
      const id=`${layout.iso}-${g.key}`;
      return {type:'Feature',id,properties:{id,name:g.name,country:source.country,countryCode:layout.iso,...parent(g),sourceLevel:layout.level,sourceYear:layout.year,sourceId:g.key,isoCode:null,...((g.description??layout.description)?{description:g.description??layout.description}:{}),...(layout.wholeCountry?{displayMode:'whole-country'}:{})},geometry:f.geometry};
    });
    regions.features=regions.features.filter(f=>!old.includes(f)).concat(replacement);
    if(layout.partial){
      source.units=all.length-old.length+replacement.length;
      if(layout.source.text&&!source.source.includes(layout.source.text))source.source+=`; ${layout.source.text}`;
      if(layout.source.additional)sources.additionalSources.push(layout.source.additional);
    }else{
      Object.assign(source,layout.source,{units:layout.groups.length,level:layout.level,year:layout.year});
      // A country divided into regions is no longer drawn as one whole-country region.
      if(!layout.wholeCountry){delete source.displayMode;delete source.originalLevel;}
      else source.displayMode='whole-country';
    }
    if(population){
      const replaced=new Set(old.map(f=>f.properties.id));
      for(const id of Object.keys(population.records))if(layout.partial?replaced.has(id):id.startsWith(layout.iso+'-'))delete population.records[id];
      for(const f of replacement){
        const record=statistics.records[f.properties.id];
        if(!record)throw Error(`${f.properties.id}: population missing`);
        population.records[f.properties.id]=record;
      }
    }
  }
  if(population){Object.assign(population.sources,statistics.sources);population.updated=statistics.updated??'2026-10-02';}
  sources.display.wholeCountries=[...new Set([...sources.display.wholeCountries,...layouts.filter(l=>l.wholeCountry).map(l=>l.iso)])]
    .filter(iso=>regions.features.filter(f=>f.properties.countryCode===iso).length===1);
  // A country may have several partial layouts; their regions and notes add up.
  sources.display.customRegions={};
  for(const l of layouts){
    const own={regions:l.groups.map(g=>g.name),note:l.source.note},previous=sources.display.customRegions[l.iso];
    sources.display.customRegions[l.iso]=previous?{regions:[...previous.regions,...own.regions],note:`${previous.note} ${own.note}`}:own;
  }
  regions.features.sort((a,b)=>a.properties.id.localeCompare(b.properties.id));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const files=['regions.geojson','sources.json','population.json'];
  const [regions,sources,population]=await Promise.all(files.map(async file=>JSON.parse(await fs.readFile(`public/data/${file}`,'utf8'))));
  const layouts=await read('layouts.json');
  const alreadyApplied=layouts.every(l=>isApplied(l,regions.features.filter(f=>f.properties.countryCode===l.iso)));
  if(alreadyApplied){await localizeData(files);console.log('Custom region layouts are already applied.');process.exit(0);}
  await applyCustomRegions(regions,sources,population);
  const world=JSON.parse(await fs.readFile('public/data/world.geojson','utf8'));
  const added=new Set(layouts.filter(l=>l.worldName).map(l=>l.worldName));
  if(world.features.some(f=>added.has(f.properties.name))){
    world.features=world.features.filter(f=>!added.has(f.properties.name));
    await fs.writeFile('public/data/world.geojson',JSON.stringify(world));
  }
  for(const [i,file]of files.entries())await fs.writeFile(`public/data/${file}`,JSON.stringify([regions,sources,population][i],null,file.endsWith('.json')?2:0));
  // The published files are English; data/i18n/en.json supplies the text.
  await localizeData(files);
  console.log(JSON.stringify({regions:regions.features.length,countries:sources.sources.length,populationRecords:Object.keys(population.records).length}));
}
