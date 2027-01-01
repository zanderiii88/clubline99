import {backgroundDay} from './background.js?v=1.254.0';
import {transferFee} from './transfer-search.js?v=1.93.0';
import {assignSquad} from './squad-selection.js?v=1.87.0';
import {commitTerms,validTerms} from './negotiations.js?v=1.90.0';
import {recruitmentLimit,noteInterest,recruitmentFit,buyerAssessment,clubTransferFunds,settleClubFee} from './transfer-interest.js?v=1.254.0';
import {sellerAssessment} from './seller-assessment.js?v=1.101.0';
import {contractStatus} from './contracts.js?v=1.90.0';
import {formationSlots} from './formations.js?v=1.100.0';
import {suitsRole} from './recruitment.js?v=1.93.0';
import {divisionOf} from './divisions.js?v=1.93.0';
import {clubPayroll} from './wage-planning.js?v=1.116.0';
import {hash} from './player-attributes.js?v=1.74.0';
import {registerNumber,startLoan} from './loans.js?v=1.254.0';
import {recordTransfer} from './transfer-history.js?v=1.194.1';

const owner = (c,p) => c.owners[p.id] || p.clubId;
const divisionAppeal = {premier:4,first:1,second:-2,'scot-premier':3,'scot-first':0};
// Recent finishes carry less weight each year. A promoted side already
// benefits from its new division so avoid counting promotion twice.
export function recentStanding(c,id){
 let gain=0;
 for(const [i,h] of (c.divisionHistory||[]).slice(-3).reverse().entries()){
  const division=h.membership?.[id],rows=h.tables?.[division];
  if(!Array.isArray(rows)||rows.length<2)continue;
  const rank=rows.findIndex(row=>row.id===id);if(rank<0)continue;
  const finish=1-2*rank/(rows.length-1);
  gain+=(finish*2+(rank===0?1:0))*[1,.55,.25][i];
 }
 return Math.max(-4,Math.min(4,gain));
}
const prestige = (c,club) => ((club.attack || 65) + (club.defence || 65)) / 2 +
 Math.min(8, Math.log2(Math.max(1,(club.capacity || 5000) / 5000)) * 2) +
 (divisionAppeal[divisionOf(c,club.id)] ?? 0)+recentStanding(c,club.id);
const marketRegion = club => !club.country || ['England','Scotland','Wales'].includes(club.country) ? 'Britain' : club.country;
const ability = (p,role) => p.primary === role ? p.overall : p.positions[role] || 0;

function strongest(club,pool){
 return assignSquad(pool,formationSlots(club.formation),
   (p,pos)=>suitsRole(p,pos)?10000+ability(p,pos):-1e6);
}
// Stable preferences across reloads. Existing ambition and requests take priority.
function preference(c,p){
 const state=c.players[p.id]||{};
 if(state.request || (state.happiness??70)<45)return 'minutes';
 if(state.ambitious)return 'ambition';
 return ['minutes','settled','balanced','balanced'][hash(p.id+':career')%4];
}

export function playerCharacter(c,p){
 const temperament=['Patient','Driven','Even-tempered','Even-tempered'][hash(p.id+':temper')%4];
 const motive=preference(c,p);
 return {temperament,motive,priority:({minutes:'Regular football',ambition:'Club standing',settled:'Security',balanced:'Role and wages'})[motive]};
}
export function selectionResponse(c,p,role,delta,starts,played,history){
 const {temperament}=playerCharacter(c,p);
 if(starts&&history.endsWith('---'))return delta+(temperament==='Driven'?2:1);
 if(delta>=0||role==='Fringe'||played>=45)return delta;
 if(temperament==='Patient'&&!history.endsWith('--'))return delta+1;
 if(temperament==='Driven'&&history.endsWith('--'))return delta-1;
 return delta;
}
export function offerYears(p,starts){
 return p.age>=34?1:p.age>=31?2:starts&&p.age<=23?4:starts||p.age<=25?3:2;
}
export function bidAppeal(motive,standing,starts,kind,years,wageRatio){
 return standing*(motive==='ambition'?1.4:.7)+(starts?(motive==='minutes'?16:9):0)
  +Math.min(8,(motive==='balanced'?5:3)*wageRatio)
  +(kind==='loan'?0:2)+(motive==='settled'?2*years:0);
}
function squadNeeds(club, pool, standing) {
 const slots = formationSlots(club.formation);
 return [...new Set(slots)].map(role => {
  const starters = slots.filter(slot => slot === role).length;
  const options = pool.filter(p => suitsRole(p,role)).map(p => ability(p,role)).sort((a,b) => b-a);
  return {role, starters, options, reference:options[starters-1] ?? options.at(-1) ?? (standing-11)};
 });
}

