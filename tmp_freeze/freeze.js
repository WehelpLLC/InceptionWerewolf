const fs=require('fs');
const DB='https://werewolf-favourite-tournament-default-rtdb.firebaseio.com';
const src=fs.readFileSync('index.html','utf8');
const i=src.indexOf('const S4_HONORS=[');const j=src.indexOf('\n];',i)+3;
const H=eval('('+src.slice(i+'const S4_HONORS='.length,j-1)+')');
const get=async p=>{const r=await fetch(`${DB}/${p}.json`);if(!r.ok)throw new Error(p+' '+r.status);return r.json();};
const put=async(p,v)=>{const r=await fetch(`${DB}/${p}.json`,{method:'PUT',body:JSON.stringify(v)});if(!r.ok)throw new Error('PUT '+p+' '+r.status+' '+await r.text());};
(async()=>{
 const mp=await get('tournament/s4/mapPlayers'),rc=await get('tournament/s4/recaps');
 if(!mp||!Object.keys(mp).length)throw new Error('no mapPlayers');
 const hof={};H.forEach(h=>{hof[h.key]={icon:h.icon,name:h.name,who:h.who,crit:h.crit||'',top:!!h.top};});
 await put('archive/s4/mapPlayers',mp);await put('archive/s4/recaps',rc||{});await put('archive/s4/hallOfFame',hof);
 const meta={frozenAt:new Date().toISOString(),mapPlayers:Object.keys(mp).length,recaps:Object.keys(rc||{}).length,hallOfFame:Object.keys(hof).length};
 await put('archive/s4/meta',meta);
 console.log('FROZEN',JSON.stringify(meta));
 const back=await get('archive/s4/meta');console.log('READBACK',JSON.stringify(back));
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
