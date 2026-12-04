const DB='https://werewolf-favourite-tournament-default-rtdb.firebaseio.com';
const get=async p=>{const r=await fetch(`${DB}/${p}.json`);return r.ok?r.json():null;};
const wolf=r=>/狼|石像鬼|恶灵|梦魇|血月|诡术|假面|盗宝|莉娅|莉莉丝|撒加/.test(r||'');
const out={};
const t=await get('tournament/seasons');
out.seasonsMeta=t&&Object.fromEntries(Object.entries(t).map(([k,v])=>[k,{name:v.name||v.title,dataPath:v.dataPath,keys:Object.keys(v)}]));
for(const s of ['s3','s4']){
  const base=await get(`playerProfiles/${s}`);
  if(!base){out[s]=null;continue;}
  const P=base.players||{},M=base.matches||{};
  const ms=Object.values(M);
  const real=ms.filter(m=>!m.exhibition);
  const o={baseKeys:Object.keys(base),players:Object.keys(P).length,matchesAll:ms.length,matches:real.length,exhibition:ms.length-real.length};
  o.matchKeys=ms[0]?Object.keys(ms[0]):[];o.entryKeys=ms[0]&&ms[0].entries&&ms[0].entries[0]?Object.keys(ms[0].entries[0]):[];o.playerKeys=Object.values(P)[0]?Object.keys(Object.values(P)[0]):[];
  const dates=real.map(m=>m.date||m.week||m.time).filter(Boolean).sort();o.firstDate=dates[0];o.lastDate=dates[dates.length-1];
  const tracks={};real.forEach(m=>{const k=m.track||m.table||'?';tracks[k]=(tracks[k]||0)+1;});o.tracks=tracks;
  let wolfWin=0,goodWin=0;const boards={};const weeks={};
  real.forEach(m=>{const w=(m.entries||[]).filter(e=>e.result==='win');if(w.length){wolf(w[0].role)||w.some(e=>wolf(e.role))?wolfWin++:goodWin++;}
    const b=m.board||m.template||m.boardName||'?';boards[b]=(boards[b]||0)+1;const wk=m.week||m.date||'?';weeks[wk]=(weeks[wk]||0)+1;});
  o.wolfWin=wolfWin;o.goodWin=goodWin;o.boards=Object.entries(boards).sort((a,b)=>b[1]-a[1]).slice(0,15);o.weeks=Object.entries(weeks).sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
  const st={};
  real.forEach(m=>(m.entries||[]).forEach(e=>{const id=String(e.playerId);const x=st[id]||(st[id]={g:0,w:0,s:0,wg:0,ww:0});x.g++;if(e.result==='win')x.w++;x.s+=Number(e.total||0);if(wolf(e.role)){x.wg++;if(e.result==='win')x.ww++;}}));
  const nm=id=>(P[id]&&P[id].name)||Object.values(P).find(p=>String(p.id)===id)?.name||id;
  const rows=Object.entries(st).map(([id,x])=>({n:nm(id),g:x.g,w:x.w,s:+x.s.toFixed(1),wg:x.wg,ww:x.ww}));
  o.activePlayers=rows.length;o.playerGames=rows.reduce((a,x)=>a+x.g,0);
  o.topScore=[...rows].sort((a,b)=>b.s-a.s).slice(0,15);
  o.topWinRate=rows.filter(x=>x.g>=8).sort((a,b)=>b.w/b.g-a.w/a.g).slice(0,8).map(x=>({...x,r:Math.round(x.w/x.g*100)}));
  o.topGames=[...rows].sort((a,b)=>b.g-a.g).slice(0,8);
  o.topWolf=rows.filter(x=>x.wg>=5).sort((a,b)=>b.ww/b.wg-a.ww/a.wg).slice(0,5).map(x=>({...x,r:Math.round(x.ww/x.wg*100)}));
  const jc={};real.forEach(m=>(m.judges||[]).forEach(j=>{const n=nm(String(j));jc[n]=(jc[n]||0)+1;}));
  o.judges=Object.entries(jc).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const roles={};real.forEach(m=>(m.entries||[]).forEach(e=>{if(e.role){const x=roles[e.role]||(roles[e.role]={g:0,w:0});x.g++;if(e.result==='win')x.w++;}}));
  o.roles=Object.entries(roles).filter(([,x])=>x.g>=15).map(([r,x])=>[r,x.g,Math.round(x.w/x.g*100)]).sort((a,b)=>b[2]-a[2]).slice(0,10);
  out[s]=o;
}
const hof=await get('tournament/hallOfFame');out.hof=hof?JSON.stringify(hof).slice(0,1500):null;
const rec=await get('tournament/recaps');out.recaps=rec?Object.keys(rec).length:0;
const fo=await get('tournament/feedOrders');out.feed=fo?Object.keys(fo).length:0;
console.log('AGG_START\n'+JSON.stringify(out)+'\nAGG_END');
