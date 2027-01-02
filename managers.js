import {hash} from './player-attributes.js?v=1.74.0';
import {generatedIdentity} from './nationalities.js?v=1.260.0';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),days=(a,b)=>Math.floor((Date.parse(b)-Date.parse(a))/86400000);
const strength=t=>(t.attack+t.defence)/2;
const emptyRecord=()=>({played:0,won:0,drawn:0,lost:0,gf:0,ga:0});
const monthEnd=d=>new Date(Date.parse(d+'T12:00:00Z')+86400000).toISOString().slice(0,7)!==d.slice(0,7);
function makeManager(c,t,id,date,used){const identity=generatedIdentity(t,id,used),h=hash(id);return {id,name:identity.name,nationality:identity.nationality,fictional:true,birthYear:Number(date.slice(0,4))-(39+h%22),reputation:clamp(Math.round(strength(t)-8+h%12),40,95),formation:t.formation,style:t.style,clubId:t.id,joined:date,record:emptyRecord(),jobRecord:emptyRecord(),recent:[],confidence:65,pressureMonths:0,history:[]};}
export function initialiseManagers(c,league){
 if(c.managerWorld){c.managerReviewState??={anchor:c.date,lastMonth:'',reports:[],monthly:false};return;}
 const w=c.managerWorld={people:{},jobs:{},recorded:{},season:c.season,lastMonth:'',serial:0,events:[]},used=new Set();
 for(const t of league.clubs){const id='M-'+t.id,m=makeManager(c,t,id,c.date,used);if(t.id===c.clubId){m.name=[c.managerProfile?.firstName,c.managerProfile?.surname].filter(Boolean).join(' ')||'You';m.nationality=c.managerProfile?.nationality||'';m.fictional=false;}w.people[id]=m;w.jobs[t.id]=id;}
 c.managerReviewState={anchor:c.date,lastMonth:'',reports:[],monthly:false};
}
export function managerFor(c,id){return c.managerWorld?.people[c.managerWorld.jobs[id]];}
function stat(m,gf,ga,expected){for(const r of [m.record,m.jobRecord]){r.played++;r.gf+=gf;r.ga+=ga;r[gf>ga?'won':gf<ga?'lost':'drawn']++;}m.recent.push({points:gf>ga?3:gf===ga?1:0,expected});m.recent=m.recent.slice(-10);}
export function recordManagerResults(c,league){const w=c.managerWorld;if(w.season!==c.season){w.season=c.season;w.recorded={};}const clubs=new Map(league.clubs.map(t=>[t.id,t]));for(const r of c.schedule){if(r.date>c.date)continue;for(const f of r.fixtures){if(f.friendly||f.homeGoals===null||f.awayGoals===null)continue;const key=[r.date,f.home,f.away,f.competition,f.tie||'',f.leg||0].join(':');if(w.recorded[key])continue;w.recorded[key]=true;for(const id of [f.home,f.away]){const m=managerFor(c,id),other=id===f.home?f.away:f.home;if(!m||r.date<m.joined||!clubs.has(other))continue;const expected=clamp(1.35+(strength(clubs.get(id))-strength(clubs.get(other)))*.035+(f.neutral?0:id===f.home?.15:-.15),.55,2.25);stat(m,id===f.home?f.homeGoals:f.awayGoals,id===f.home?f.awayGoals:f.homeGoals,expected);}}}}
function leave(c,m,reason){m.history.push({clubId:m.clubId,from:m.joined,to:c.date,reason,record:{...m.jobRecord}});m.history=m.history.slice(-12);delete c.managerWorld.jobs[m.clubId];m.clubId=null;}
function hire(c,m,clubId){m.clubId=clubId;m.joined=c.date;m.jobRecord=emptyRecord();m.reviewedGames=0;m.recent=[];m.pressureMonths=0;m.confidence=65;c.managerWorld.jobs[clubId]=m.id;}
export function dismissPlayerManager(c,league,reason="dismissed"){
 const old=managerFor(c,c.clubId),team=league.clubs.find(t=>t.id===c.clubId);
 if(!old||old.fictional||!team)return null;
 leave(c,old,reason);old.lastExit=c.date;
 hire(c,replacement(c,league,team,false),team.id);
 return old.id;
}
export function appointPlayerManager(c,clubId,managerId){
 const returning=c.managerWorld.people[managerId],current=managerFor(c,clubId);
 if(!returning||returning.fictional||returning.clubId||!current?.fictional)return false;
 leave(c,current,'replaced');current.lastExit=c.date;
 hire(c,returning,clubId);
 return true;
}
export function managerMomentum(m){
 const games=(m.recent||[]).slice(-10);
 if(games.length<6)return 0;
 const margin=games.reduce((n,g)=>n+g.points-g.expected,0);
 return Number.isFinite(margin)?clamp(Math.round(margin*.75),-10,10):0;
}
function replacement(c,league,t,allowMove=true){const w=c.managerWorld,eligible=Object.values(w.people).filter(m=>m.fictional&&!m.retired&&m.lastExit!==c.date&&(!m.clubId||allowMove&&(m.clubId!==c.clubId||c.employment?.dismissal)&&days(m.joined,c.date)>=180&&strength(league.clubs.find(x=>x.id===m.clubId))+7<strength(t)&&m.recent.length>=6&&m.recent.reduce((n,x)=>n+x.points,0)/m.recent.length>=1.7));eligible.sort((a,b)=>Math.abs(a.reputation+managerMomentum(a)-strength(t))-Math.abs(b.reputation+managerMomentum(b)-strength(t))||a.id.localeCompare(b.id));let m=eligible[0];if(!m){const used=new Set(Object.values(w.people).map(x=>x.name));m=makeManager(c,t,'M-new-'+(++w.serial),c.date,used);m.clubId=null;w.people[m.id]=m;}return m;}
export function changeManager(c,league,clubId,reason='dismissed',{caretaker=false}={}){if(clubId===c.clubId&&!c.employment?.dismissal)return false;const old=managerFor(c,clubId),t=league.clubs.find(x=>x.id===clubId);if(!old||!t)return false;leave(c,old,reason);old.lastExit=c.date;if(reason==='retired')old.retired=true;const incoming=replacement(c,league,t,!caretaker),from=incoming.clubId;let donorReplacement=null;if(from){leave(c,incoming,'moved');incoming.lastExit=c.date;const donor=league.clubs.find(x=>x.id===from);donorReplacement=replacement(c,league,donor,false);hire(c,donorReplacement,from);}hire(c,incoming,clubId);const names=id=>c.names?.[id]||league.clubs.find(x=>x.id===id)?.name||id;
 const text=`${names(clubId)}: ${old.name} ${reason==='dismissed'?'is dismissed':reason==='retired'?'retires':'steps down'}. ${incoming.name} ${caretaker?'takes caretaker charge':from?'moves from '+names(from):'takes charge'}.${from?' '+donorReplacement.name+' takes over at '+names(from)+'.':''}`;
 c.news.push({date:c.date,kind:'manager-change',clubId,important:true,text});c.managerWorld.events.push({date:c.date,clubId,out:old.id,in:incoming.id,from,reason,caretaker,text});c.managerWorld.events=c.managerWorld.events.slice(-100);return true;}
