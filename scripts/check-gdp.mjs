import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {assertEnglish} from './localize.mjs';

// GDP 2025 in nominal US dollars: every selectable region, consistent with population and national totals.
export async function checkGdp(){
  const [geo,population,data]=await Promise.all(['regions.geojson','population.json','gdp.json'].map(async file=>JSON.parse(await fs.readFile(new URL('../public/data/'+file,import.meta.url),'utf8'))));
  assertEnglish(data,'gdp.json');
  const ids=geo.features.map(f=>f.properties.id);
  assert.deepEqual(Object.keys(data.records).sort(),ids.slice().sort(),'GDP must cover exactly the selectable regions');
  assert.equal(data.year,2025);assert.equal(data.currency,'USD');
  const methods={};
  for(const [id,g]of Object.entries(data.records)){
    assert.equal(g.year,2025,`${id}: year`);
    methods[g.method]=(methods[g.method]??0)+1;
    if(g.value===null){
      assert.equal(g.method,'none');assert.ok(g.note?.length>40,`${id}: explain missing GDP`);
      continue;
    }
    assert.ok(['national','share','estimate'].includes(g.method),`${id}: method`);
    assert.ok(Number.isSafeInteger(g.value)&&g.value>=1e7&&g.value%1e5===0,`${id}: value`);
    const pop=population.records[id].value;
    assert.ok(Math.abs(g.perCapita*pop-g.value)<=1e5+pop,`${id}: per capita must be GDP / population`);
    assert.equal(g.populationYear,population.records[id].year,`${id}: population year`);
    assert.ok(g.sources.length&&g.sources.every(s=>data.sources[s]),`${id}: sources`);
    assert.ok(g.note?.length>30,`${id}: method note`);
    if(g.method==='share'){assert.ok(g.share>0&&g.share<=1,`${id}: share`);assert.ok(g.shareYear>=2019&&g.shareYear<=2024,`${id}: share year`);}
    if(g.method!=='national')assert.ok(g.method==='share'||g.coverage==='approximate',`${id}: estimates are marked`);
    if(g.parts){
      assert.equal(g.parts.reduce((n,x)=>n+x.value,0),g.value,`${id}: parts add up`);
      assert.deepEqual(g.parts.map(x=>x.name),population.records[id].parts.map(x=>x.name),`${id}: GDP parts match population parts`);
    }
  }
  for(const s of Object.values(data.sources))assert.equal(new URL(s.url).protocol,'https:');
  const total=country=>geo.features.filter(f=>f.properties.countryCode===country).reduce((n,f)=>n+(data.records[f.properties.id].value??0),0);
  // Regions add up to the IMF national figure; the remainder is extra-regio activity
  // (France: overseas departments; Norway: the continental shelf).
  const ratio=country=>total(country)/data.national[country];
  for(const country of ['DEU','GBR','ITA','POL','ESP','SWE','BLR','BIH','CZE','ROU','PRT','IRL','XKX','LIE','CHE','EST','LVA','LTU','ALB'])assert.ok(Math.abs(ratio(country)-1)<.003,`${country}: regions add up to national GDP (${ratio(country)})`);
  assert.ok(ratio('FRA')>.97&&ratio('FRA')<.99,'France without overseas departments');
  assert.ok(ratio('NOR')>.7&&ratio('NOR')<.8,'Norway without the continental shelf');
  // Crimea's share of Rosstat's total moves from Russia to the Crimea region.
  const crimea=data.records['UKR-CRIMEA'];
  assert.ok(Math.abs(total('RUS')+crimea.value-data.national.RUS)<=1e6,'Russia + Crimea = IMF Russia');
  // IMF Ukraine covers the government-controlled territory; Crimea and the occupied parts of the front-line regions are added on top.
  const occupied=Object.values(data.records).flatMap(g=>g.parts??[]).filter(x=>x.control==='occupied').reduce((n,x)=>n+x.value,0);
  assert.ok(occupied>1e10,'occupied parts');
  assert.ok(Math.abs(total('UKR')-crimea.value-occupied-data.national.UKR)<=2e6,'Ukraine without Crimea and occupied parts = IMF Ukraine');
  const iso=code=>data.records[geo.features.find(f=>f.properties.isoCode===code).properties.id];
  assert.ok(iso('RU-MOW').value>iso('RU-SPE').value&&iso('RU-SPE').value>iso('RU-MOS').value,'Moscow > Saint Petersburg > Moscow Oblast');
  assert.ok(data.records['GBR-ENG-GREATER-LONDON'].value>data.records['GBR-ENG-BIRMINGHAM'].value);
  assert.equal(data.records['VAT-52476719B53484862947726'].value,null);
  // The IMF covers no Isle of Man figure: an estimate from the island's national income.
  assert.equal(data.records['IMN-WHOLE'].method,'estimate');assert.ok(data.records['IMN-WHOLE'].value>5e9&&data.records['IMN-WHOLE'].value<1.2e10);
  assert.ok(data.records['LTU-DAINAVA-SUDOVIA'].value>data.records['LTU-SAMOGITIA'].value);
  return {regions:ids.length,methods,approximate:Object.values(data.records).filter(g=>g.coverage).length,sources:Object.keys(data.sources).length};
}
if(process.argv[1]&&new URL(import.meta.url).pathname.endsWith(process.argv[1].replaceAll('\\','/').split('/').pop()))console.log(JSON.stringify(await checkGdp(),null,2));
