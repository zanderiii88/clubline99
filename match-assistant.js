import {boxAttempt,sustainedPressure} from './possession-sim.js?v=1.260.0';
import {labAnchor} from './lab-tactics.js?v=1.260.0';

const active=p=>p.team===0&&!p.bench&&!p.subbedOff&&!p.sentOff&&!p.injuredOff;
const windowSeconds=720;

// Team 0 always attacks towards x=105, regardless of venue.
export function matchObservation(sim,shown=new Set()){
 const half=sim.fullMatch?.half===2?(sim.fullMatch.secondStart??sim.duration-2700):0;
 const elapsed=sim.time-half;
 if(elapsed<360||sim.phase==='ended')return null;
 const plan=sim.teams[0].plan;
 const interval=sim.phase==='half-time';
 const start=interval?0:Math.max(half,sim.time-windowSeconds);
 const recent=sim.events.slice(sim.events.findLastIndex(e=>e.second<start)+1);
 const when=interval?'this half':elapsed>=windowSeconds?'in 12 min':half?'since the break':'so far';
 const late=sim.fullMatch?.half===2&&elapsed>=35*60;
 const margin=sim.score[0]-sim.score[1];
 const lead=late&&margin>0;
 const options=[];
 function offer(id,key,value,action,text){
  if(!shown.has(id)&&plan[key]!==value)options.push({id,key,value,action,text});
 }
 const tiring=sim.players.filter(p=>active(p)&&p.role!=='GK'&&p.energy<65).length;
 if(tiring>=3&&plan.press==='high')
  offer('fatigue','press','normal','Ease the press',tiring+' players below 65% energy. Save their legs.');
 const passes=new Map(recent.filter(e=>e.type==='pass').map(e=>[e.id,e]));
 let split=0,picked=0;
 for(const e of recent){
  const pass=passes.get(e.deliveryEvent);
  if(!pass||e.team!==1)continue;
  if(e.type==='complete'&&pass.team===1&&pass.delivery==='through-ball'&&pass.receiverId===e.receiverId&&pass.end?.x<35)split++;
  if(e.type==='interception'&&pass.team===0&&pass.start?.x<35)picked++;
 }
 if(split>=(interval?3:2)&&!(late&&margin<0))
  offer('split','press','deep','Drop deeper',split+' through balls completed into our third '+when+'. Give them less room behind us.');
 if(picked>=(interval?6:3)&&plan.passing==='short')
  offer('outlet','passing','mixed','Mix passing',picked+' passes out of defence intercepted '+when+'. Vary the outlet.');
 const balls=recent.filter(e=>e.team===1&&['cross','cutback'].includes(e.type)&&e.delivery!=='corner'&&e.start?.x<26&&Math.abs(e.start.y-34)>15&&e.end?.x<=18&&Math.abs(e.end.y-34)<=20);
 if(balls.length>=(interval?7:3)&&sim.players.some(p=>active(p)&&p.role==='FB')){
  const left=balls.filter(e=>e.start.y<34).length;
  const side=left===balls.length?'our left':!left?'our right':'both flanks';
  offer('wide','fullbacks','stay','Hold full-backs',balls.length+' deliveries from '+side+' '+when+'. Keep cover out wide.');
 }
 const shots=recent.filter(e=>e.type==='shot'&&e.team===0);
 if(lead&&margin===1&&plan.tempo==='quick')
  offer('protect','tempo','normal','Slow the tempo','One up with little time left. Take more time on the ball.');
 if(late&&margin<0&&shots.length<2)
  offer('chase','tempo','quick','Raise tempo','Behind with '+(shots.length?'only one shot':'no shots')+' '+when+'. Move it forward sooner.');
 if(!late||margin>=0){
  if(plan.fullbacks!=='stay'&&sustainedPressure(sim,0))
   offer('boxPressure','fullbacks','stay','Hold full-backs','Four shots inside our box in 15 minutes or less. Keep cover back.');
 }
 const blocked=new Set(recent.filter(e=>e.type==='block'&&e.team===1).map(e=>e.shotId));
 const crowded=shots.filter(e=>blocked.has(e.id)).length;
 if(crowded>=3&&crowded*2>=shots.length&&sim.players.some(p=>active(p)&&p.role==='W'))
  offer('traffic','width','wide','Use width',crowded+' of our '+shots.length+' shots blocked '+when+'. Stretch their back line.');
 const distant=shots.filter(e=>e.start&&!boxAttempt(e)&&e.delivery!=='free-kick').length;
 if(!lead&&shots.length>=3&&distant===shots.length&&sim.players.some(p=>active(p)&&p.role==='W'))
  offer('width','width','wide','Use width','All '+shots.length+' shots '+when+' came from outside the box. Stretch them with the wingers.');
 if(interval&&shots.length>=5&&!sim.stats[0].shotsOnTarget&&plan.tempo==='quick')
  offer('accuracy','tempo','normal', 'Ease the tempo',shots.length+' shots, none on target. Give the forwards more time to pick a finish.');
 if(interval&&sim.stats[1].shotsOnTarget>=4&&sim.stats[1].shotsOnTarget>=sim.stats[0].shotsOnTarget+2&&plan.loss==='counterpress')
  offer('regroup','loss','regroup','Regroup',sim.stats[1].shotsOnTarget+' efforts on target against us. Get back into shape when we lose it.');
 const count=recent.filter(e=>e.type==='complete'&&e.team===0&&passes.get(e.deliveryEvent)?.start?.x>52.5).length;
 if(!lead&&count>=8&&!shots.length)
  offer('tempo','tempo','quick','Raise tempo',count+' passes in their half '+when+' without a shot. Move it quicker.');
 const won=new Set(recent.filter(e=>e.type==='complete').map(e=>e.deliveryEvent));
 const long=recent.filter(e=>e.type==='long-ball'&&e.team===0&&e.second<sim.time-5);
 const kept=long.filter(e=>won.has(e.id)).length;
 if(!late&&plan.passing==='direct'&&long.length>=(interval?12:6)&&kept*4<long.length)
  offer('long','passing','mixed','Mix passing','Only '+kept+' of '+long.length+' long balls controlled '+when+'. Try a shorter outlet.');
 const theirPlan=sim.teams[1]?.coach?.mode;
 if(!interval&&margin<0&&theirPlan==='protect'&&shots.length<2&&plan.width!=='wide'&&sim.players.some(p=>active(p)&&p.role==='W'))
  offer('block','width','wide','Use width','Their full-backs are staying back. Stretch them with the wingers.');
 if(!interval&&margin>0&&['urgent','chase'].includes(theirPlan)&&plan.fullbacks==='attack')
  offer('counterRisk','fullbacks','balanced','Check cover','They are pushing forward. Keep a full-back in cover.');
 const priority=['counterRisk','boxPressure','block','traffic','long','split','fatigue','regroup','outlet','chase','protect','accuracy','wide','width','tempo'];
 return options.sort((a,b)=>priority.indexOf(a.id)-priority.indexOf(b.id))[0]??null;
}

