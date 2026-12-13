#!/usr/bin/env node
'use strict';
// Import the first ten dialogue lines only after all ten genuine MP3s are ready.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),D=require('../topic-data.js');
const source=process.argv[2];
if(!source){console.error('Usage: node tools/import-elevenlabs-sample.cjs /path/to/ten-mp3-files');process.exit(1);}
const voices={Jasmine:'Olivia - Friendly & Natural',Wendy:'Alma - Soothing & Warm'};
const scene=D.scenes[0],lines=scene.lines.filter(l=>!l.stage).slice(0,10);
const prepared=lines.map((line,index)=>{
 const filename=`${String(index+1).padStart(2,'0')}-${line.speaker.toLowerCase()}.mp3`;
 const bytes=fs.readFileSync(path.join(source,filename));
 if(bytes.length<500||!(bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224)))throw Error(`Invalid MP3: ${filename}`);
 const digest=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16);
 return {bytes,id:`1:${scene.id}:${index}`,clip:{text:line.es,speaker:line.speaker,voice:voices[line.speaker],src:`audio/elevenlabs/${filename.replace('.mp3',`-${digest}.mp3`)}`,baseRate:1}};
});
const manifestPath=path.join(root,'topic-dialogue-audio.js'),manifest=require(manifestPath);
for(const {id,clip,bytes} of prepared){const target=path.join(root,clip.src);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes);manifest.entries[id]=clip;}
const header="(function(root,data){if(typeof module==='object')module.exports=data;else root.ClaroDialogueAudio=data;})(typeof globalThis!=='undefined'?globalThis:this,";
fs.writeFileSync(manifestPath+'.tmp',header+JSON.stringify(manifest)+' );\n');fs.renameSync(manifestPath+'.tmp',manifestPath);
console.log(JSON.stringify({imported:prepared.length,voices,lines:prepared.map(({id,clip})=>({id,...clip}))},null,2));
