import {contractEnd} from './contracts.js?v=1.90.0';

function state(c){
 if(c.contractDiary?.club!==c.clubId)c.contractDiary={club:c.clubId,seen:{},watch:[],left:[]};
 return c.contractDiary;
}
function own(c,p){
 return !p.freeAgent&&!p.academy&&!c.players?.[p.id]?.retired&&!c.players?.[p.id]?.academyOnly&&
  (c.loans?.[p.id]?.parent||c.owners?.[p.id]||p.clubId)===c.clubId;
}
export function observeDeals(c,league){
 const d=state(c),endYear=Number(c.seasonStart.slice(0,4))+1;
 const watch=[],still=new Set();
 for(const p of league.players){
  if(!own(c,p))continue;
  still.add(p.id);
  const end=contractEnd(c,p);
  if(end<=endYear+'-06-30')watch.push({id:p.id,end,name:p.name});
 }
 for(const item of d.watch){
  if(still.has(item.id)||item.end>c.date||c.players?.[item.id]?.retired)continue;
  const p=league.players.find(x=>x.id===item.id);
  if(!p||c.loans?.[item.id])continue;
  const name=p.name||item.name;
  d.left.push({id:item.id,name,end:item.end});
  c.news.push({date:c.date,kind:'contracts',action:'contracts',text:name+' has left the club. His previous contract ended on '+item.end+'.'});
 }
 d.watch=watch;
 const active=new Set(watch.map(x=>x.id+'|'+x.end));
 for(const key of Object.keys(d.seen))if(!active.has(key.slice(0,key.lastIndexOf('|'))))delete d.seen[key];
}
export function contractNotice(c,pool,finalCheck=false){
 const d=state(c),year=Number(c.seasonStart.slice(0,4))+1;
 let halfway=c.date>=year+'-01-01';
 if(!halfway){
  let played=0,total=0;
  for(const r of c.schedule||[])for(const f of r.fixtures){
   if(f.kind!=='league'||(f.home!==c.clubId&&f.away!==c.clubId))continue;
   total++;if(f.homeGoals!=null&&f.awayGoals!=null)played++;
  }
  halfway=total>0&&played*2>=total;
 }
 const rows=[];
 for(const p of pool){
  if(!own(c,p)||c.loans?.[p.id]||c.players?.[p.id]?.unregistered)continue;
  const end=contractEnd(c,p);
  if(end>year+'-06-30')continue;
  const days=(Date.parse(end)-Date.parse(c.date))/86400000;
  const stage=days<0?3:days<=30||finalCheck?2:halfway?1:0;
  const key=p.id+'|'+end+'|';
  if([stage,stage+1,stage+2,stage+3].some(n=>d.seen[key+n]))continue;
  rows.push({id:p.id,name:p.name,pos:p.primary,end,stage,key:key+stage,days});
 }
 rows.sort((a,b)=>a.end.localeCompare(b.end)||a.name.localeCompare(b.name));
 return rows.length||d.left.length?{rows,left:d.left.slice()}:null;
}
export function acknowledge(c,notice){
 const d=state(c);
 for(const row of notice.rows)d.seen[row.key]=true;
 d.left.splice(0,notice.left.length);
}