export function matchSlot(sim,out){
  const index=(out.slot??out.number)-1;
  const anchor=sim.teams[0].customAnchors?.[index];
  return anchor?({FB:anchor[1]<34?'LB':'RB',W:anchor[1]<34?'LW':'RW'}[out.role]??out.role):labAnchor(sim.teams[0].shape,index)?.[2]??out.role;
}
export function subCondition(sim,p){
 const booked=sim.events.some(e=>e.actorId===p.id&&e.type==='card'&&e.colour==='yellow');
 return [p.injuredOff?'Injured':Math.round(p.energy)+'%',booked?'Booked':''].filter(Boolean).join(' · ');
}
export function subReview(sim,out,sub,roles={}){
 const slot=matchSlot(sim,out),r=roles[sub.rosterId],primary=r?.primary||sub.naturalRole||sub.role;
 const now=['injury','restart','half-time'].includes(sim.phase);
 const fit=primary===slot?'Natural position':r?.cover?.includes(slot)?'Can cover '+slot:r?'Out of position at '+slot:'Check position · '+slot;
 return {slot,now,fit,warning:!!r&&primary!==slot&&!r.cover?.includes(slot),
  off:subCondition(sim,out),on:primary+' · '+subCondition(sim,sub),
  timing:now?'Immediate':'Next stoppage',left:Math.max(0,2-(sim.subsUsed?.[0]||0)-(sim.pendingSubs||[]).filter(q=>q.team===0).length)};
}
export function intervalReview(sim,roles={}){
 const notes=[],queued=(sim.pendingSubs||[]).filter(q=>q.team===0);
 const spare=3-(sim.subsUsed?.[0]||0)-queued.length;
 const bench=sim.players.filter(p=>p.team===0&&p.bench&&!p.played&&!p.sentOff&&!p.injuredOff&&!queued.some(q=>q.incomingId===p.id));
 const assessments=sim.players.filter(active).map(p=>{
  const actions=sim.events.filter(e=>e.actorId===p.id&&e.team===0);
  const goals=actions.filter(e=>e.type==='goal'&&!e.ownGoal).length;
  const assists=sim.events.filter(e=>e.team===0&&e.type==='goal'&&e.assistId===p.id&&!e.ownGoal).length;
  const saves=actions.filter(e=>e.type==='save'&&e.onTarget).length;
  const wins=actions.filter(e=>e.type==='interception'||e.type==='tackle'&&e.outcome==='controlled').length;
  const losses=sim.events.filter(e=>e.team===1&&e.opponentId===p.id&&e.type==='tackle'&&e.outcome==='controlled').length;
  const booked=actions.some(e=>e.type==='card'&&e.colour==='yellow');
  const praise=goals?goals+(goals===1?' goal':' goals'):assists?assists+(assists===1?' assist':' assists'):
   saves>=2?saves+' saves':wins>=3?wins+' recoveries':'';
  const risk=(booked?5:0)+Math.max(0,65-p.energy)*.4+losses;
  const concern=[booked?'booked':'',p.energy<65?Math.round(p.energy)+'% energy':'',losses>=3?losses+' times dispossessed':''].filter(Boolean).join(', ');
  return {p,praise,score:goals*9+assists*6+saves*2+Math.min(5,wins*.5),concern,risk};
 });
 const standout=assessments.filter(a=>a.praise).sort((a,b)=>b.score-a.score)[0];
 if(standout)notes.push('Standout · '+standout.p.name+' · '+standout.praise);
 const concern=assessments.filter(a=>a.concern&&!queued.some(q=>q.outgoingId===a.p.id)).sort((a,b)=>b.risk-a.risk)[0];
 let change=null;
 if(concern){
  const out=concern.p;
  notes.push(out.name+' · '+concern.concern);
  const slot=matchSlot(sim,out);
  if(spare>0&&slot&&out.role!=='GK'&&!out.emergencyKeeper){
   const candidates=bench.filter(q=>{
    const r=roles[q.rosterId];
    return r&&r.primary!=='GK'&&(r.primary===slot||r.cover?.includes(slot))&&q.energy>=70&&q.energy>=(out.energy<65?out.energy+8:out.energy-5);
   });
   const score=q=>q.energy+(roles[q.rosterId].primary===slot?12:0);
   const incoming=candidates.sort((a,b)=>score(b)-score(a))[0];
   if(incoming)change={out:out.id,in:incoming.id,slot,name:incoming.name,replaces:out.name,energy:Math.round(incoming.energy)};
  }
 }
 return {notes,change};
}
export const halfTimePlayerNotes=sim=>intervalReview(sim).notes;
