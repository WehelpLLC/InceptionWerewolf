const U='https://werewolf-favourite-tournament-default-rtdb.firebaseio.com/playerProfiles/s4/players.json';
const want=['乌拉','疯子','Eric','小红帽','罗亮','OK','露鸣','Raymond','贝贝','Dara','岑老师','Evi','Tim'];
const n=s=>String(s||'').trim().toLowerCase();
(async()=>{
  const d=await (await fetch(U)).json()||{};
  const names=Object.values(d).map(p=>p&&p.name).filter(Boolean);
  console.log('S4 players:',names.length);
  for(const w of want){
    const hit=names.filter(x=>n(x)===n(w));
    if(hit.length){console.log('OK   ',w,'->',hit.length,'match');continue;}
    const near=names.filter(x=>n(x).includes(n(w))||n(w).includes(n(x)));
    console.log('MISS ',w,'near:',JSON.stringify(near));
  }
})();