function playingTime(p, needs) {
 let best;
 for (const {role, starters, options, reference} of needs) {
  if (!suitsRole(p,role)) continue;
  const rating = ability(p,role), gain = rating - reference;
  const vacancy = options.length < starters;
  const starter = vacancy || gain >= -2;
  const thin = options.length <= starters;
  if (rating < reference-8 || (!thin && gain < -2)) continue;
  const score = (vacancy ? 16 : thin ? 9 : 0) + Math.min(15,gain) + (starter ? 5 : 0);
  if (!best || score > best.score) best = {starter, thin, score};
 }
 return best;
}

function marketTarget(c, p, from, buyer, pools, needs, standings, summer, short) {
 const opportunity = playingTime(p,needs);
 if (!opportunity) return null;
 const state = c.players[p.id] || {};
 const standing = standings.get(buyer.id);
 const prestigeGain = standing - (standings.get(from?.id) ?? standing);
 const sellerPool = pools.get(from?.id) || [];
 const fringe = !!from && !p.freeAgent && !needs.regulars.has(p.id);
 const motive=preference(c,p);
 const wantsMinutes = fringe || state.request || (state.happiness ?? 70) < 45;
 const listed = c.transferList?.includes(p.id);
 const shortDeal = short.has(p.id);
 const motivation = opportunity.starter ? 5 : 0;
 const settled=motive==='settled'&&!fringe&&!listed&&!shortDeal;
 const destinationScore = motivation - (settled?5:0) + Math.max(-12,Math.min(12,prestigeGain)) *
  (motive==='ambition' ? 1.2 : .8) + (wantsMinutes && opportunity.starter ? 8 : 0);

 if (p.freeAgent) {
  if(state.releasedBy===buyer.id&&Date.parse(c.date)-Date.parse(state.releasedOn)<100*86400000)return null;
  if (p.overall < standing-15 || (state.ambitious && !opportunity.starter)) return null;
  return {kind:'free', score:opportunity.score + motivation + 3};
 }
 if (!from || sellerPool.length <= 19) return null;
 if (sellerPool.length>20 && p.age <= 24 && p.primary !== 'GK' && fringe && opportunity.starter &&
     prestigeGain <= 7 && prestigeGain >= -24 && state.request !== 'transfer' && marketRegion(from) === marketRegion(buyer)) {
  return {kind:'loan', score:opportunity.score + 8 + (p.potential > p.overall ? 4 : 0)};
 }
 if (!summer && c.date.slice(5,7) > '03') return null;
 if (destinationScore < 3 || (prestigeGain < -9 && (!wantsMinutes || !opportunity.starter))) return null;
 const keyPlayer = sellerPool.filter(x => x.overall > p.overall).length < 5;
 if (keyPlayer && !shortDeal && !listed && prestigeGain < 10) return null;
 const local = marketRegion(from) === marketRegion(buyer);
 return {kind:'transfer',score:opportunity.score + destinationScore + (listed || shortDeal ? 8 : 0) + (local ? 3 : 0)};
}

