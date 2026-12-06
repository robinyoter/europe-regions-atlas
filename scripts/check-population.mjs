import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {assertEnglish} from './localize.mjs';
export async function checkPopulation(){
  const [geo,data]=await Promise.all(['regions.geojson','population.json'].map(async file=>JSON.parse(await fs.readFile(new URL('../public/data/'+file,import.meta.url),'utf8'))));
  assertEnglish(data,'population.json');
  const ids=geo.features.map(f=>f.properties.id);
  assert.equal(ids.length,416);
  assert.deepEqual(Object.keys(data.records).sort(),ids.slice().sort(),'Population must cover exactly the selectable regions');
  const years={};
  for(const [id,p]of Object.entries(data.records)){
    assert.ok(Number.isSafeInteger(p.value)&&p.value>0,`${id}: invalid population`);
    assert.ok(Number.isInteger(p.year)&&p.year>=2011&&p.year<=2026,`${id}: invalid reference year`);
    assert.ok(data.sources[p.source],`${id}: missing source`);
    if(p.referenceDate){assert.match(p.referenceDate,/^\d{4}-\d{2}-\d{2}$/);assert.equal(Number(p.referenceDate.slice(0,4)),p.year);assert.ok(Number.isFinite(Date.parse(p.referenceDate)));}
    if(p.coverage){assert.ok(['partial','approximate'].includes(p.coverage));assert.ok(p.note?.length>30,`${id}: explain incomplete coverage`);}
    if(p.rounding)assert.equal(p.value%p.rounding,0,`${id}: rounding`);
    if(p.parts){
      assert.equal(p.parts.reduce((n,x)=>n+x.value,0),p.value,`${id}: parts add up`);
      for(const x of p.parts){assert.ok(data.sources[x.source],`${id}: part source`);assert.ok(['ukraine','occupied'].includes(x.control));assert.ok(x.name&&x.asOf&&x.basis,`${id}: part description`);}
    }
    years[p.year]=(years[p.year]??0)+1;
  }
  for(const s of Object.values(data.sources))assert.equal(new URL(s.url).protocol,'https:');
  const total=country=>geo.features.filter(f=>f.properties.countryCode===country).reduce((n,f)=>n+data.records[f.properties.id].value,0);
  // Independent published totals detect missing/duplicated municipalities and
  // double counting of Russia's nested autonomous okrugs.
  for(const [country,expected]of Object.entries({RUS:143659377,BLR:9109280,MLT:574250,LIE:41228,AND:89058,SMR:34059,ALB:2363314,IRL:5149139,ISL:389444,PRT:11424031,HRV:3874350,HUN:9539502,SRB:6567783,BGR:6437360,CZE:10909500,ROU:19053815,DEU:83577140,SWE:10587710,DNK:5992734,FIN:5635971,NOR:5594340,EST:1369995,LVA:1860565,LTU:2890664}))assert.equal(total(country),expected,`${country}: published population total`);
  // Romania uses the 2021 census; Czech historical totals use 2025 municipalities.
  for(const f of geo.features.filter(f=>['ROU','CZE'].includes(f.properties.countryCode))){const p=data.records[f.properties.id];assert.equal(p.year,f.properties.countryCode==='ROU'?2021:2025);assert.equal(p.coverage,'approximate');}
  const iso=code=>data.records[geo.features.find(f=>f.properties.isoCode===code).properties.id];
  assert.equal(iso('RU-ARK').value,947528);assert.equal(iso('RU-TYU').value,1626809);
  assert.equal(data.records['GBR-ENG-CITY-OF-LONDON'].year,2025);
  assert.equal(data.records['GBR-ENG-CUMBRIA'].value,513650);
  // Merged English regions: sums of ONS mid-2025 local authority estimates.
  for(const [id,value]of [['GBR-ENG-SUSSEX',1767265],['GBR-ENG-YORKSHIRE',5694541],['GBR-ENG-WEST-COUNTRY',2549238],['GBR-ENG-WEST-MIDLANDS',4325411],['GBR-ENG-BIRMINGHAM',3027190],['GBR-ENG-EAST-ANGLIA',2677017],['GBR-ENG-NORTHUMBRIA',2408849],['GBR-ENG-LANCASHIRE',3094867],['GBR-ENG-EAST-MIDLANDS',5417163],['GBR-ENG-WESTERN-HOME-COUNTIES',5909709]]){const p=data.records[id];assert.equal(p.value,value,id);assert.equal(p.year,2025,id);}
  // Italy: provinces on 1 January 2025; Rhineland (Koblenz, Trier) and Pfalz are NUTS 2 sums, the Lower Saxony regions NUTS 3 sums; Latgale is the NUTS 3 region LV005; the Isle of Man is its own estimate.
  for(const [id,value]of [['ITA-SOUTH-TYROL',539679],['ITA-TRENTINO',546573],['ITA-EMILIA',3341050],['ITA-ROMAGNA',1120948],['LVA-LATGALE',239362],['IMN-WHOLE',84975],['DEU-RHINELAND',2055791],['DEU-PFALZ',2073778],['DEU-OSTFRIESLAND',463090],['DEU-WESTNIEDERSACHSEN',2106395],['DEU-NORDOSTNIEDERSACHSEN',1549443],['DEU-WESERBERGLAND-MITTELWESER',715295],['DEU-OSTFALEN',3170266]])assert.equal(data.records[id].value,value,id);
  // Finnish historical provinces split NUTS 3 regions by municipal population; Lapland and Åland are whole units.
  for(const f of geo.features.filter(f=>f.properties.countryCode==='FIN')){const p=data.records[f.properties.id];assert.equal(p.year,2025);assert.equal(p.coverage,['FIN-LAPLAND','FIN-ALAND'].includes(f.properties.id)?undefined:'approximate',f.properties.id);}
  // Scotland's five regions share out the Nomis mid-2025 total.
  assert.equal(geo.features.filter(f=>f.properties.id.startsWith('GBR-SCT-')).reduce((n,f)=>n+data.records[f.properties.id].value,0),5545500);
  // Front-line Ukrainian regions: wartime estimate of the controlled and occupied parts.
  for(const id of ['UKR-DONBAS','UKR-ZAPORIZHZHIA','UKR-CHORNOMORYA']){const p=data.records[id];assert.equal(p.year,2026);assert.equal(p.coverage,'approximate');assert.ok(p.parts.some(x=>x.control==='occupied')&&p.parts.some(x=>x.control==='ukraine'),id+' parts');}
  assert.ok(data.records['UKR-DONBAS'].value<4e6,'Donbas: wartime population');
  assert.equal(data.records['MDA-REST'].coverage,'partial');
  assert.equal(data.records['CYP-SOUTH'].value,983000);assert.equal(data.records['CYP-SOUTH'].coverage,'partial');
  assert.equal(data.records['CYP-NORTH'].value,489308);assert.equal(data.records['CYP-NORTH'].year,2024);
  assert.equal(data.records['CYP-NORTH'].referenceDate,'2024-12-31');
  assert.match(data.sources.northCyprus.url,/ISTATIISTIK_YILLIK_2024_1\.pdf$/);
  return {regions:ids.length,sources:Object.keys(data.sources).length,years,limitedCoverage:Object.values(data.records).filter(p=>p.coverage).length};
}
if(process.argv[1]&&new URL(import.meta.url).pathname.endsWith(process.argv[1].replaceAll('\\','/').split('/').pop()))console.log(JSON.stringify(await checkPopulation(),null,2));
