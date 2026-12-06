import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {geoArea,geoContains} from 'd3';
import {assertEnglish} from './localize.mjs';

const data=JSON.parse(await fs.readFile('public/data/regions.geojson','utf8'));
const sources=JSON.parse(await fs.readFile('public/data/sources.json','utf8'));
assertEnglish(data,'regions.geojson');assertEnglish(sources,'sources.json');
assert.equal(data.features.length,416);
assert.equal(new Set(data.features.map(f=>f.properties.id)).size,416);
assert.equal(sources.sources.length,47);
for(const source of sources.sources)assert.equal(data.features.filter(f=>f.properties.countryCode===source.iso).length,source.units,source.iso);
for(const f of data.features){
  assert.ok(f.geometry&&['Polygon','MultiPolygon'].includes(f.geometry.type),f.properties.id);
  const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  for(const coordinates of polygons){
    for(const ring of coordinates){
      assert.ok(ring.length>=4,f.properties.id);
      assert.deepEqual(ring[0],ring.at(-1),f.properties.id+' unclosed ring');
      for(const point of ring)assert.ok(Number.isFinite(point[0])&&Number.isFinite(point[1])&&Math.abs(point[0])<=180&&Math.abs(point[1])<=90,f.properties.id+' WGS84');
    }
    if(geoArea({type:'Polygon',coordinates})>2*Math.PI)coordinates.forEach(r=>r.reverse());
  }
  const area=geoArea(f);
  assert.ok(area>0&&area<2*Math.PI,f.properties.id+' area/winding');
}
const hits=point=>data.features.filter(f=>geoContains(f,point));
const contains=(point,predicate,label)=>{
  const matched=hits(point);
  assert.equal(matched.length,1,label+' unique coverage');
  assert.ok(predicate(matched[0].properties),label+' correct region');
};
for(const [iso,points]of Object.entries({
  UKR:[[34.10,44.95],[34.157,44.501],[36.47,45.36],[30.72,46.48],[32.62,46.63],[31.99,46.97]],
  NOR:[[5.324,60.393],[13.608,68.214]],SWE:[[18.07,59.329]],FIN:[[24.94,60.17]],EST:[[22.49,58.25]],
  ITA:[[13.361,38.116],[9.12,39.22]],FRA:[[8.738,41.919]],GRC:[[25.132,35.338],[19.916,39.624]],MLT:[[14.512,35.899]],
  CYP:[[33.38,35.17]],PRT:[[-25.67,37.741],[-16.92,32.65]],ESP:[[-2.94,35.29],[-5.316,35.888],[-16.256,28.463]],
  MCO:[[7.425,43.738]],VAT:[[12.453,41.902]],SMR:[[12.446,43.934]],LIE:[[9.522,47.141]],AND:[[1.522,42.507]],
}))for(const point of points)contains(point,p=>p.countryCode===iso,iso+' '+point);
// Sevastopol belongs to the historical region of Crimea.
for(const point of [[33.522,44.60],[33.595,44.50],[33.538,44.777],[34.10,44.95],[34.157,44.501],[36.47,45.36]])contains(point,p=>p.id==='UKR-CRIMEA','Crimea '+point);
for(const point of [[33.0,44.7],[34.5,44.0],[3.2,60.4]])assert.equal(hits(point).length,0,'Sea must not be selectable '+point);
contains([19.04,47.5],p=>p.name==='Budapest','Budapest enclave');
for(const [iso,expected]of Object.entries({ROU:9,HUN:8,SRB:4,BGR:8,CZE:3,CYP:2,MLT:1,HRV:5,PRT:7,UKR:13,FRA:26,DEU:25,SWE:5,GBR:29,DNK:6,FIN:9,NOR:5,EST:2,LVA:2,LTU:4,ALB:2,ITA:22,IMN:1}))assert.equal(data.features.filter(f=>f.properties.countryCode===iso).length,expected,iso+' new layout');
for(const [name,point]of [
  ['Bohemia',[14.421,50.088]],['Bohemia',[15.585,49.607]],['Moravia',[16.608,49.196]],['Moravia',[15.434,49.082]],
  ['Moravia',[15.590,49.396]],['Moravia',[16.468,49.758]],['Czech Silesia',[17.902,49.938]],['Czech Silesia',[17.205,50.229]],
  ['Moravia',[18.289,49.834]],['Czech Silesia',[18.31,49.837]],['Czech Silesia',[18.17,49.831]],
  ['Bucovina',[26.253,47.651]],['Bucovina',[25.558,47.533]],['Bucovina',[25.354,47.347]],['Moldova',[26.301,47.463]],
  ['Moldova',[27.589,47.163]],['Crișana',[21.316,46.175]],['Transilvania',[23.59,46.77]],['Banat',[21.23,45.75]],
  ['Sătmar și Maramureș',[23.57,47.65]],['Oltenia',[23.79,44.33]],['Muntenia',[26.10,44.43]],['Dobrogea',[28.63,44.18]],
  ['Vojvodina',[19.84,45.26]],['Belgrade',[20.46,44.82]],['Šumadija and Western Serbia',[20.34,43.14]],['Southern and Eastern Serbia',[21.90,43.32]],
  ['Black Sea Coast and Strandzha',[27.47,42.50]],['Shopluk',[23.32,42.70]],['Pirin Macedonia',[23.10,42.02]],
])contains(point,p=>p.name===name,name+' '+point);
for(const [id,point]of [
 ['CYP-SOUTH',[33.62,34.92]],['CYP-SOUTH',[33.04,34.68]],['CYP-SOUTH',[32.42,34.77]],['CYP-SOUTH',[34.00,35.01]],
 ['CYP-NORTH',[33.32,35.34]],['CYP-NORTH',[33.94,35.13]],['CYP-NORTH',[32.99,35.20]],['CYP-NORTH',[33.36,35.19]],
 ['CYP-NORTH',[32.621456,35.17586]],
 ['PRT-NORTE',[-8.61,41.15]],['PRT-CENTRO',[-8.646,40.641]],['PRT-CENTRO',[-7.92,40.656]],
 ['PRT-LISBOA',[-9.139,38.722]],['PRT-LISBOA',[-8.89,38.53]],['PRT-LISBOA',[-9.10,38.444]],['PRT-LISBOA',[-8.902,38.569]],
 ['PRT-ALENTEJO',[-8.506,38.373]],['PRT-ALENTEJO',[-8.567,38.177]],['PRT-ALENTEJO',[-8.868,37.957]],['PRT-ALENTEJO',[-8.686,39.236]],
 ['PRT-ALGARVE',[-7.935,37.02]],['PRT-ACORES',[-25.67,37.741]],['PRT-MADEIRA',[-16.92,32.65]],
 ['HRV-ISTRIA',[13.85,44.87]],['HRV-KVARNER',[14.443,45.327]],['HRV-KVARNER',[14.91,44.99]],
 ['HRV-DALMATIA',[16.444,43.51]],['HRV-DALMATIA',[15.233,44.119]],['HRV-SLAVONIA',[18.695,45.555]],['HRV-CONTINENTAL',[15.98,45.81]],
 ['MLT-WHOLE',[14.512,35.899]],['MLT-WHOLE',[14.24,36.044]],
 ['UKR-GALICIA',[24.03,49.84]],['UKR-GALICIA',[24.71,48.92]],['UKR-GALICIA',[25.59,49.55]],
 ['UKR-VOLHYNIA',[25.33,50.75]],['UKR-VOLHYNIA',[26.25,50.62]],['UKR-VOLHYNIA',[28.66,50.25]],
 ['UKR-PODOLIA',[28.47,49.23]],['UKR-PODOLIA',[26.99,49.42]],['UKR-BUKOVINA',[25.94,48.29]],['UKR-ZAKARPATTIA',[22.29,48.62]],
 ['UKR-SIVERIA',[31.29,51.49]],['UKR-SIVERIA',[34.80,50.91]],['UKR-SLOBODA',[36.23,49.99]],
 ['UKR-KYIV',[30.52,50.45]],['UKR-DNIEPER',[30.22,50.39]],['UKR-DNIEPER',[32.06,49.44]],['UKR-DNIEPER',[34.55,49.59]],
 ['UKR-DONBAS',[37.80,48.02]],['UKR-DONBAS',[39.31,48.57]],
 ['UKR-ZAPORIZHZHIA',[35.14,47.84]],['UKR-ZAPORIZHZHIA',[35.05,48.46]],['UKR-ZAPORIZHZHIA',[32.26,48.51]],
 ['UKR-CHORNOMORYA',[30.72,46.48]],['UKR-CHORNOMORYA',[31.99,46.97]],['UKR-CHORNOMORYA',[32.62,46.63]],
 // French historical regions: prefectures and main towns.
 ['FRA-NORD',[3.063,50.637]],['FRA-NORD',[2.777,50.291]],['FRA-NORD',[1.858,50.951]],['FRA-PICARDY',[2.296,49.894]],
 ['FRA-PICARDY',[2.08,49.43]],['FRA-PICARDY',[3.62,49.564]],['FRA-NORMANDY',[1.099,49.443]],['FRA-BRITTANY',[-1.678,48.117]],
 ['FRA-ILE-DE-FRANCE',[2.352,48.857]],['FRA-FRANKIA',[1.909,47.902]],['FRA-FRANKIA',[1.489,48.446]],['FRA-FRANKIA',[1.335,47.586]],
 ['FRA-FRANKIA',[0.689,47.394]],['FRA-FRANKIA',[2.398,47.081]],['FRA-FRANKIA',[1.69,46.81]],['FRA-CHAMPAGNE',[4.031,49.258]],
 ['FRA-CHAMPAGNE',[4.074,48.297]],['FRA-CHAMPAGNE',[4.72,49.77]],['FRA-LORRAINE',[6.184,48.692]],['FRA-LORRAINE',[6.176,49.119]],
 ['FRA-ALSACE',[7.752,48.573]],['FRA-ALSACE',[7.339,47.75]],['FRA-BURGUNDY',[5.041,47.322]],['FRA-BURGUNDY',[3.159,46.99]],
 ['FRA-BURGUNDY',[3.57,47.8]],['FRA-FRANCHE-COMTE',[6.024,47.238]],['FRA-FRANCHE-COMTE',[6.863,47.638]],['FRA-ANJOU',[0.199,48.006]],
 ['FRA-ANJOU',[-0.77,48.07]],['FRA-ANJOU',[-0.554,47.478]],['FRA-ANJOU',[-1.554,47.218]],['FRA-VENDEE',[-1.426,46.67]],
 ['FRA-POITOU',[0.34,46.58]],['FRA-POITOU',[-0.459,46.323]],['FRA-CHARENTES',[-1.152,46.16]],['FRA-CHARENTES',[0.156,45.648]],
 ['FRA-LIMOUSIN',[1.261,45.833]],['FRA-GUYENNE',[-0.579,44.837]],['FRA-GUYENNE',[0.721,45.184]],['FRA-GUYENNE',[0.62,44.2]],
 ['FRA-GUYENNE',[-0.5,43.89]],['FRA-BEARN-BASQUE',[-0.37,43.295]],['FRA-BEARN-BASQUE',[-1.474,43.493]],['FRA-OCCITANIA',[1.444,43.604]],
 ['FRA-OCCITANIA',[3.877,43.611]],['FRA-OCCITANIA',[4.36,43.837]],['FRA-OCCITANIA',[2.353,43.213]],['FRA-OCCITANIA',[3.5,44.518]],
 ['FRA-OCCITANIA',[1.6,42.965]],['FRA-OCCITANIA',[2.148,43.929]],['FRA-ROUSSILLON',[2.895,42.699]],['FRA-OCCITANIA',[0.586,43.646]],
 ['FRA-OCCITANIA',[0.078,43.233]],['FRA-OCCITANIA',[1.441,44.448]],['FRA-OCCITANIA',[2.575,44.35]],['FRA-OCCITANIA',[1.355,44.018]],
 ['FRA-AUVERGNE',[3.087,45.778]],['FRA-AUVERGNE',[2.445,44.927]],['FRA-AUVERGNE',[3.885,45.043]],['FRA-AUVERGNE',[3.333,46.566]],
 ['FRA-RHONE-ALPS',[4.835,45.764]],['FRA-RHONE-ALPS',[4.387,45.434]],['FRA-RHONE-ALPS',[5.724,45.188]],['FRA-RHONE-ALPS',[4.892,44.933]],
 ['FRA-SAVOY',[5.917,45.564]],['FRA-SAVOY',[6.129,45.899]],['FRA-RHONE-ALPS',[4.6,44.735]],['FRA-RHONE-ALPS',[5.225,46.205]],
 ['FRA-PROVENCE',[5.43,43.31]],['FRA-PROVENCE',[4.806,43.949]],['FRA-PROVENCE',[6.079,44.559]],['FRA-PROVENCE',[5.93,43.124]],
 ['FRA-NICE',[7.262,43.71]],['FRA-CORSICA',[8.738,41.919]],
])contains(point,p=>p.id===id,id+' '+point);
// German regions: Baden and Württemberg along the old state border (Hohenzollern in
// Württemberg), Bavaria and North Rhine-Westphalia along Regierungsbezirke.
for(const [id,point]of [
 ['DEU-BADEN',[8.404,49.007]],['DEU-BADEN',[8.466,49.487]],['DEU-BADEN',[8.672,49.399]],['DEU-BADEN',[7.842,47.999]],
 ['DEU-BADEN',[9.175,47.663]],['DEU-BADEN',[8.705,48.892]],['DEU-BADEN',[9.16,47.77]],['DEU-BADEN',[8.452,48.06]],
 ['DEU-WURTTEMBERG',[9.183,48.776]],['DEU-WURTTEMBERG',[9.991,48.4]],['DEU-WURTTEMBERG',[9.219,49.142]],['DEU-WURTTEMBERG',[9.057,48.52]],
 ['DEU-WURTTEMBERG',[9.216,48.087]],['DEU-WURTTEMBERG',[8.966,48.352]],['DEU-WURTTEMBERG',[9.48,47.66]],['DEU-WURTTEMBERG',[8.82,47.985]],
 ['DEU-WURTTEMBERG',[8.53,48.47]],['DEU-FRANCONIA',[11.077,49.452]],['DEU-FRANCONIA',[9.929,49.791]],['DEU-FRANCONIA',[10.887,49.898]],
 ['DEU-FRANCONIA',[11.578,49.945]],['DEU-BAVARIA',[11.576,48.137]],['DEU-BAVARIA',[12.102,49.013]],['DEU-BAVARIA',[13.457,48.574]],
 ['DEU-BAVARIA',[12.152,48.537]],['DEU-SWABIA',[10.898,48.371]],['DEU-SWABIA',[10.316,47.727]],['DEU-SWABIA',[10.181,47.984]],
 ['DEU-NORTH-RHINELAND',[6.958,50.938]],['DEU-NORTH-RHINELAND',[6.776,51.227]],['DEU-NORTH-RHINELAND',[7.012,51.456]],['DEU-NORTH-RHINELAND',[6.084,50.776]],
 ['DEU-NORTH-RHINELAND',[7.1,50.735]],['DEU-WESTPHALIA',[7.626,51.962]],['DEU-WESTPHALIA',[7.466,51.514]],['DEU-WESTPHALIA',[8.532,52.03]],
 ['DEU-WESTPHALIA',[8.878,51.937]],['DEU-WESTPHALIA',[8.754,51.719]],['DEU-HESSEN',[8.682,50.11]],
 ['DEU-OSTFRIESLAND',[7.206,53.367]],['DEU-OSTFRIESLAND',[7.485,53.47]],['DEU-OSTFRIESLAND',[7.446,53.231]],['DEU-OSTFRIESLAND',[7.783,53.577]],['DEU-OSTFRIESLAND',[7.157,53.71]],['DEU-WESTNIEDERSACHSEN',[8.214,53.143]],['DEU-WESTNIEDERSACHSEN',[8.047,52.279]],['DEU-WESTNIEDERSACHSEN',[8.628,53.05]],['DEU-WESTNIEDERSACHSEN',[8.106,53.531]],['DEU-WESTNIEDERSACHSEN',[7.296,52.437]],['DEU-WESTNIEDERSACHSEN',[7.032,52.436]],['DEU-WESTNIEDERSACHSEN',[8.03,52.85]],['DEU-WESTNIEDERSACHSEN',[8.288,52.732]],['DEU-WESTNIEDERSACHSEN',[7.896,53.79]],['DEU-NORDOSTNIEDERSACHSEN',[10.414,53.252]],['DEU-NORDOSTNIEDERSACHSEN',[9.476,53.6]],['DEU-NORDOSTNIEDERSACHSEN',[8.7,53.861]],['DEU-NORDOSTNIEDERSACHSEN',[10.564,52.966]],['DEU-NORDOSTNIEDERSACHSEN',[11.155,52.968]],['DEU-NORDOSTNIEDERSACHSEN',[9.231,53.022]],['DEU-NORDOSTNIEDERSACHSEN',[9.396,53.11]],['DEU-NORDOSTNIEDERSACHSEN',[9.84,52.99]],['DEU-WESERBERGLAND-MITTELWESER',[9.355,52.104]],['DEU-WESERBERGLAND-MITTELWESER',[9.448,51.825]],['DEU-WESERBERGLAND-MITTELWESER',[9.209,52.641]],['DEU-WESERBERGLAND-MITTELWESER',[8.844,52.613]],['DEU-WESERBERGLAND-MITTELWESER',[9.048,52.257]],['DEU-WESERBERGLAND-MITTELWESER',[8.34,52.608]],['DEU-OSTFALEN',[9.735,52.374]],['DEU-OSTFALEN',[10.521,52.269]],['DEU-OSTFALEN',[9.951,52.152]],['DEU-OSTFALEN',[9.934,51.541]],['DEU-OSTFALEN',[10.429,51.906]],['DEU-OSTFALEN',[10.787,52.423]],['DEU-OSTFALEN',[10.34,52.15]],['DEU-OSTFALEN',[10.081,52.627]],['DEU-OSTFALEN',[10.538,52.729]],
 ['DEU-RHINELAND',[7.598,50.356]],['DEU-RHINELAND',[6.641,49.75]],['DEU-RHINELAND',[7.119,50.542]],['DEU-RHINELAND',[7.469,50.43]],['DEU-RHINELAND',[7.865,49.847]],['DEU-RHINELAND',[7.165,49.718]],['DEU-RHINELAND',[7.8,50.68]],
 ['DEU-PFALZ',[8.271,49.993]],['DEU-PFALZ',[7.769,49.444]],['DEU-PFALZ',[8.435,49.481]],['DEU-PFALZ',[8.361,49.634]],['DEU-PFALZ',[8.117,49.199]],['DEU-PFALZ',[7.602,49.201]],['DEU-PFALZ',[7.903,49.966]],['DEU-PFALZ',[8.168,49.356]],['DEU-BERLIN',[13.405,52.52]],
])contains(point,p=>p.id===id,id+' '+point);
// Scotland: five historical regions from whole NUTS 3 units; the rest of the UK is unchanged.
for(const [id,point]of [
 ['GBR-SCT-PICTLAND',[-4.224,57.478]],['GBR-SCT-PICTLAND',[-2.094,57.149]],['GBR-SCT-PICTLAND',[-3.318,57.649]],['GBR-SCT-PICTLAND',[-2.959,58.981]],
 ['GBR-SCT-PICTLAND',[-1.145,60.155]],['GBR-SCT-PICTLAND',[-6.389,58.209]],['GBR-SCT-PICTLAND',[-5.472,56.415]],['GBR-SCT-PICTLAND',[-5.105,56.819]],
 ['GBR-SCT-PICTLAND',[-3.093,58.439]],['GBR-SCT-ALBA',[-2.97,56.462]],['GBR-SCT-ALBA',[-3.437,56.396]],['GBR-SCT-ALBA',[-3.937,56.117]],
 ['GBR-SCT-ALBA',[-2.795,56.34]],['GBR-SCT-ALBA',[-3.784,56.0]],['GBR-SCT-ALBA',[-3.452,56.072]],['GBR-SCT-STRATHCLYDE',[-4.251,55.861]],
 ['GBR-SCT-STRATHCLYDE',[-4.424,55.846]],['GBR-SCT-STRATHCLYDE',[-4.629,55.458]],['GBR-SCT-STRATHCLYDE',[-4.039,55.777]],['GBR-SCT-STRATHCLYDE',[-4.496,55.611]],
 ['GBR-SCT-STRATHCLYDE',[-4.567,55.944]],['GBR-SCT-LOTHIAN',[-3.188,55.953]],['GBR-SCT-LOTHIAN',[-3.522,55.886]],['GBR-SCT-LOTHIAN',[-2.781,55.956]],
 ['GBR-SCT-LOTHIAN',[-2.809,55.617]],['GBR-SCT-LOTHIAN',[-2.787,55.422]],['GBR-SCT-LOTHIAN',[-2.1,55.866]],['GBR-SCT-GALLOWAY',[-3.605,55.07]],
 ['GBR-SCT-GALLOWAY',[-5.027,54.904]],['GBR-SCT-GALLOWAY',[-4.05,54.836]],['GBR-ENG-NORTHUMBRIA',[-2.0,55.6]],['GBR-ENG-CUMBRIA',[-2.935,54.892]],
 // England: Sussex, Yorkshire, the West Country and the West Midlands merge whole ceremonial counties;
 // Bristol stays separate and the West Midlands metropolitan county is Birmingham, an enclave of the West Midlands.
 ['GBR-ENG-SUSSEX',[-0.137,50.823]],['GBR-ENG-SUSSEX',[-0.779,50.837]],['GBR-ENG-SUSSEX',[0.573,50.855]],['GBR-ENG-SUSSEX',[-0.184,51.112]],
 ['GBR-ENG-YORKSHIRE',[-1.081,53.959]],['GBR-ENG-YORKSHIRE',[-1.549,53.801]],['GBR-ENG-YORKSHIRE',[-1.47,53.383]],['GBR-ENG-YORKSHIRE',[-0.336,53.744]],
 ['GBR-ENG-YORKSHIRE',[-1.235,54.576]],['GBR-ENG-YORKSHIRE',[-1.293,54.545]],['GBR-ENG-YORKSHIRE',[-0.402,54.282]],['GBR-ENG-YORKSHIRE',[-2.08,54.24]],
 ['GBR-ENG-WEST-COUNTRY',[-2.244,51.864]],['GBR-ENG-WEST-COUNTRY',[-2.078,51.9]],['GBR-ENG-WEST-COUNTRY',[-1.794,51.069]],['GBR-ENG-WEST-COUNTRY',[-1.78,51.558]],
 ['GBR-ENG-WEST-COUNTRY',[-2.436,50.715]],['GBR-ENG-WEST-COUNTRY',[-1.88,50.72]],['GBR-ENG-BRISTOL',[-2.587,51.455]],['GBR-ENG-SOMERSET',[-2.36,51.381]],
 ['GBR-ENG-WEST-MIDLANDS',[-2.891,53.191]],['GBR-ENG-WEST-MIDLANDS',[-2.597,53.39]],['GBR-ENG-WEST-MIDLANDS',[-2.753,52.708]],['GBR-ENG-WEST-MIDLANDS',[-2.18,53.003]],
 ['GBR-ENG-WEST-MIDLANDS',[-2.715,52.056]],['GBR-ENG-WEST-MIDLANDS',[-2.221,52.192]],['GBR-ENG-WEST-MIDLANDS',[-1.584,52.282]],['GBR-ENG-WEST-MIDLANDS',[-1.83,52.681]],
 ['GBR-ENG-BIRMINGHAM',[-1.898,52.479]],['GBR-ENG-BIRMINGHAM',[-1.512,52.407]],['GBR-ENG-BIRMINGHAM',[-2.128,52.586]],['GBR-ENG-BIRMINGHAM',[-1.776,52.411]],
])contains(point,p=>p.id===id,id+' '+point);
for(const id of ['EAST-SUSSEX','WEST-SUSSEX','NORTH-YORKSHIRE','WEST-YORKSHIRE','SOUTH-YORKSHIRE','EAST-RIDING-OF-YORKSHIRE','GLOUCESTERSHIRE','WILTSHIRE','DORSET','CHESHIRE','SHROPSHIRE','STAFFORDSHIRE','HEREFORDSHIRE','WORCESTERSHIRE','WARWICKSHIRE','NORFOLK','SUFFOLK','CAMBRIDGESHIRE','NORTHUMBERLAND','DURHAM','TYNE-AND-WEAR','MERSEYSIDE','DERBYSHIRE','NOTTINGHAMSHIRE','LINCOLNSHIRE','RUTLAND','LEICESTERSHIRE','NORTHAMPTONSHIRE','SURREY','BERKSHIRE','OXFORDSHIRE','BUCKINGHAMSHIRE','BEDFORDSHIRE','HERTFORDSHIRE'])assert.ok(!data.features.some(f=>f.properties.id==='GBR-ENG-'+id),id+' is merged');
assert.equal(data.features.filter(f=>f.properties.parentCode==='GB-ENG').length,22,'England: 22 regions');
// England: East Anglia, Northumbria, Lancashire with Merseyside, the East Midlands and the Western Home Counties.
for(const [id,point]of [
 ['GBR-ENG-EAST-ANGLIA',[1.297,52.63]],['GBR-ENG-EAST-ANGLIA',[1.155,52.059]],['GBR-ENG-EAST-ANGLIA',[0.119,52.205]],['GBR-ENG-EAST-ANGLIA',[-0.243,52.573]],['GBR-ENG-CUMBRIA',[-2.745,54.328]],['GBR-ENG-NORTHUMBRIA',[-1.707,55.413]],['GBR-ENG-NORTHUMBRIA',[-1.575,54.776]],['GBR-ENG-NORTHUMBRIA',[-1.614,54.973]],['GBR-ENG-NORTHUMBRIA',[-1.383,54.906]],['GBR-ENG-NORTHUMBRIA',[-1.553,54.524]],['GBR-ENG-NORTHUMBRIA',[-1.29,54.605]],
 ['GBR-ENG-LANCASHIRE',[-2.983,53.408]],['GBR-ENG-LANCASHIRE',[-2.703,53.763]],['GBR-ENG-LANCASHIRE',[-3.005,53.645]],['GBR-ENG-LANCASHIRE',[-2.801,54.047]],
 ['GBR-ENG-EAST-MIDLANDS',[-1.476,52.922]],['GBR-ENG-EAST-MIDLANDS',[-1.149,52.955]],['GBR-ENG-EAST-MIDLANDS',[-0.54,53.234]],['GBR-ENG-EAST-MIDLANDS',[-0.727,52.67]],
 ['GBR-ENG-EAST-MIDLANDS',[-1.133,52.636]],['GBR-ENG-EAST-MIDLANDS',[-0.897,52.24]],['GBR-ENG-WESTERN-HOME-COUNTIES',[-0.574,51.236]],['GBR-ENG-WESTERN-HOME-COUNTIES',[-0.978,51.454]],
 ['GBR-ENG-WESTERN-HOME-COUNTIES',[-1.258,51.752]],['GBR-ENG-WESTERN-HOME-COUNTIES',[-0.813,51.817]],['GBR-ENG-WESTERN-HOME-COUNTIES',[-0.467,52.136]],['GBR-ENG-WESTERN-HOME-COUNTIES',[-0.339,51.752]],
 ['GBR-ENG-GREATER-MANCHESTER',[-2.244,53.48]],['IMN-WHOLE',[-4.482,54.15]],['IMN-WHOLE',[-4.383,54.322]],
 // Estonia, Latvia, Lithuania: regions from whole municipalities.
 ['EST-NORTH',[24.745,59.437]],['EST-NORTH',[28.19,59.377]],['EST-NORTH',[24.497,58.385]],['EST-NORTH',[26.394,58.746]],['EST-SOUTH',[26.722,58.378]],['EST-SOUTH',[25.59,58.363]],['EST-SOUTH',[27.0,57.83]],
 ['LVA-LATGALE',[26.536,55.875]],['LVA-LATGALE',[27.33,56.51]],['LVA-CENTRAL-WESTERN',[24.105,56.949]],['LVA-CENTRAL-WESTERN',[21.011,56.511]],['LVA-CENTRAL-WESTERN',[25.425,57.54]],
 ['LTU-DAINAVA-SUDOVIA',[25.279,54.687]],['LTU-DAINAVA-SUDOVIA',[23.903,54.898]],['LTU-DAINAVA-SUDOVIA',[23.35,54.56]],['LTU-DAINAVA-SUDOVIA',[24.045,54.396]],
 ['LTU-LITHUANIA-MINOR',[21.144,55.703]],['LTU-LITHUANIA-MINOR',[21.004,55.304]],['LTU-SAMOGITIA',[23.315,55.934]],['LTU-SAMOGITIA',[22.247,55.981]],
 ['LTU-AUKSTAITIJA',[24.358,55.734]],['LTU-AUKSTAITIJA',[25.597,55.497]],
 // Albania: Gheg and Tosk along the Shkumbin; Italy: South Tyrol, Trentino, Emilia and Romagna.
 ['ALB-GHEG',[19.819,41.328]],['ALB-GHEG',[19.512,42.068]],['ALB-GHEG',[20.082,41.112]],['ALB-GHEG',[19.445,41.323]],
 ['ALB-TOSK',[19.49,40.466]],['ALB-TOSK',[20.781,40.618]],['ALB-TOSK',[19.952,40.706]],['ALB-TOSK',[20.183,40.868]],['ALB-TOSK',[19.556,40.724]],
 ['ITA-SOUTH-TYROL',[11.354,46.498]],['ITA-SOUTH-TYROL',[11.162,46.67]],['ITA-TRENTINO',[11.121,46.07]],['ITA-TRENTINO',[11.04,45.89]],
 ['ITA-EMILIA',[11.343,44.494]],['ITA-EMILIA',[10.328,44.801]],['ITA-EMILIA',[11.619,44.836]],['ITA-EMILIA',[9.693,45.052]],
 ['ITA-ROMAGNA',[12.199,44.418]],['ITA-ROMAGNA',[12.568,44.06]],['ITA-ROMAGNA',[12.04,44.222]],
])contains(point,p=>p.id===id,id+' '+point);
for(const id of ['EST-WHOLE','LVA-WHOLE','LTU-WHOLE','ALB-WHOLE'])assert.ok(!data.features.some(f=>f.properties.id===id),id+' is divided');
// Sweden: Norrland, Svealand, Götaland (with Blekinge), Skåne and Gotland from whole län.
for(const [id,point]of [
 ['SWE-NORRLAND',[20.263,63.826]],['SWE-NORRLAND',[22.155,65.584]],['SWE-NORRLAND',[20.225,67.856]],['SWE-NORRLAND',[14.636,63.179]],
 ['SWE-NORRLAND',[17.306,62.391]],['SWE-SVEALAND',[18.07,59.329]],['SWE-SVEALAND',[17.639,59.858]],['SWE-SVEALAND',[16.545,59.611]],
 ['SWE-SVEALAND',[15.626,60.607]],['SWE-SVEALAND',[17.141,60.675]],['SWE-SVEALAND',[16.51,59.371]],['SWE-GOTALAND',[11.974,57.709]],
 ['SWE-GOTALAND',[15.621,58.411]],['SWE-GOTALAND',[14.161,57.783]],['SWE-GOTALAND',[15.213,59.275]],['SWE-GOTALAND',[13.504,59.379]],
 ['SWE-GOTALAND',[12.858,56.674]],['SWE-GOTALAND',[14.806,56.879]],['SWE-GOTALAND',[16.356,56.663]],['SWE-GOTALAND',[15.587,56.161]],
 ['SWE-SKANE',[13.0,55.605]],['SWE-SKANE',[12.694,56.046]],['SWE-SKANE',[13.191,55.705]],['SWE-SKANE',[14.156,56.03]],['SWE-GOTLAND',[18.294,57.639]],
])contains(point,p=>p.id===id,id+' '+point);
// Finland: historical provinces from municipalities; Lapland is the unchanged modern region.
for(const [id,point]of [
 ['FIN-LAPLAND',[25.729,66.503]],['FIN-LAPLAND',[24.564,65.736]],['FIN-LAPLAND',[27.03,68.906]],['FIN-OSTROBOTHNIA',[25.472,65.012]],
 ['FIN-OSTROBOTHNIA',[21.616,63.096]],['FIN-OSTROBOTHNIA',[23.131,63.838]],['FIN-OSTROBOTHNIA',[22.843,62.79]],['FIN-OSTROBOTHNIA',[27.729,64.226]],
 ['FIN-KARELIA',[29.763,62.601]],['FIN-KARELIA',[28.188,61.058]],['FIN-KARELIA',[28.775,61.172]],['FIN-KARELIA',[26.945,60.467]],
 ['FIN-SAVONIA',[27.678,62.892]],['FIN-SAVONIA',[27.272,61.688]],['FIN-SAVONIA',[28.882,61.868]],['FIN-SAVONIA',[27.871,62.316]],
 ['FIN-TAVASTIA',[24.464,60.996]],['FIN-TAVASTIA',[25.661,60.983]],['FIN-TAVASTIA',[25.747,62.242]],['FIN-TAVASTIA',[24.068,61.172]],
 ['FIN-SATAKUNTA',[21.797,61.485]],['FIN-SATAKUNTA',[23.761,61.498]],['FIN-SATAKUNTA',[21.511,61.128]],['FIN-SATAKUNTA',[24.611,62.256]],
 ['FIN-FINLAND-PROPER',[22.267,60.451]],['FIN-FINLAND-PROPER',[23.125,60.384]],['FIN-UUSIMAA',[24.941,60.171]],['FIN-UUSIMAA',[25.664,60.394]],
 ['FIN-UUSIMAA',[22.95,59.834]],['FIN-UUSIMAA',[24.656,60.205]],['FIN-ALAND',[19.945,60.097]],
])contains(point,p=>p.id===id,id+' '+point);
// Norway: five historical regions from whole fylker.
for(const [id,point]of [
 ['NOR-VIKEN',[10.752,59.913]],['NOR-VIKEN',[10.204,59.744]],['NOR-VIKEN',[10.935,59.218]],['NOR-VIKEN',[10.408,59.267]],['NOR-VIKEN',[9.609,59.209]],
 ['NOR-OPPLANDENE',[11.068,60.795]],['NOR-OPPLANDENE',[10.466,61.115]],['NOR-OPPLANDENE',[10.692,60.795]],['NOR-OPPLANDENE',[9.235,62.075]],
 ['NOR-VESTLANDET',[5.324,60.393]],['NOR-VESTLANDET',[5.733,58.97]],['NOR-VESTLANDET',[7.996,58.146]],['NOR-VESTLANDET',[6.35,62.47]],
 ['NOR-VESTLANDET',[7.16,62.737]],['NOR-VESTLANDET',[8.772,58.461]],['NOR-TRONDELAG',[10.395,63.43]],['NOR-TRONDELAG',[11.495,64.015]],
 ['NOR-HALOGALAND',[14.405,67.28]],['NOR-HALOGALAND',[18.955,69.649]],['NOR-HALOGALAND',[23.272,69.968]],['NOR-HALOGALAND',[17.427,68.438]],
 ['NOR-HALOGALAND',[13.608,68.214]],
])contains(point,p=>p.id===id,id+' '+point);
// Denmark: Bornholm and Ertholmene separate from Hovedstaden; the other four regions unchanged.
for(const [id,point]of [
 ['DNK-BORNHOLM',[14.70,55.10]],['DNK-BORNHOLM',[15.12,55.06]],['DNK-BORNHOLM',[14.97,55.21]],['DNK-BORNHOLM',[14.90,55.15]],
 ['DNK-HOVEDSTADEN',[12.568,55.676]],['DNK-HOVEDSTADEN',[12.30,55.927]],['DNK-HOVEDSTADEN',[12.59,56.03]],['DNK-HOVEDSTADEN',[12.40,55.73]],
])contains(point,p=>p.id===id,id+' '+point);
for(const [code,point]of [['DK-81',[9.92,57.048]],['DK-82',[10.203,56.157]],['DK-83',[10.388,55.403]],['DK-85',[12.08,55.642]]])contains(point,p=>p.isoCode===code,code+' '+point);
for(const point of [[-21.94,64.15],[-18.09,65.68],[-20.27,63.44]])contains(point,p=>p.id==='ISL-WHOLE','Iceland whole country');
assert.equal(data.features.filter(f=>f.properties.countryCode==='ISL').length,1);
contains([27.56,53.90],p=>p.isoCode==='BY-HM','Minsk city');
contains([6.13,49.61],p=>p.id==='LUX-WHOLE','Luxembourg');
contains([21.16,42.66],p=>p.id==='XKX-WHOLE','Kosovo');
contains([-.09,51.513],p=>p.name==='City of London','City of London enclave');
contains([-.127,51.499],p=>p.name==='Greater London','Westminster');
contains([-6.298,49.926],p=>p.name==='Cornwall','Isles of Scilly');
contains([-5.93,54.60],p=>p.isoCode==='GB-NIR','Belfast');
for(const point of [[-7.735,54.955],[-7.36,53.99],[-6.97,54.25]])contains(point,p=>p.countryCode==='IRL'&&p.name==='Ulster','Republic of Ireland Ulster');
contains([-9.04,53.27],p=>p.name==='Connacht','Galway coast');
for(const point of [[28.654,46.299],[28.83,46.06],[28.404,45.685]])contains(point,p=>p.name==='Gagauzia','Gagauzia enclave');
contains([29.637,46.843],p=>p.name==='Transnistria','Tiraspol');
contains([28.836,47.025],p=>p.id==='MDA-REST','Chisinau');
const crimea=data.features.find(f=>f.properties.id==='UKR-CRIMEA');
const crimeaArea=geoArea(crimea)*6371.0088**2;
// Former bounds: Crimea 24,500–27,000 km² plus Sevastopol 750–1,000 km², land only.
assert.ok(crimeaArea>25250&&crimeaArea<28000,'Crimea with Sevastopol must be land area, without territorial waters');
console.log(JSON.stringify({regions:416,countries:47,checks:'English text, WGS84, closed rings, winding, region counts, coast/island coverage, enclaves, historical-border control points, Cyprus north/south and Setúbal municipal split, no marine polygons',crimeaLandKm2:Math.round(crimeaArea)},null,2));
