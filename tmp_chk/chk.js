const U='https://werewolf-favourite-tournament-default-rtdb.firebaseio.com/playerProfiles/s4/players.json';
(async()=>{
  const d=await (await fetch(U)).json()||{};
  const rows=Object.values(d).filter(p=>p&&p.name);
  const hit=rows.filter(p=>/罗|亮|luo|liang|lou|leo/i.test(p.name)||/罗亮|luoliang/i.test(String(p.prevName||'')));
  console.log('CAND',JSON.stringify(hit.map(p=>({name:p.name,prev:p.prevName||null}))));
})();
