import {domesticClub} from './divisions.js?v=1.93.0';
import {hash} from './player-attributes.js?v=1.74.0';
import {recordLoanMinutes} from './loans.js?v=1.221.0';
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
export const ranked=g=>Object.values(g.rows).sort((a,b)=>b.pts-a.pts||b.gf-b.ga-a.gf+a.ga||b.gf-a.gf||a.id.localeCompare(b.id));
function setup(c,l){
 const clubs=l.clubs.filter(t=>!domesticClub(t.id)),sets=new Map(),groups=[];
 for(const t of clubs){const k=t.country||'Other';if(!sets.has(k))sets.set(k,[]);sets.get(k).push(t)}
 const small=[];
 function add(name,teams){
  const ids=teams.map(t=>t.id),rows={};
  for(const id of ids)rows[id]={id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};
  if(ids.length%2)ids.push(null);
  const cycle=ids.length-1;
  groups.push({name,ids,rows,round:0,total:2*cycle*Math.max(1,Math.round(32/(2*cycle)))});
 }
 for(const [name,teams] of sets){
  if(name==='Scotland'){
   teams.sort((a,b)=>b.attack+b.defence-a.attack-a.defence);
   const old=c.background?.groups?.filter(g=>g.name.startsWith('Scotland '));
   if(old?.length===2&&old.every(g=>g.round===g.total)){
    const a=ranked(old[0]),b=ranked(old[1]),order=[...a.slice(0,-2),...b.slice(0,2),...a.slice(-2),...b.slice(2)].map(x=>x.id);
    teams.sort((x,y)=>order.indexOf(x.id)-order.indexOf(y.id));
   }
   add('Scotland A',teams.slice(0,18));add('Scotland B',teams.slice(18));
  }else if(teams.length<4)small.push(...teams);else add(name,teams);
 }
 if(small.length>18){add('European pool A',small.slice(0,12));add('European pool B',small.slice(12))}else if(small.length>=2)add('European pool',small);
 return {started:c.date,season:c.season,groups,last:'',leaders:{},finished:false};
}
function pick(pool,rng){
 const order=pool.map(p=>({p,k:p.overall+rng()*9})).sort((a,b)=>b.k-a.k).map(x=>x.p);
 const xi=[];
 for(const [roles,n] of [[['GK'],1],[['LB','CB','RB','LWB','RWB'],4],[['ST','CF'],2]]){
  xi.push(...order.filter(p=>roles.includes(p.primary)).slice(0,n));
 }
 for(const p of order)if(xi.length<11&&!xi.includes(p)&&p.primary!=='GK')xi.push(p);
 return xi;
}
function bStart(c,g){return Math.floor((Date.parse(c.background.started)-Date.parse(c.seasonStart))/86400000*g.total/266);}
function game(c,g,a,b,pools,teams){
 let seed=hash([c.season,c.clSeed,g.round,a,b].join(':'));
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ids=[a,b],sides=ids.map(id=>pick(pools.get(id)||[],rng));
 const power=sides.map((xi,i)=>{const t=teams.get(ids[i]);return .45*(t.attack+t.defence)/2+.55*(xi.length?xi.reduce((n,p)=>n+p.overall,0)/xi.length:t.attack)});
 const means=[1.48,1.12].map((x,i)=>cap(x*Math.exp((power[i]-power[1-i])*.035),.28,3.5));
 const scores=means.map(x=>{let n=0,q=rng();while(q>Math.exp(-x)&&n<9){n++;q*=rng()}return n});
 ids.forEach((id,i)=>{
  const row=g.rows[id],gf=scores[i],ga=scores[1-i],points=gf>ga?3:gf===ga?1:0;
  row.p++;row.gf+=gf;row.ga+=ga;row.pts+=points;row[points===3?'w':points?'d':'l']++;
  if(g.round<bStart(c,g))return;
  const w=c.managerWorld,m=w?.people[w.jobs[id]];
  if(m){
   for(const r of [m.record,m.jobRecord]){r.played++;r.gf+=gf;r.ga+=ga;r[points===3?'won':points?'drawn':'lost']++}
   m.recent.push({points,expected:cap(1.35+(.15*(1-2*i))+(power[i]-power[1-i])*.035,.55,2.25)});m.recent=m.recent.slice(-10);
  }
  const xi=sides[i],out=xi.filter(p=>p.primary!=='GK'),bag=out.flatMap(p=>Array(['ST','CF'].includes(p.primary)?7:['CM','AM','LW','RW'].includes(p.primary)?3:1).fill(p));
  const sample=x=>x[Math.floor(rng()*x.length)],goals=[],assists=[];
  for(let j=0;j<gf&&bag.length;j++){const p=sample(bag);goals.push(p);if(rng()<.72)assists.push(sample(out.filter(q=>q!==p)))}
  for(const p of xi){
   const s=c.stats[p.id]??={appearances:0,starts:0,minutes:0,goals:0,assists:0,conceded:0,cleanSheets:0,ratingTotal:0,ratedMinutes:0};
   const n=goals.filter(x=>x===p).length,h=assists.filter(x=>x===p).length,rating=cap(6.25+rng()*.6+n*.8+h*.45+(gf-ga)*.12,4,10);
   s.appearances++;s.starts++;s.minutes+=90;s.goals+=n;s.assists+=h;s.ratingTotal+=90*rating;s.ratedMinutes+=90;
   if(p.primary==='GK'){s.conceded+=ga;if(!ga)s.cleanSheets++}
   const state=c.players[p.id];if(state)state.form=[...(state.form||[]),rating].slice(-5);
   recordLoanMinutes(c,p.id,90,rating);
   if(n){const rec=c.background.leaders[p.id]??={id:p.id,goals:0,group:g.name};rec.goals+=n}
  }
 });
}
export function backgroundDay(c,l){
 if(!c.seasonStart||!c.stats||!c.divisions)return;
 if(c.background?.season!==c.season)c.background=setup(c,l);
 const b=c.background;if(b.last===c.date||b.finished)return;
 b.last=c.date;
 const elapsed=(Date.parse(c.date)-Date.parse(c.seasonStart))/86400000;
 let pools,teams;
 for(const g of b.groups){
  const due=Math.min(g.total,Math.floor(elapsed*g.total/266));
  if(due<=g.round)continue;
  if(!pools){
   teams=new Map(l.clubs.map(t=>[t.id,t]));pools=new Map();
   for(const p of l.players){
    const id=c.owners[p.id]||p.clubId,s=c.players[p.id];
    if(domesticClub(id)||p.freeAgent||s?.retired||s?.unregistered||s?.academyOnly||s?.injuryDays>0)continue;
    if(!pools.has(id))pools.set(id,[]);pools.get(id).push(p);
   }
  }
  while(g.round<due){
   const ids=g.ids;
   for(let j=0;j<ids.length/2;j++){
    const a=ids[j],d=ids.at(-1-j);if(!a||!d)continue;
    const flip=(Math.floor(g.round/(ids.length-1))+(j?j:g.round%(ids.length-1)))%2;
    game(c,g,flip?d:a,flip?a:d,pools,teams);
   }
   ids.splice(1,0,ids.pop());g.round++;
  }
 }
 if(b.groups.every(g=>g.round===g.total)){
  b.finished=true;c.backgroundFinish={};
  for(const g of b.groups)ranked(g).forEach((r,i)=>c.backgroundFinish[r.id]=1-2*i/(Object.keys(g.rows).length-1));
  const winners=b.groups.filter(g=>['Spain','Italy','Germany','Scotland A'].includes(g.name)).map(g=>g.name+' · '+(c.names?.[ranked(g)[0].id]||teams.get(ranked(g)[0].id).name));
  if(winners.length)c.news.push({date:c.date,kind:'world-results',text:'Top of the background tables - '+winners.join(', ')});
 }
}
