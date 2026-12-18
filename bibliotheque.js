'use strict';
// A single matching rule for the local catalogue and the optional folder picker.
const AmberPairs=entries=>{
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const key=s=>norm(s).replace(/^(pochette|cover|image|icone|icon|albumart)/,'').replace(/(cover|pochette|icone|image|artwork|albumart)$/,'');
 const files=entries.map(e=>{
   const full=e.path.replace(/\\/g,'/'),name=full.split('/').pop(),stem=name.replace(/\.[^.]*$/,'');
   return {...e,full,name,stem,dir:full.slice(0,-name.length),key:key(stem)};
 });
 const songs=files.filter(f=>/\.(mp3|wav|m4a|aac|ogg|opus|flac|mp4|webm)$/i.test(f.name));
 const images=files.filter(f=>/\.(jpg|jpeg|png|gif|webp|avif|bmp)$/i.test(f.name)&&!/(fondecran|wallpaper|fonddecran)/.test(norm(f.stem)));
 return songs.map(song=>{
   const exact=images.filter(i=>i.key&&i.key===song.key);
   const nearby=images.filter(i=>i.dir===song.dir);
   const cover=exact.find(i=>i.dir===song.dir)||exact[0]||
    (nearby.length===1&&songs.filter(s=>s.dir===song.dir).length===1?nearby[0]:null)||
    nearby.find(i=>/^(cover|front|pochette|albumart)$/i.test(i.stem));
   return {title:song.stem.replace(/_/g,' '),song,cover};
 }).sort((a,b)=>a.title.localeCompare(b.title,'fr',{numeric:true}));
};
if(typeof module!=='undefined')module.exports=AmberPairs;
