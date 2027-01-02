import {assignSquad} from './squad-selection.js?v=1.87.0';
import {formationSlots} from './formations.js?v=1.100.0';
function vacantRole(pool,slots){
 const xi=assignSquad(pool,slots,(p,pos)=>p.primary===pos?2:p.positions[pos]>=.75*p.overall?1:-1e5);
 return slots[xi.indexOf(null)];
}
function benchNeed(pool,slots){
 // Keep one natural alternative for each attacking berth group.
 const forwards=pool.filter(p=>p.primary==='ST').length;
 if(forwards<Math.max(3,slots.filter(k=>k==='ST').length+1))return 'ST';
 for(const pos of new Set(slots)){
  const needed=slots.filter(k=>k===pos).length;
  if(pool.filter(p=>p.primary===pos||p.positions?.[pos]>=p.overall*.75).length<=needed)return pos;
 }
}
function annualChange(p,date,minutes){
 const seed=hash(p.id+date+':growth'),keeper=p.primary==='GK';
 const room=Math.max(0,p.potential-p.overall);
 if(p.age<=21){
  // Missing minutes in an unplayed league are unknown, not zero.
  const experience=Number.isFinite(minutes)?(minutes>=1500?1:minutes<270?-1:0):0;
  return Math.min(room,Math.max(0,1+seed%3+(seed%2===0?experience:0)));
 }
 if(p.age<=(keeper?27:24))return Math.min(room,seed%3);
 const decline=keeper?35:32;
 if(p.age<decline)return 0;
 return -Math.min(Math.max(0,p.overall-40),1+seed%2+Number(p.age>=decline+3));
}
import {clearTemplateIdentity} from './generated-identities.js?v=1.116.0';
import {initialiseNationalities} from './nationalities.js?v=1.260.0';
import {hash} from './player-attributes.js?v=1.74.0';
const own=(c,p)=>c.owners[p.id]||p.clubId;
const roles=['GK','LB','CB','CB','RB','DM','CM','CM','LW','RW','ST','ST','GK','CB','LB','RB','CM','AM','LW','RW','ST'];
const first=['Adam','Lewis','Rory','Jack','Tom','Daniel','Ben','Ryan','Callum','Jamie','Rhys','Euan','Sam','Aaron','Owen','Alex','Joel','Harry','Cameron','Nathan'];
const last=['Bennett','Radford','Lennox','Murray','Grant','Calder','Harwood','Ashford','Morrow','Keating','Walsh','Reid','Walker','Mercer','Fraser','Clarke','Taylor','Brooks','Devlin','Parker'];
const continentalFirst=['Marco','Luca','Erik','Johan','Nico','Luis','Rafael','Andre','Tomas','Milan','Ivan','Jan','Alex','Stefan','Pavel','Daniel','Bruno','Victor','Emil','Martin'];
const continentalLast=['Moretti','Varela','Lindholm','Santos','Duarte','Ferrer','Berglund','Novak','Kovac','Petrov','Marin','Costa','Almeida','Larsen','Jensen','Muller','Weber','Rossi','Silva','Andersson'];
function persist(c,p){c.playerChanges[p.id]={...(c.playerChanges[p.id]||{}),age:p.age,overall:p.overall,potential:p.potential,positions:{...p.positions}};const g=c.generatedPlayers.find(x=>x.id===p.id);if(g)Object.assign(g,p);}
// Review the expired contracts before creating replacement prospects.
function reviewContracts(c,league,date){
 let renewed=0,released=0;
 const moves=new Set((c.futureTransfers||[]).filter(t=>t.status==='agreed').map(t=>t.id));
 const last=c.divisionHistory?.at(-1);
 const down=new Set(Object.values(last?.relegated||{}).flat());
 const pools=new Map();
 for(const p of league.players){
  const id=own(c,p),s=c.players[p.id];
  if(!s||id===c.clubId||id==='FREE'||p.freeAgent||p.academy||s.academyOnly||s.retired||c.loans?.[p.id]||moves.has(p.id)||s.retirementAfterSeason)continue;
  if(!pools.has(id))pools.set(id,[]);
  pools.get(id).push(p);
 }
 for(const club of league.clubs){
  const pool=pools.get(club.id);if(!pool)continue;
  const slots=formationSlots(club.formation||'4-4-2');
  let active=pool.filter(p=>!c.players[p.id].unregistered);
  const relegated=down.has(club.id);
  const expiry=pool.filter(p=>c.contracts[p.id]?.end<=date).sort((a,b)=>a.overall-b.overall||b.age-a.age);
  const starters=new Set(assignSquad(active,slots,(p,pos)=>p.primary===pos?100+p.overall:p.positions[pos]>=p.overall*.75?100+p.positions[pos]:-1e5));
  for(const p of expiry){
   const rest=active.filter(q=>q.id!==p.id);
   const spare=rest.filter(q=>q.primary===p.primary&&q.overall>=p.overall).length;
   const prospect=p.age<=22&&p.potential>=p.overall+5;
   const minutes=c.stats?.[p.id]?.minutes;
   const fringe=!starters.has(p.id)&&!prospect&&spare>=Math.max(1,slots.filter(k=>k===p.primary).length);
   const expensive=relegated&&p.wage>active.reduce((n,q)=>n+q.wage,0)/Math.max(1,active.length);
   const expendable=minutes==null?p.age>=29||spare>=2:minutes<900;
   const room=rest.length>=21&&rest.filter(q=>q.primary==='GK').length>=2;
   if(c.contracts[p.id]?.stalled||fringe&&(expensive||expendable)&&room&&!vacantRole(rest,slots)){
    active=rest;c.owners[p.id]='FREE';p.freeAgent=true;
    Object.assign(c.players[p.id],{unregistered:false,request:null,releasedBy:club.id,releasedOn:date});
    c.transferList=(c.transferList||[]).filter(id=>id!==p.id);
    c.playerChanges[p.id]={...c.playerChanges[p.id],freeAgent:true};
    const copy=c.generatedPlayers.find(q=>q.id===p.id);if(copy)copy.freeAgent=true;
    released++;
   }else{
    const years=p.age>=33?1:p.age>=29?2:3;
    const raise=starters.has(p.id)&&!relegated?.05:0;
    const wage=raise?Math.ceil(p.wage*(1+raise)/10)*10:p.wage;
    const end=(Number(date.slice(0,4))+years)+'-06-30';
    c.contracts[p.id]={end};Object.assign(p,{wage,contract:years});
    c.playerChanges[p.id]={...c.playerChanges[p.id],wage,contract:years};
    const copy=c.generatedPlayers.find(q=>q.id===p.id);if(copy)Object.assign(copy,{wage,contract:years});
    renewed++;
   }
  }
 }
 return {renewed,released};
}
export function worldRollover(c,league,newStart){
 if(c.worldRolloverDate===newStart)return;c.worldRolloverDate=newStart;c.contracts??={};c.worldHistory??=[];let retired=0,created=0;const used=new Set(league.players.map(p=>p.name));
 for(const p of league.players){const state=c.players[p.id];if(!state||state.retired||state.academyOnly)continue;const foreign=own(c,p)!==c.clubId,threshold=p.primary==='GK'?36:33,roll=(hash(p.id+newStart+':retire')%1000)/1000;
 if(!state.retirementAfterSeason&&!c.loans?.[p.id]&&!c.futureTransfers?.some(t=>t.id===p.id&&t.status==='agreed')&&(p.age>=42||p.age>=threshold&&roll<Math.min(.8,.06+(p.age-threshold)*.10))){state.retired=true;retired++;if(!foreign)c.news.push({date:newStart,kind:'retirement',important:true,text:`${p.name} retires at ${p.age}. Review cover for ${p.primary}.`});continue;}
 if(foreign){const growth=annualChange(p,newStart,c.stats?.[p.id]?.minutes),before=p.overall;
 p.overall+=growth;
 for(const k of Object.keys(p.positions))p.positions[k]=k===p.primary?p.overall:Math.min(p.overall,Math.round(p.positions[k]*p.overall/before));
 persist(c,p);}}
 const {renewed,released}=reviewContracts(c,league,newStart);
 for(const club of league.clubs.filter(x=>x.id!==c.clubId)){const pool=league.players.filter(p=>own(c,p)===club.id&&!c.players[p.id]?.retired&&!c.players[p.id]?.unregistered),template=league.players.find(p=>p.clubId===club.id&&!p.freeAgent);if(!template)continue;const slots=formationSlots(club.formation||'4-4-2');
 const academy=Math.max(1,Math.min(5,Number(club.youth)||2));
 const typicalWage=pool.length?pool.reduce((sum,p)=>sum+(p.wage||0),0)/pool.length:0;
 const taken=new Set(pool.map(p=>Number(p.number)));
 let i=0,needed,cover;
 while(((needed=vacantRole(pool,slots))&&pool.length<30)||((cover=benchNeed(pool,slots))&&pool.length<24)||pool.length<21||pool.filter(p=>p.primary==='GK').length<2){const id=`WORLD-${newStart.slice(0,4)}-${club.id}-${i++}`;if(league.players.some(p=>p.id===id))continue;const missing=roles.filter(pos=>pool.filter(p=>p.primary===pos).length<roles.filter(x=>x===pos).length),primary=pool.filter(p=>p.primary==='GK').length<2?'GK':needed||(pool.length<24&&cover)||missing[0]||roles[hash(id)%roles.length],h=hash(id),age=18+hash(id+":age")%4,overall=Math.max(48,Math.min(78,Math.round((club.attack+club.defence)/2)-14+hash(id+":ability")%12+(hash(id+":breakthrough")%100<2+academy?4:0))),potential=Math.min(93,overall+5+hash(id+":ceiling")%14+Math.round(academy-2.5)),f=club.id.startsWith('EU')?continentalFirst:first,l=club.id.startsWith('EU')?continentalLast:last;let name=f[h%f.length]+' '+l[Math.floor(h/f.length)%l.length],attempt=0;while(used.has(name)){attempt++;name=f[(h+attempt)%f.length]+' '+f[Math.floor((h+attempt)/(f.length*l.length))%f.length][0]+'. '+l[Math.floor((h+attempt)/f.length)%l.length];if(attempt>10000)throw Error('Name pool exhausted');}used.add(name);
 let number=41;while(taken.has(number))number++;taken.add(number);
 const secondary=hash(id+':utility')%3===0?({LB:'LW',RB:'RW',CB:'DM',DM:'CM',CM:'AM',AM:'CM',LW:'RW',RW:'LW',ST:'AM'}[primary]||null):null;
 const p={...structuredClone(template),id,name,age,birthDate:`${Number(newStart.slice(0,4))-age}-02-15`,primary,secondary,overall,potential,positions:Object.fromEntries(Object.keys(template.positions).map(k=>[k,k===primary?overall:Math.round(overall*(k===secondary?.83:.45))])),wage:Math.ceil(Math.max(300,Math.min((overall-48)**2*12,typicalWage?typicalWage*(.5+(overall-48)/50):Infinity))/50)*50,contract:3,fitness:95,number,freeAgent:false,academy:false,generated:true};clearTemplateIdentity(p);league.players.push(p);pool.push(p);c.generatedPlayers.push(structuredClone(p));c.owners[id]=club.id;c.players[id]={fitness:95,form:[],happiness:70,instruction:'Standard',reason:'New senior prospect.'};c.contracts[id]={end:`${Number(newStart.slice(0,4))+3}-06-30`};created++;}}
 initialiseNationalities(c,league);c.worldHistory.push({date:newStart,retired,created,renewed,released});c.worldHistory=c.worldHistory.slice(-20);c.news.push({date:newStart,kind:'world-development',text:`Summer round-up · ${renewed} renewals · ${released} released · ${retired} retired · ${created} promoted from youth teams.`});}
export function youthReadiness(c,league,p){const club=league.clubs.find(x=>x.id===c.clubId),level=Math.min(5,(club?.youth||1)+(c.youthFunding||0)*.5),spread=Math.max(3,Math.round(15-level*2.3)),centre=p.overall+(hash(p.id+':readiness')%5)-2;return {low:Math.max(1,centre-spread),high:Math.min(99,centre+spread),spread,label:centre>=75?'Could compete for a first-team place':centre>=65?'Fringe / reserve level':centre>=55?'Development prospect':'Needs time in the academy'};}