export function worldTransferDay(c, league) {
 backgroundDay(c,league);
 const month = Number(c.date.slice(5,7)), day = Number(c.date.slice(8));
 const summer = month >= 7 && month <= 9;
 const busy = summer || month === 1;
 // Recruitment tapers after March. The 1998–99 market allows in-season moves;
 // these dates space out the simulation, rather than imposing a modern window.
 const quiet = month >= 4 && month <= 6;
 const days = busy ? [3,8,13,18,23,28] : quiet ? [3,18] : [3,13,23];
 const dealLimit = busy ? 6 : quiet ? 1 : 3;
 if (!days.includes(day) || c.worldMarketDate === c.date) return;
 c.worldMarketDate = c.date;
 const clubs = new Map(league.clubs.map(club => [club.id,club]));
 const standings = new Map(league.clubs.map(club => [club.id,prestige(c,club)]));
 const inSeason = new Set((c.schedule || []).flatMap(round => round.fixtures.flatMap(f => [f.home,f.away])));
 // League clubs recruit throughout their campaign. Cup-only opponents need
 // a remaining competitive fixture to offer a new signing playing time.
 const activeBuyers = new Set();
 for(const g of c.background?.groups||[])if(g.round<g.total)for(const id of Object.keys(g.rows)){
  activeBuyers.add(id);inSeason.add(id);
 }
 for (const round of c.schedule || []) {
  for (const fixture of round.fixtures) {
   if (fixture.friendly) continue;
   if (fixture.kind === 'league' || (round.date >= c.date && fixture.homeGoals === null)) {
    activeBuyers.add(fixture.home);
    activeBuyers.add(fixture.away);
   }
  }
 }
 // Each club trades at most once per pass. Keep all owned players for
 // assessments, including unregistered players, separately from active squads.
 const pools = new Map(), owned = new Map();
 for (const p of league.players) {
  const state = c.players[p.id], id = owner(c,p);
  if (!owned.has(id)) owned.set(id,[]);
  owned.get(id).push(p);
  if (p.freeAgent || p.academy || state?.retired || state?.unregistered || state?.academyOnly) continue;
  if (!pools.has(id)) pools.set(id,[]);
  pools.get(id).push(p);
 }
 const future = new Set((c.futureTransfers || []).filter(deal => deal.status === 'agreed').map(deal => deal.id));
 const july=Date.UTC(Number(c.date.slice(0,4))-(month<7?1:0),6,1);
 const cutoff = Math.min(july-1,Date.parse(c.date)-100*86400000);
 const moved = new Set((c.transferHistory || []).filter(deal => Date.parse(deal.date) > cutoff).map(deal => deal.id));
 const targets = league.players.filter(p => {
  const state = c.players[p.id], from = owner(c,p);
  return from !== c.clubId && !p.academy && !state?.retired && !state?.unregistered &&
   !state?.academyOnly && !(state?.injuryDays > 28) && (state?.retirementAfterSeason || Infinity) > c.season &&
   !c.loans?.[p.id] && !future.has(p.id) && !moved.has(p.id) &&
   (p.freeAgent || (pools.get(from)?.length || 0) > 18);
 });
 // Keep expensive repeated calendar and fee calculations outside the buyer loop.
 const prices=new Map(targets.map(p=>[p.id,transferFee(p,c)]));
 const short=new Set(targets.filter(p=>contractStatus(c,p).days<=183).map(p=>p.id));
 const buyers = league.clubs.filter(club => club.id !== c.clubId && activeBuyers.has(club.id) && pools.has(club.id))
  .map(club => ({club, order:hash(club.id+':buyer:'+c.date)})).sort((a,b) => a.order-b.order);
 const regulars=new Set();
 for(const [id,pool] of pools){
  if(clubs.has(id))for(const pid of strongest(clubs.get(id),pool))if(pid)regulars.add(pid);
 }
 const queues=[];
 const traded = new Set();
 let completed = 0;
 // Reserve scouting time for the playable divisions as the pool expands.
 const domestic=buyers.filter(x=>c.divisions?.[x.club.id]),others=buyers.filter(x=>!c.divisions?.[x.club.id]);
 const ordered=[];
 while(domestic.length||others.length)ordered.push(...domestic.splice(0,2),...others.splice(0,2));
 for (const {club} of ordered.slice(0,busy ? 24 : 16)) {
  if (traded.has(club.id) || pools.get(club.id).length >= recruitmentLimit(c,club.id)) continue;
  const standing = standings.get(club.id), needs = squadNeeds(club,pools.get(club.id),standing);
  needs.regulars=regulars;
  const available=clubTransferFunds(c,league,club.id)-4*clubPayroll(c,league,club.id);
  if(available<=0)continue;
  const options = targets.flatMap(p => {
   const from = owner(c,p);
   if (from === club.id || traded.has(from) || Math.abs(p.overall-standing) > 26) return [];
   const target = marketTarget(c,p,clubs.get(from),club,pools,needs,standings,summer,short);
   if (!target || (target.kind==="transfer"&&prices.get(p.id)>available) || (target.kind === 'loan' && (!inSeason.has(club.id) || !inSeason.has(from)))) return [];
   return [{...target,p,from,score:target.score + recruitmentFit(c,club,p).bonus + hash(p.id+':target:'+c.date)%8}];
  }).sort((a,b) => b.score-a.score || a.p.id.localeCompare(b.p.id));
  queues.push({club,standing,options:options.slice(0,14)});
  if(queues.length>=dealLimit+3)break;
 }
 // Each club submits its best feasible approach. Resolve competing approaches
 // together, then let unsuccessful clubs work down their shortlist.
 // Retain genuine shortlist candidates without changing bids or consuming randomness.
 const tips=queues.map(({club,options})=>({club,options:options.slice(0,4)}));
 while(completed<dealLimit){
  const bids=new Map();
  for(const {club,standing,options} of queues){
   if(traded.has(club.id))continue;
   while(options.length){
    const {p,from,kind}=options.shift();
    if(traded.has(from)||owner(c,p)!==from)continue;
    const starts=strongest(club,[...pools.get(club.id),p]).includes(p.id);
    const motive=preference(c,p);
    if(!starts&&(kind==='loan'||motive==='minutes'||regulars.has(p.id)))continue;
    const seller=sellerAssessment(c,{clubs:league.clubs,players:owned.get(from)||[]},p,club.id);
    if(seller.blocked)continue;
    const fee=seller.askingPrice;
    let buyer,terms,loan;
    if(kind==='loan'){
    if([1,2,3,4].includes(c.openingEdition)){
     const parent=pools.get(from);
     // Don't loan away the last natural substitute for a starting position.
     const need=formationSlots(clubs.get(from).formation).filter(pos=>pos===p.primary).length;
     const cover=parent.filter(q=>q.id!==p.id&&!(c.players[q.id]?.injuryDays>0)&&
      (q.primary===p.primary||q.positions?.[p.primary]>=.75*q.overall));
     if(cover.length<=need||Object.values(c.loans||{}).filter(l=>l.parent===from).length>=4)continue;
    }
    const end = `${Number(c.date.slice(0,4)) + (month >= 7 ? 1 : 0)}-06-30`;
    const contribution = 50, incoming = Object.values(c.loans || {}).filter(l => l.to === club.id);
    if (Date.parse(end)-Date.parse(c.date) < 60*86400000 || incoming.length >= 2 ||
        clubTransferFunds(c,league,club.id) < 4*(clubPayroll(c,league,club.id)+p.wage*contribution/100)) continue;
    loan={end,contribution};
    }else{
     buyer=buyerAssessment(c,league,p,club.id,fee,owned.get(club.id));
     terms={wage:buyer.wage,years:offerYears(p,starts)};
     if(!buyer.acceptable||!validTerms(terms))continue;
    }
    const appeal=bidAppeal(motive,standing,starts,kind,terms?.years||0,(terms?.wage||p.wage||1)/Math.max(1,p.wage||1));
    const prior=bids.get(p.id);
    if(prior)prior.contested=true;
    if(!prior||appeal>prior.appeal)bids.set(p.id,{contested:!!prior,starts,club,standing,p,from,kind,fee,buyer,terms,loan,appeal});
    break;
   }
  }
  if(!bids.size)break;
  for(const {starts,club,standing,p,from,kind,fee,buyer,terms,loan,contested} of bids.values()){
   if(traded.has(club.id)||traded.has(from))continue;
   if(kind==='loan'){
    startLoan(c,p,from,club.id,{parentNumber:p.number,...loan,recall:false,role:'First-team competition',strength:Math.round(standing),background:true});
    c.news.push({date:c.date,kind:'world-transfer',playerId:p.id,clubId:club.id,text:`${p.name} joins ${club.name} on loan from ${clubs.get(from).name} for first-team opportunities.`});
   }else{
    settleClubFee(c,league,from,club.id,fee);
    c.owners[p.id] = club.id;
    if (p.freeAgent) {
     p.freeAgent = false;
     c.playerChanges ??= {};
     c.playerChanges[p.id] = {...c.playerChanges[p.id],freeAgent:false};
     const generated = c.generatedPlayers?.find(x => x.id === p.id);
     if (generated) generated.freeAgent = false;
    }
    commitTerms(c,p,terms);
    if (c.transferList) c.transferList = c.transferList.filter(id => id !== p.id);
    if (c.players[p.id]) c.players[p.id].request = null;
    recordTransfer(c,p.id,from,club.id,fee);
    c.news.push({date:c.date,kind:'world-transfer',important:p.overall>=78||fee>=5000000,playerId:p.id,clubId:club.id,text:`${p.name} joins ${club.name} ${kind === 'free' ? 'as a free agent' : 'from '+clubs.get(from).name+' for £'+fee.toLocaleString('en-GB')} under contract until June ${c.contracts[p.id].end.slice(0,4)}. ${starts?'In line to start.':'Adds cover.'} ${contested?"Chose them over another offer.":buyer.reason}`});
   }
   registerNumber(c,league,p,club.id);
   traded.add(club.id);
   if (from !== 'FREE') traded.add(from);
   if (++completed >= dealLimit) break;
  }
 }

 // Pick stories after business closes. Only the reader's feed is personalised.
 const covered=new Set(),reported=new Set(),hot=new Set(c.hotList||[]);
 const sameDivision=id=>!!c.divisions?.[id]&&c.divisions[id]===c.divisions[c.clubId];
 const stories=tips.flatMap(({club,options})=>traded.has(club.id)?[]:
  options.flatMap(({p,from,kind},rank)=>{
   if(owner(c,p)!==from||c.loans?.[p.id])return [];
   const weight=(hot.has(p.id)?20:0)+(sameDivision(club.id)||sameDivision(from)?6:0)-rank;
   return [{club,p,from,kind,weight}];
  })).sort((a,b)=>b.weight-a.weight);
 for(const {club,p,from,kind} of stories){
  if(covered.has(p.id)||reported.has(club.id))continue;
  if(!noteInterest(c,p,from,club.id,kind))continue;
  covered.add(p.id);reported.add(club.id);
  if(covered.size===3)break;
 }
}
