import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// The site is in English. Source data and generators keep their Russian text;
// data/i18n/en.json maps every shipped Russian string (or sentence pattern)
// to English, and nothing Russian may reach the published data.
const root=new URL('../',import.meta.url);
export const CYRILLIC=/[Ѐ-ӿ]/;
// Links and binary payloads are not text shown to readers.
const skipKey=key=>/url$/i.test(key)||['coordinates','image','mapImage','tiers','processing'].includes(key);

export async function loadTranslator(){
  const dictionary=JSON.parse(await fs.readFile(new URL('data/i18n/en.json',root),'utf8'));
  const patterns=dictionary.patterns.map(([source,replacement])=>[new RegExp(source,'g'),replacement]);
  const missing=new Set();
  const translate=text=>{
    if(typeof text!=='string'||!CYRILLIC.test(text))return text;
    if(Object.hasOwn(dictionary.exact,text))return dictionary.exact[text];
    let result=text;
    for(const [pattern,replacement]of patterns)result=result.replace(pattern,replacement);
    if(CYRILLIC.test(result)){missing.add(text);return text;}
    return result;
  };
  return {translate,missing};
}

export function translateTree(value,translate){
  if(typeof value==='string')return translate(value);
  if(Array.isArray(value))return value.map(item=>translateTree(item,translate));
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,skipKey(key)?item:translateTree(item,translate)]));
  return value;
}

// Every reader-facing string must be free of Cyrillic.
export function assertEnglish(value,label){
  const found=[];
  const walk=(item,path)=>{
    if(typeof item==='string'){if(CYRILLIC.test(item))found.push(`${path}: ${item.slice(0,80)}`);}
    else if(Array.isArray(item))item.forEach((x,i)=>walk(x,`${path}[${i}]`));
    else if(item&&typeof item==='object')for(const [key,x]of Object.entries(item))if(!skipKey(key))walk(x,`${path}.${key}`);
  };
  walk(value,label);
  if(found.length)throw Error(`Untranslated text in ${label} (${found.length}):\n${found.slice(0,20).join('\n')}`);
}

const missingError=missing=>Error(`Add English for ${missing.size} strings to data/i18n/en.json:\n${[...missing].slice(0,30).join('\n')}`);

// Rewrites the published data files in place. JSON string tokens are replaced
// in the file text, so the existing formatting and key order stay unchanged.
export async function localizeData(files=['regions.geojson','sources.json','population.json','gdp.json']){
  const {translate,missing}=await loadTranslator();
  const changed={};
  for(const file of files){
    const url=new URL('public/data/'+file,root);
    let text=await fs.readFile(url,'utf8');
    const strings=new Set();
    const collect=(item,key)=>{
      if(key&&skipKey(key))return;
      if(typeof item==='string'){if(CYRILLIC.test(item))strings.add(item);}
      else if(Array.isArray(item))item.forEach(x=>collect(x));
      else if(item&&typeof item==='object')for(const [k,x]of Object.entries(item))collect(x,k);
    };
    collect(JSON.parse(text));
    for(const original of strings){
      const english=translate(original);
      if(english!==original)text=text.split(JSON.stringify(original)).join(JSON.stringify(english));
    }
    if(missing.size)throw missingError(missing);
    assertEnglish(JSON.parse(text),file);
    if(strings.size){await fs.writeFile(url,text);changed[file]=strings.size;}
  }
  return changed;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify({translated:await localizeData()}));
