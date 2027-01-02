import {clubPayroll as payroll} from './wage-planning.js?v=1.116.0';
import {formationSlots} from './formations.js?v=1.100.0';
import {assignSquad} from './squad-selection.js?v=1.87.0';
import {suitsRole} from './recruitment.js?v=1.93.0';
import {playerValue} from './transfer-search.js?v=1.93.0';
import {termsDemand} from './negotiations.js?v=1.90.0';

const owner=(c,p)=>c.owners?.[p.id]||p.clubId;
const active=(c,p)=>!c.players?.[p.id]?.retired&&!c.players?.[p.id]?.academyOnly;
const effective=(p,pos)=>pos===p.primary?p.overall:p.positions?.[pos]||0;
const thousand=n=>Math.floor(Math.max(0,n)/1000)*1000;
export function clubTransferFunds(c,league,id){const saved=c.aiBudgets?.[id];return Number.isFinite(saved)?saved:league.clubs.find(x=>x.id===id)?.budget||0;}
// A transfer ledger, not simulated weekly AI accounts. Protect four enlarged
// payrolls, but do not invent future income or replenish funds on reload.
export function settleClubFee(c,league,from,to,fee){
 if(!Number.isFinite(fee)||fee<0||from===to)return;
 c.aiBudgets??={};
 if(from!==c.clubId&&league.clubs.some(x=>x.id===from))c.aiBudgets[from]=clubTransferFunds(c,league,from)+fee;
 if(to!==c.clubId&&league.clubs.some(x=>x.id===to))c.aiBudgets[to]=clubTransferFunds(c,league,to)-fee;
}

