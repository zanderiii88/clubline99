import {transferFee} from './transfer-search.js?v=1.93.0';
import {assignSquad} from './squad-selection.js?v=1.87.0';
import {commitTerms,validTerms} from './negotiations.js?v=1.90.0';
import {recruitmentFit,buyerAssessment,clubTransferFunds,settleClubFee} from './transfer-interest.js?v=1.220.0';
import {sellerAssessment} from './seller-assessment.js?v=1.101.0';
import {contractStatus} from './contracts.js?v=1.90.0';
import {formationSlots} from './formations.js?v=1.100.0';
import {suitsRole} from './recruitment.js?v=1.93.0';
import {divisionOf} from './divisions.js?v=1.93.0';
import {clubPayroll} from './wage-planning.js?v=1.116.0';
import {hash} from './player-attributes.js?v=1.74.0';
import {registerNumber,startLoan} from './loans.js?v=1.220.0';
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
 const peers = sellerPool.filter(x => x.primary === p.primary && x.overall >= p.overall+2);
 const starters = from ? formationSlots(from.formation).filter(role => role === p.primary).length : 0;
 const fringe = peers.length >= Math.max(1,starters);
 const wantsMinutes = fringe || state.request || (state.happiness ?? 70) < 45;
 const listed = c.transferList?.includes(p.id);
 const shortDeal = short.has(p.id);
 const motivation = opportunity.starter ? 5 : 0;
 const destinationScore = motivation + Math.max(-12,Math.min(12,prestigeGain)) *
  (state.ambitious ? 1.2 : .8) + (wantsMinutes && opportunity.starter ? 8 : 0);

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
 const month = Number(c.date.slice(5,7)), day = Number(c.date.slice(8));
 const summer = month >= 7 && month <= 9;
 const busy = summer || month === 1;
 // Recruitment tapers after March. The 1998–99 market allows in-season moves;
 // these dates space out the simulation, rather than imposing a modern window.
 const quiet = month >= 4 && month <= 6;
 const days = busy ? [3,8,13,18,23,28] : quiet ? [3,18] : [3,13,23];
 const dealLimit = busy ? 4 : quiet ? 1 : 2;
 if (!days.includes(day) || c.worldMarketDate === c.date) return;
 c.worldMarketDate = c.date;
 const clubs = new Map(league.clubs.map(club => [club.id,club]));
 const standings = new Map(league.clubs.map(club => [club.id,prestige(c,club)]));
 const inSeason = new Set((c.schedule || []).flatMap(round => round.fixtures.flatMap(f => [f.home,f.away])));
 // League clubs recruit throughout their campaign. Cup-only opponents need
 // a remaining competitive fixture to offer a new signing playing time.
 const activeBuyers = new Set();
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
 const cutoff = Date.parse(c.date) - 100*86400000;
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
 const traded = new Set();
 let completed = 0;
 for (const {club} of buyers.slice(0,busy ? 20 : 12)) {
  if (traded.has(club.id) || pools.get(club.id).length >= 26) continue;
  const standing = standings.get(club.id), needs = squadNeeds(club,pools.get(club.id),standing);
  const available=clubTransferFunds(c,league,club.id)-4*clubPayroll(c,league,club.id);
  if(available<=0)continue;
  const options = targets.flatMap(p => {
   const from = owner(c,p);
   if (from === club.id || traded.has(from) || Math.abs(p.overall-standing) > 26) return [];
   const target = marketTarget(c,p,clubs.get(from),club,pools,needs,standings,summer,short);
   if (!target || (target.kind==="transfer"&&prices.get(p.id)>available) || (target.kind === 'loan' && (!inSeason.has(club.id) || !inSeason.has(from)))) return [];
   return [{...target,p,from,score:target.score + recruitmentFit(c,club,p).bonus + hash(p.id+':target:'+c.date)%8}];
  }).sort((a,b) => b.score-a.score || a.p.id.localeCompare(b.p.id));
  for (const {p,from,kind} of options.slice(0,14)) {
   if(kind==='loan'){
    // A spare player should have a genuine path into the borrowing XI.
    const xi=assignSquad([...pools.get(club.id),p],formationSlots(club.formation),
     (q,pos)=>suitsRole(q,pos)?1000+ability(q,pos):-1e6);
    if(!xi.includes(p.id))continue;
   }
   const seller = sellerAssessment(c,{clubs:league.clubs,players:owned.get(from)||[]},p,club.id);
   if (seller.blocked) continue;
   if (kind === 'loan') {
    const end = `${Number(c.date.slice(0,4)) + (month >= 7 ? 1 : 0)}-06-30`;
    const contribution = 50, incoming = Object.values(c.loans || {}).filter(l => l.to === club.id);
    if (Date.parse(end)-Date.parse(c.date) < 60*86400000 || incoming.length >= 2 ||
        clubTransferFunds(c,league,club.id) < 4*(clubPayroll(c,league,club.id)+p.wage*contribution/100)) continue;
    startLoan(c,p,from,club.id,{parentNumber:p.number,end,contribution,recall:false,role:'First-team competition',strength:Math.round(standing),background:true});
    c.news.push({date:c.date,kind:'world-transfer',playerId:p.id,clubId:club.id,text:`${p.name} joins ${club.name} on loan from ${clubs.get(from).name} for first-team opportunities.`});
   } else {
    const fee = seller.askingPrice;
    const buyer = buyerAssessment(c,league,p,club.id,fee,owned.get(club.id)), terms = {wage:buyer.wage,years:3};
    if (!buyer.acceptable || !validTerms(terms)) continue;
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
    c.news.push({date:c.date,kind:'world-transfer',important:p.overall>=78||fee>=5000000,playerId:p.id,clubId:club.id,text:`${p.name} joins ${club.name} ${kind === 'free' ? 'as a free agent' : 'from '+clubs.get(from).name+' for £'+fee.toLocaleString('en-GB')}. ${buyer.reason}`});
   }
   registerNumber(c,league,p,club.id);
   traded.add(club.id);
   if (from !== 'FREE') traded.add(from);
   if (++completed >= dealLimit) return;
   break;
  }
 }
}
