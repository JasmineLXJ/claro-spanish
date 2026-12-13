#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=process.argv[2];
if(!source)throw Error('Usage: node tools/import-elevenlabs-lessons.cjs /path/to/batch-directory');
const plan=JSON.parse(fs.readFileSync(path.join(source,'plan.json'),'utf8'));
const manifestPath=path.join(root,'topic-dialogue-audio.js');
const manifest=require(manifestPath),records=JSON.parse(fs.readFileSync(path.join(source,'completed-generations.json'),'utf8'));
const allowed=new Set(plan.allowed_lessons||['1','2']);
function checkTargets(item){if(!['dialogue','verb'].includes(item.kind)||!Array.isArray(item.targets)||!item.targets.length||item.targets.some(target=>!allowed.has(target.split(':')[0])))throw Error('Out-of-scope target');}
const prepared=plan.items.map(item=>{
 checkTargets(item);
 const record=records.find(r=>r.item_id===item.item_id);
 if(!record||record.status!=='completed'||record.prompt!==item.text||record.model_id!==plan.model_id||record.voice_id!==item.voice_id)throw Error('Unverified generation '+item.item_id);
 const bytes=fs.readFileSync(path.join(source,'audio',item.item_id+'.mp3'));
 if(bytes.length<500||!(bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224)))throw Error('Invalid MP3 '+item.item_id);
 const hash=crypto.createHash('sha256').update(bytes).digest('hex');
 if(hash!==record.sha256)throw Error('Checksum mismatch '+item.item_id);
 const src='audio/elevenlabs/'+item.kind+'-'+hash.slice(0,20)+'.mp3';
 const clip={text:item.text,voice:item.voice_name,voiceId:item.voice_id,model:plan.model_id,generationId:record.id,src,baseRate:1};
 if(item.kind==='dialogue')clip.speaker=item.speaker;
 return {item,bytes,clip};
});
for(const reuse of plan.reused||[]){checkTargets(reuse);const clip=reuse.clip;if(!clip?.src?.startsWith('audio/elevenlabs/')||clip.baseRate!==1)throw Error('Invalid reused audio');const bytes=fs.readFileSync(path.join(root,clip.src)),hash=crypto.createHash('sha256').update(bytes).digest('hex');if(!clip.src.includes(hash.slice(0,16)))throw Error('Reused audio checksum mismatch');}
manifest.verbs||={};
for(const {item,bytes,clip} of prepared){
 const dest=path.join(root,clip.src);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);
 for(const target of item.targets){
  (item.kind==='dialogue'?manifest.entries:manifest.verbs)[target]=clip;
 }
}
for(const reuse of plan.reused||[])for(const target of reuse.targets)(reuse.kind==='dialogue'?manifest.entries:manifest.verbs)[target]=reuse.clip;
manifest.model=plan.model_id;
const header="(function(root,data){if(typeof module==='object')module.exports=data;else root.ClaroDialogueAudio=data;})(typeof globalThis!=='undefined'?globalThis:this,";
fs.writeFileSync(manifestPath+'.tmp',header+JSON.stringify(manifest)+');\n');fs.renameSync(manifestPath+'.tmp',manifestPath);
console.log(JSON.stringify({imported:prepared.length,reused:(plan.reused||[]).length,dialogueEntries:Object.keys(manifest.entries).length,verbEntries:Object.keys(manifest.verbs).length,bytes:prepared.reduce((n,x)=>n+x.bytes.length,0)},null,2));