function lineup(pool,slots){const picks=assignSquad([...pool].sort((a,b)=>a.id.localeCompare(b.id)),slots,(p,pos)=>suitsRole(p,pos)?10000+effective(p,pos):-1e6),byId=new Map(pool.map(p=>[p.id,p]));return {filled:picks.filter(Boolean).length,quality:picks.reduce((n,id,i)=>n+(id?effective(byId.get(id),slots[i]):0),0)};}
// Larger 1998 reserve cohorts still need space for senior recruitment.
export function recruitmentLimit(c,id){
 if(c.openingEdition===7&&/^C(4[5-9]|5[0-9]|6[0-8])$/.test(id))return 28;
 if([6,7].includes(c.openingEdition)&&/^C(2[1-9]|3[0-9]|4[0-4])$/.test(id))return 29;
 if(c.openingEdition===5&&/^C(21|22|25)$/.test(id))return 29;
 if([4,5,6,7].includes(c.openingEdition)&&/^SC(1[2-9]|20)$/.test(id))return 27;
 if([3,4,5,6,7].includes(c.openingEdition)&&/^(SC0[1-6]|SC11|EU001|EU05[1-3])$/.test(id))return 30;
 if([2,3,4,5,6,7].includes(c.openingEdition)&&/^C(0[1-9]|1[0-9]|20)$/.test(id))return 30;
 if(c.openingEdition!==1)return 26;
 return ({C02:29,C06:29,C09:30,C12:30,C13:30,C14:30})[id]||26;
}
export function buyerAssessment(c,league,p,buyerId,fee=0,candidates=league.players){
 const buyer=league.clubs.find(x=>x.id===buyerId),no=reason=>({interested:false,acceptable:false,reason,maxFee:0,openingFee:0});
 if(!buyer||buyerId===c.clubId||!p||owner(c,p)===buyerId)return no('The player is no longer a transfer target for this club.');
 if(!active(c,p)||p.academy||(c.players?.[p.id]?.retirementAfterSeason||Infinity)<=c.season||c.players?.[p.id]?.unregistered||c.loans?.[p.id]||c.futureTransfers?.some(t=>t.id===p.id&&t.status==='agreed'))return no('The player is unavailable for a permanent transfer.');
 const registered=candidates.filter(x=>owner(c,x)===buyerId&&active(c,x)&&!c.players?.[x.id]?.unregistered);
 if(registered.length>=recruitmentLimit(c,buyerId))return no('The buying club has reached its recruitment squad limit.');
 const leaving=x=>(c.players?.[x.id]?.retirementAfterSeason||Infinity)<=c.season||c.futureTransfers?.some(t=>t.id===x.id&&t.status==='agreed'&&t.to!==buyerId);
 const pool=registered.filter(x=>!x.academy&&!c.loans?.[x.id]&&!leaving(x)),slots=formationSlots(buyer.formation),before=lineup(pool,slots),after=lineup([...pool,p],slots),gain=after.quality-before.quality;
 let role=null,depth=false;
 for(const pos of [...new Set(slots)]){if(!suitsRole(p,pos))continue;const need=slots.filter(x=>x===pos).length,peers=pool.filter(x=>suitsRole(x,pos)).sort((a,b)=>effective(b,pos)-effective(a,pos)),reference=peers[Math.min(need,peers.length)-1];if(peers.length<=need&&effective(p,pos)>=Math.max(40,(reference?effective(reference,pos):0)-8)){depth=true;role??=pos;}}
 const upgrade=after.filled>before.filled||gain>=3;
 if(!upgrade&&!depth)return no('The club already has sufficient options of this standard in its formation.');
 role??=slots.find(pos=>suitsRole(p,pos));
 const reason=after.filled>before.filled?'The player fills a formation shortage.':upgrade?'The player improves the club’s strongest formation.':'The player adds cover in '+role+'.';
 const wage=termsDemand({...c,clubId:buyerId},league,p,3,undefined,'signing'),reserve=4*(payroll(c,league,buyerId)+wage),funds=clubTransferFunds(c,league,buyerId),value=playerValue(p),maxFee=thousand(Math.min(value*(upgrade?1.2:1.05),funds-reserve));
 if(maxFee<1000&&!p.freeAgent||funds<reserve)return no('The club cannot protect four weekly payrolls after this signing.');
 if(!p.freeAgent&&maxFee<value*.75)return no('The player is beyond the club’s realistic transfer spending range.');
 const openingFee=p.freeAgent?0:Math.min(maxFee,Math.max(1000,thousand(value*((c.transferList||[]).includes(p.id)?1:.9))));
 const acceptable=Number.isFinite(fee)&&fee>=0&&fee<=maxFee;
 return {interested:true,acceptable,reason:acceptable?reason:'The fee exceeds the club’s current valuation or wage-reserve limit.',role,upgrade,wage,reserve,funds,maxFee,openingFee};
}
// Recruitment preferences break ties only after the existing financial and squad checks.
export function recruitmentFit(c,team,p){
 const m=c.managerWorld?.people?.[c.managerWorld.jobs?.[team.id]];
 const style=m?.style||team.style;
 const role={Direct:['ST','CB','LW','RW'],Possession:['DM','CM','AM'],Counter:['ST','LW','RW','LB','RB'],'High press':['ST','CM','DM','LW','RW']}[style]||[];
 const known=!!m?.history?.some(h=>h.clubId===owner(c,p)&&(!p.birthDate||Number(h.to.slice(0,4))-Number(p.birthDate.slice(0,4))>=16)&&!(c.transferHistory||[]).some(d=>d.id===p.id&&d.to===h.clubId&&d.date>h.to));
 const fits=role.includes(p.primary);
 return {bonus:(known?5:0)+(fits?3:0)+(style==='High press'&&p.age<25?1:0),reason:known?'Their manager previously worked at this club.':fits?'Fits their '+style.toLowerCase()+' system.':''};
}
const openBid=o=>!o.incoming&&['new','counter','pending'].includes(o.status);
const level=t=>((t?.attack||65)+(t?.defence||65))/2;
const nextDate=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
function submitBids(c,league,p,ids){
 if(!p||owner(c,p)!==c.clubId||c.offers.some(o=>o.id===p.id&&openBid(o)))return;
 const state=c.players?.[p.id],seller=league.clubs.find(t=>t.id===c.clubId);
 const bids=[];
 for(const id of ids){
  const t=league.clubs.find(x=>x.id===id);
  if(!t)continue;
  const a=buyerAssessment(c,league,p,id);
  if(!a.interested)continue;
  const fee=bids.length?Math.min(a.maxFee,Math.max(a.openingFee,Math.round(bids[0].fee*1.06/1000)*1000)):a.openingFee;
  if(!fee||fee>a.maxFee)continue;
  const pull=!!state?.ambitious&&level(t)>=level(seller)+6&&a.upgrade;
  const fit=recruitmentFit(c,t,p);
  const offer={id:p.id,clubId:id,fee,status:'new',feedback:a.reason,detail:fit.reason,pull,submitted:c.date};
  bids.push(offer);
  c.offers.push(offer);
  c.news.push({date:c.date,kind:'offer',playerId:p.id,clubId:c.clubId,buyerId:id,text:t.name+(bids.length>1?' enter the bidding for ':' bid for ')+p.name+' at £'+fee.toLocaleString('en-GB')+'. '+(pull?'The player is keen to talk.':fit.reason||a.reason)});
 }
 if(!bids.length)c.news.push({date:c.date,kind:'transfer',clubId:c.clubId,playerId:p.id,text:'Interest in '+p.name+' has cooled. No bid followed.'});
}
export function declineBid(c,league,o){
 if(!o||!['new','counter'].includes(o.status))return;
 o.status='rejected';
 const state=c.players?.[o.id],p=league.players.find(x=>x.id===o.id);
 if(!o.pull||o.incoming||!state||!p||owner(c,p)!==c.clubId||state.lastBlockedBid===o.submitted)return;
 state.lastBlockedBid=o.submitted;
 state.happiness=Math.max(0,(state.happiness??70)-5);
 state.reason='Disappointed that the club turned down a move.';
 if(state.happiness<35&&!state.request)state.request='transfer';
 c.news.push({date:c.date,kind:'transfer',clubId:c.clubId,playerId:p.id,text:p.name+' is disappointed at the rejected bid. Happiness '+state.happiness+'/100.'+(state.request==='transfer'?' Wants a transfer.':'')});
}
export function transferOfferDay(c,league,random=Math.random,generate=true){
 for(const o of (c.offers||[]).filter(x=>!x.incoming&&x.status==='pending')){
  const p=league.players.find(x=>x.id===o.id),assessment=p&&owner(c,p)===c.clubId?buyerAssessment(c,league,p,o.clubId,o.fee):null;
  o.status=assessment?.acceptable?'new':'rejected';o.feedback=assessment?.reason||'The player is no longer available from your club.';
  c.news.push({date:c.date,kind:'offer',playerId:o.id,clubId:c.clubId,buyerId:o.clubId,counterReply:o.status==='new'?'accepted':'declined',text:`${league.clubs.find(x=>x.id===o.clubId)?.name||'Buying club'} ${o.status==='new'?'accepted':'declined'} your counter proposal for ${p?.name||'the player'} (£${o.fee.toLocaleString('en-GB')}). ${o.feedback}`});
 }
 const lead=c.marketLead;
 if(lead){
  if(!Array.isArray(lead.buyers)||!/^\d{4}-\d{2}-\d{2}$/.test(lead.due)||!Number.isFinite(Date.parse(lead.due))||lead.clubId!==c.clubId||lead.season!==c.season){delete c.marketLead;}
  else if(c.date>=lead.due){
   delete c.marketLead;
   if(c.date<=nextDate(lead.due,5)){
    const subject=league.players.find(p=>p.id===lead.id);
    // Keep the follow-up if the career was loaded between a rumour and the bid.
    if(subject&&owner(c,subject)===c.clubId){
     for(const id of lead.buyers.slice(0,2))noteInterest(c,subject,c.clubId,id,'transfer',nextDate(lead.due,-2));
    }
    submitBids(c,league,subject,lead.buyers);
   }
   return;
  }else return;
 }
 if(!generate||random()>=(c.managementMode==='streamlined'?.025:.10)||c.offers.some(openBid))return;
 const candidates=league.players.filter(p=>owner(c,p)===c.clubId&&active(c,p)&&!p.academy&&!(c.players?.[p.id]?.retainedUntil>c.date)&&!c.players?.[p.id]?.unregistered&&!c.loans?.[p.id]&&!c.futureTransfers?.some(t=>t.id===p.id&&t.status==='agreed')&&!c.offers.some(o=>o.id===p.id&&(openBid(o)||o.submitted&&nextDate(o.submitted,30)>c.date)));
 if(!candidates.length)return;
 const start=Math.floor(random()*candidates.length);
 // Only these players affect a buyer's XI, wage comparisons and loan shares.
 const rosters=new Map(league.clubs.map(t=>[t.id,[]]));
 for(const q of league.players){
  const team=owner(c,q),parent=c.loans?.[q.id]?.parent;
  rosters.get(team)?.push(q);
  if(parent&&parent!==team)rosters.get(parent)?.push(q);
 }
 // Limit background work on a calendar tick.
 for(let n=0;n<Math.min(candidates.length,3);n++){
  const p=candidates[(start+n)%candidates.length];
  const buyers=league.clubs.filter(b=>b.id!==c.clubId).map(b=>({b,a:buyerAssessment(c,{clubs:league.clubs,players:rosters.get(b.id)},p,b.id)})).filter(x=>x.a.interested)
   .map(({b,a})=>({b,score:recruitmentFit(c,b,p).bonus+(a.upgrade?4:0)+random()*5})).sort((a,b)=>b.score-a.score);
  if(!buyers.length)continue;
  const shortlist=buyers.slice(0,buyers.length>1&&random()<.42?2:1);
  const ids=shortlist.map(x=>x.b.id);
  if(!c.managerWorld){submitBids(c,league,p,ids);return;}
  c.marketLead={id:p.id,clubId:c.clubId,season:c.season,buyers:ids,due:nextDate(c.date,2)};
  for(const id of ids)noteInterest(c,p,c.clubId,id,"transfer");
  const fit=recruitmentFit(c,shortlist[0].b,p);
  const link=fit.reason?' '+shortlist[0].b.name+' · '+fit.reason:'';
  const names=shortlist.map(x=>x.b.name).join(' and ');
  c.news.push({date:c.date,kind:'transfer',clubId:c.clubId,playerId:p.id,text:'Transfer rumour · '+names+' tracking '+p.name+'. No offer yet.'+link});
  return;
 }
}