// A struggling caretaker can be passed over for a proven overachiever.
// Leave active applications, good caretaker runs and quiet summers alone.
function recruitManager(c,league,id,caretaker){
 if(caretaker.recent.length<2||caretaker.recent.some(r=>r.points===3))return false;
 const clubs=new Map(league.clubs.map(t=>[t.id,t]));
 const target=clubs.get(id);
 if(!target)return false;
 const candidates=[];
 for(const m of Object.values(c.managerWorld.people)){
  const donor=clubs.get(m.clubId);
  if(!donor||!m.fictional||m.retired||m.clubId===c.clubId||m.clubId===id||
    days(m.joined,c.date)<180||m.recent.length<8||m.pressureMonths)continue;
  const step=strength(target)-strength(donor);
  if(!(step>=5&&step<=17))continue;
  const surplus=m.recent.reduce((n,r)=>n+r.points-r.expected,0);
  if(surplus>=4&&m.recent.reduce((n,r)=>n+r.points,0)>=m.recent.length*1.6)
   candidates.push({m,donor,score:surplus-Math.abs(step-9)*.5});
 }
 const pick=candidates.sort((a,b)=>b.score-a.score||a.m.id.localeCompare(b.m.id))[0];
 if(!pick)return false;
 const {m,donor}=pick;
 leave(c,caretaker,'caretaker');caretaker.lastExit=c.date;
 leave(c,m,'moved');hire(c,m,id);
 const next=replacement(c,league,donor,false);
 hire(c,next,donor.id);
 const dest=c.names?.[id]||target.name,origin=c.names?.[donor.id]||donor.name;
 const text=dest+' appoint '+m.name+' after a strong run at '+origin+'. '+next.name+' takes over at '+origin+'.';
 c.news.push({date:c.date,kind:'manager-change',clubId:id,text});
 const w=c.managerWorld;
 w.events.push({date:c.date,clubId:id,out:caretaker.id,in:m.id,from:donor.id,reason:'appointed',caretaker:false,text});
 w.events=w.events.slice(-100);
 return true;
}
function settleCaretakers(c,league){
 const w=c.managerWorld;
 for(const event of w.events){
  if(!event.caretaker||event.confirmedOn||days(event.date,c.date)<=21)continue;
  const id=event.clubId,m=managerFor(c,id);
  if(!m||m.id!==event.in||m.joined!==event.date)continue;
  if(c.employment?.dismissal&&c.employment.applications?.some(a=>a.clubId===id&&a.caretakerId===m.id&&['pending','offered'].includes(a.status)))continue;
  event.confirmedOn=c.date;
  if(days(event.date,c.date)>45)continue; // Do not replay old appointments on load.
  if(recruitManager(c,league,id,m))continue;
  const name=c.names?.[id]||league.clubs.find(t=>t.id===id)?.name||id;
  c.news.push({date:c.date,kind:'manager-change',clubId:id,text:name+' have given '+m.name+' the job permanently.'});
 }
}
export function managerDay(c,league){
 initialiseManagers(c,league);recordManagerResults(c,league);
 const w=c.managerWorld,month=c.date.slice(0,7);
 if(w.checkedJobs!==c.date){settleCaretakers(c,league);w.checkedJobs=c.date;}
 if(!monthEnd(c.date)||w.lastMonth===month)return;
 w.lastMonth=month;
 const candidates=[];
 for(const t of league.clubs){
  if(t.id===c.clubId&&!c.employment?.dismissal)continue;
  const m=managerFor(c,t.id),n=m.recent.length,tenure=days(m.joined,c.date);
  const delta=m.recent.reduce((a,r)=>a+r.points-r.expected,0);
  const played=m.jobRecord.played;
  if(m.reviewedGames!==played){
   m.reviewedGames=played;
   m.confidence=Math.round(clamp(65+delta*4,5,95));
   const under=n>=8&&m.confidence<30;
   if(under&&!m.pressureMonths){
    const pts=m.recent.reduce((sum,r)=>sum+r.points,0);
    c.news.push({date:c.date,kind:'manager-change',clubId:t.id,text:(c.names?.[t.id]||t.name)+' board review '+m.name+'’s position after '+pts+' points from '+n+' matches.'});
   }
   m.pressureMonths=under?(m.pressureMonths||0)+1:0;
  }
  const summer=c.date.slice(5,7)==='06',age=Number(c.date.slice(0,4))-m.birthYear;
  let reason=null;
  if(m.pressureMonths>=2&&tenure>=90)reason='dismissed';
  else if(summer&&tenure>=365&&age>=68)reason='retired';
  else if(summer&&tenure>=540&&hash(m.id+month)%12===0)reason='resigned';
  if(reason)candidates.push({id:t.id,manager:m.id,reason,priority:reason==='dismissed'?m.confidence:100});
 }
 let changes=0;
 for(const item of candidates.sort((a,b)=>a.priority-b.priority)){
  if(changes>=3)break;
  if(managerFor(c,item.id)?.id!==item.manager)continue;
  if(changeManager(c,league,item.id,item.reason,{caretaker:true}))changes++;
 }
}
export function pendingBoardReview(c){return c.managerReviewState?.reports.find(r=>!r.read);}
export function boardReviewDay(c,a,{weekly=0}={}){const st=c.managerReviewState;if(!st||!monthEnd(c.date)||st.lastMonth===c.date.slice(0,7))return null;st.lastMonth=c.date.slice(0,7);const months=(Number(c.date.slice(0,4))-Number(st.anchor.slice(0,4)))*12+Number(c.date.slice(5,7))-Number(st.anchor.slice(5,7))+1;
 const pressing=(a.played>=6&&a.board<40)||c.balance<0||a.forecast<0,wasMonthly=st.monthly;st.monthly=pressing;if(months%3!==0&&!pressing&&!wasMonthly)return null;
 const positives=[],improvements=[],priorities=[];
 if(a.played>=4&&a.position<=c.expectations.targetPosition)positives.push(`League position ${a.position} meets our top-${c.expectations.targetPosition} target.`);else if(a.played>=4){improvements.push(`League position ${a.position} is below our top-${c.expectations.targetPosition} target.`);priorities.push('Improve league results and close the gap to the target position.');}
 const recent=c.reports.filter(r=>!r.friendly).slice(-5),points=recent.reduce((n,r)=>n+(r.us>r.them?3:r.us===r.them?1:0),0);if(recent.length>=3){if(points/recent.length>=1.8)positives.push(`Strong recent form: ${recent.filter(r=>r.us>r.them).length} wins in the last ${recent.length} competitive matches.`);else if(points/recent.length<.8){improvements.push(`Only ${recent.filter(r=>r.us>r.them).length} wins in the last ${recent.length} competitive matches.`);priorities.push('Review tactics, condition and cover before the next fixtures.');}}
 if(c.balance>=0&&a.forecast>=0)positives.push('Cash covers the next four weeks of wages and running costs after commercial income.');else{improvements.push(c.balance<0?'The club balance is negative.':'Cash may not cover the next four weeks of wages and running costs after commercial income.');priorities.push('Reduce commitments or raise funds; defer optional spending.');}
 const cups=c.reports.filter(r=>r.kind==='cup'&&r.winner===c.clubId),last=st.reports.at(-1)?.date||st.anchor,progress=cups.filter(r=>r.date>last);if(progress.length)positives.push(`${progress.length} cup win${progress.length===1?'':'s'} since the previous review.`);
 const youthIds=new Set([...(c.developmentIds||[]),...(c.prospects||[]).map(p=>p.id)]),youthApps=[...youthIds].reduce((n,id)=>n+(c.stats[id]?.appearances||0),0);if(youthApps>0)positives.push(`Academy and development players have made ${youthApps} senior appearances this season.`);
 if(!positives.length)positives.push('We will assess progress against the priorities below.');if(!improvements.length)improvements.push('No pressing concerns; maintain the current standards.');if(!priorities.length)priorities.push(`Maintain progress towards a top-${c.expectations.targetPosition} finish and protect the club balance.`);
 const report={id:'board-'+c.date,date:c.date,season:c.season,read:false,monthly:pressing,confidence:a.board,status:a.boardBand.label,urgent:pressing,positives,improvements,priorities,position:a.position,target:c.expectations.targetPosition,played:a.played,points:a.points,balance:c.balance,weekly,forecast:a.forecast};st.reports.push(report);st.reports=st.reports.slice(-24);c.news.push({date:c.date,kind:'board-review',reviewId:report.id,important:pressing,text:`Board review: ${report.status.toLowerCase()}. ${pressing?'Monthly reviews while concerns remain.':wasMonthly?'Concerns have eased; returning to quarterly reviews.':'Your quarterly report is ready.'}`});return report;}