// Store only club/player IDs. A change of display names also updates old stories.
export function noteInterest(c,p,from,to,kind,date=c.date){
 const old=Array.isArray(c.pressLinks)?c.pressLinks:[];
 if(old.some(x=>x?.id===p.id&&x.from===from&&x.to===to&&x.date>=nextDate(c.date,-21)))return;
 const angle=c.players?.[p.id]?.request==='transfer'?'request':c.transferList?.includes(p.id)?'listed':
  recruitmentFit(c,{id:to},p).reason.startsWith('Fits')?'fit':'';
 c.pressLinks=[{id:p.id,from,to,kind,angle,date},...old].slice(0,32);
 return true;
}
export function pressStories(c,league){
 const clubs=new Set(league.clubs.map(t=>t.id)),rows=[],seen=new Set(),hot=new Set(c.hotList||[]);
 const tips=Array.isArray(c.pressLinks)?c.pressLinks.slice(0,32):[];
 // A save from before the column existed may already have an unresolved story.
 const lead=c.marketLead;
 if(lead?.clubId===c.clubId&&Array.isArray(lead.buyers)&&Number.isFinite(Date.parse(lead.due))&&lead.due>=c.date){
  for(const to of lead.buyers.slice(0,2)){
   if(!tips.some(x=>x?.id===lead.id&&x.to===to&&x.from===c.clubId&&x.date===nextDate(lead.due,-2)))
    tips.unshift({id:lead.id,from:c.clubId,to,date:nextDate(lead.due,-2),kind:'transfer'});
  }
 }
 const cutoff=nextDate(c.date,-30),active=nextDate(c.date,-10);
 for(const link of tips){
  if(!link||!clubs.has(link.to)||!(link.from==='FREE'||clubs.has(link.from))||
   !/^\d{4}-\d\d-\d\d$/.test(link.date)||link.date<cutoff||link.date>c.date)continue;
  const p=league.players.find(x=>x.id===link.id);
  if(!p||seen.has(p.id)||c.players?.[p.id]?.retired)continue;
  const links=tips.filter(x=>x?.id===p.id&&x.date===link.date&&x.from===link.from&&clubs.has(x.to));
  const buyers=[...new Set(links.map(x=>x.to))];
  const deal=c.transferHistory?.find(d=>d.id===p.id&&d.date>=link.date&&d.from===link.from);
  const loan=c.loans?.[p.id],dest=deal?.to||loan?.to||owner(c,p);
  const watched=hot.has(p.id);
  const ours=buyers.includes(c.clubId)||link.from===c.clubId||dest===c.clubId;
  const bids=link.from===c.clubId?(c.offers||[]).filter(o=>o.id===p.id&&!o.incoming&&buyers.includes(o.clubId)&&o.submitted>=link.date):[];
  const live=bids.filter(openBid);
  const summer=c.futureTransfers?.find(t=>t.id===p.id&&t.status==='agreed'&&t.from===link.from);
  const pending=c.summerTalks?.some(t=>t.id===p.id&&t.from===link.from);
  const status=summer?'Summer deal agreed':pending?'In talks':link.retained&&dest===link.from?'Renewed':dest==='FREE'&&dest!==link.from?'Released':dest!==link.from?(buyers.includes(dest)?(loan&&!deal?'Loan agreed':'Signed'):'Moved elsewhere'):
   live.length?'Bid in':bids.length&&bids.every(o=>o.status==='rejected')?'Rejected':
   link.date<active||link.from===c.clubId&&c.marketLead?.id!==p.id?'Gone quiet':'Linked';
  seen.add(p.id);
  const updated=deal?.date||loan?.start||live[0]?.submitted||link.date;
  const priority=(ours?8:watched?4:0)+(live.length?3:status==='Linked'?2:status==='Gone quiet'?0:1);
  rows.push({...link,p,buyers,dest,status,fee:deal?.fee,live:live.map(o=>o.clubId),ours,watched,priority,updated});
 }
 return rows.sort((a,b)=>b.priority-a.priority||b.updated.localeCompare(a.updated));
}