export function validManagerState(c,league){if(c.managerWorld===undefined)return c.managerReviewState===undefined;const w=c.managerWorld,clubs=new Set(league.clubs.map(t=>t.id)),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x));if(!obj(w)||!obj(w.jobs)||!obj(w.people)||!obj(w.recorded)||!Array.isArray(w.events)||w.events.length>100||!Number.isInteger(w.serial))return false;const occupied=new Set();for(const [club,id] of Object.entries(w.jobs)){const m=w.people[id];if(!clubs.has(club)||occupied.has(id)||!m||m.clubId!==club)return false;occupied.add(id);}if(Object.keys(w.jobs).length!==clubs.size)return false;for(const [id,m]of Object.entries(w.people)){if(!obj(m)||m.id!==id||typeof m.name!=='string'||m.name.length>100||typeof m.nationality!=='string'||m.clubId!==null&&!clubs.has(m.clubId)||m.clubId&&w.jobs[m.clubId]!==id||!date(m.joined)||!Number.isFinite(m.birthYear)||!Number.isFinite(m.confidence)||!Array.isArray(m.recent)||m.recent.length>10||!Array.isArray(m.history)||m.history.length>12)return false;for(const r of [m.record,m.jobRecord])if(!obj(r)||!['played','won','drawn','lost','gf','ga'].every(k=>Number.isInteger(r[k])&&r[k]>=0)||r.played!==r.won+r.drawn+r.lost)return false;}const st=c.managerReviewState;if(!obj(st)||!date(st.anchor)||!Array.isArray(st.reports)||st.reports.length>24)return false;const reportIds=new Set();for(const r of st.reports){if(!obj(r)||typeof r.id!=='string'||reportIds.has(r.id)||!date(r.date)||typeof r.read!=='boolean'||typeof r.status!=='string'||!Number.isFinite(r.confidence)||!Number.isFinite(r.balance)||!Number.isFinite(r.weekly)||!['positives','improvements','priorities'].every(k=>Array.isArray(r[k])&&r[k].length<30&&r[k].every(s=>typeof s==='string'&&s.length<1000)))return false;reportIds.add(r.id);}return true;}
