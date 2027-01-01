import {turningPoint} from './assistant-report.js?v=1.248.0';
import {rivalryHistory,rivalryQuestion} from './rivalry-history.js?v=1.106.0';
import {managerFor} from './managers.js?v=1.221.0';
import {hash} from './player-attributes.js?v=1.74.0';

// Existing transfer-rivalry pairings, shared by recruitment and media.
export const RIVALRIES=[['C01','C18'],['C11','C08'],['C12','C47'],['C14','C21'],['C16','C28'],['C24','C02'],['C15','C07'],['C32','C27'],['C17','C39'],['EU002','EU004'],['EU007','EU009'],['EU001','SC01'],['SC02','SC03'],['SC05','SC11'],['EU051','SC01'],['C09','C12'],['C11','C12'],['C05','C18'],['C19','C54'],['SC13','EU052'],['SC15','SC16'],['SC04','SC18'],['SC06','SC19']];
export const clubRivals=(a,b)=>a!==b&&RIVALRIES.some(pair=>pair.includes(a)&&pair.includes(b));
export const mediaFixtureKey=(season,date,f)=>[season,date,f.home,f.away,f.competition||'league',f.tie||'',f.leg||0].join(':');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
const after=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
export const PERSONALITIES=['measured','fiery','tactical','gracious'];
export const managerPersonality=id=>PERSONALITIES[hash(id+':press-personality')%PERSONALITIES.length];
export function initialiseMedia(c){const s=c.managerMedia??={version:1,enabled:true,events:[],relationships:{},totals:{morale:0,supporters:0},lastCreated:''};s.lastPostCreated??='';return s;}
export const pendingMedia=c=>(c.managerMedia?.events||[]).find(e=>e.status==='pending');
export const relationshipLabel=n=>n>=4?'Respectful':n<=-4?'Strained':n<0?'Wary':n>0?'Cordial':'Neutral';
const fixtureFor=(c,e)=>c.schedule?.flatMap(r=>r.fixtures.map(f=>({date:r.date,...f}))).find(f=>mediaFixtureKey(e.season,f.date,f)===(e.phase==='post'?e.key.slice(0,-5):e.key));

function preQuote(personality,derby,key){
 const quotes={measured:['There is quality on both sides. Preparation and concentration will decide it.','We know what they can do. Our job is to make them work for every chance.'],fiery:['We will not be taking a backward step. They will know they have been in a game.','We are ready for the contest. I expect our players to make that clear.'],tactical:['The spaces between their lines will matter. We have worked on how to use them.','Their shape presents a few questions. We believe we have prepared the answers.'],gracious:['Their manager has done good work. We look forward to testing ourselves against them.','There is plenty to admire about their side. We will need to be at our best.']};
 return (derby?'The supporters know what this fixture means. ':'')+quotes[personality][hash(key+':quote')%2];
}
function postQuote(personality,result){
 const won=result.outcome==='loss',lost=result.outcome==='win';
 const lines={measured:won?'We took our chances. It was a disciplined performance.':lost?'We have things to improve. The result gives us plenty to work on.':'There were good spells for both teams. Neither found the decisive edge.',fiery:won?'Our players stood up when it mattered. They deserve the credit.':lost?'That hurts. We will demand a stronger response next time.':'We wanted the win, but nobody can question our commitment.',tactical:won?'We found the spaces we planned to attack and used them well.':lost?'We did not control the key areas well enough. We need to review that.':'The teams largely cancelled each other out. Clear openings were scarce.',gracious:won?'I am delighted for our players. Credit to the opposition for a hard contest.':lost?'They earned the result. We will learn from it and move forward.':'Both teams contributed to a competitive match. A draw is a fair reflection.'};
 return lines[personality];
}
function managerReply(e,choiceId){
 if(e.phase==='post'&&!e.closeFlag&&choiceId==='confident'){
  if(e.result?.penalties)return e.result.outcome==='win'?'Their lads held their nerve. I want our boys to know how proud I am of them too.':'I agree with him. Nobody should have to shoulder a defeat like that alone.';
  const q=e.question||'';
  if(q.startsWith('What did you ask'))return 'We had a look at him warming up. We still let him get away from us when it mattered.';
  if(q.startsWith('Was there time'))return 'He has been asking me for a chance all week. He has given me a decision to make now.';
  if(q.startsWith('What changed'))return 'We gave them too much of the ball after we went ahead. You could feel the game turning.';
  if(q.startsWith('Where did'))return 'Going behind woke us up. I would rather we started that way.';
  if(q.startsWith('How did you keep'))return 'We were looking at the clock. They were looking for one more chance.';
  if(q.startsWith('What happened'))return 'I told them there was time for one more attack. Credit to the lads for believing it.';
  if(e.derby&&e.result?.outcome==='draw')return 'Both sets of supporters will be telling us how we should have won it.';
  if(e.personality==='gracious'&&e.result?.outcome==='win')return 'He is right to praise them. They earned it today.';
 }

 if(e.grudge&&choiceId==='respect')return 'Of course I will shake hands. We have disagreed before, but that can stay in the past.';
 if(e.grudge&&choiceId==='provoke')return 'I thought we had moved on. Clearly I was wrong.';
 if(e.closeFlag)return choiceId==='confident'?'It was close. We will probably still be arguing about it next week.':null;
 if(e.pressure&&choiceId==='respect')return 'I appreciate that. We all know how quickly a few results can change things.';
 if(e.pressure&&choiceId==='provoke')return 'My players have read those comments. That saves me a team talk.';
 if(!e.personality)return choiceId==='provoke'?'We will let the football do the talking.':choiceId==='respect'?'The respect is mutual. It should be a good contest.':null;
 if(choiceId==='respect')return e.personality==='gracious'?'That is appreciated. There is mutual respect between the two benches.':e.phase==='post'?'I appreciate that. We can assess the football without making it personal.':'The respect is mutual. It should be a good contest.';
 if(choiceId!=='provoke')return null;
 return {measured:'I would rather discuss the football than trade personal remarks.',fiery:'They can say what they like. We will stand up for our team.',tactical:'There is more to discuss in the match than the comments from the other bench.',gracious:'I disagree with that assessment, but I wish them well.'}[e.personality];
}

function postBacking(e){
 const r=e.result.outcome;
 if(!e.question)return null;
 if(e.result.penalties)return r==='win'?'I told them I was proud of the nerve they showed from the spot.':'I told them we lost as a team. Nobody who stepped up should carry that alone.';
 if(e.question.startsWith('What did you ask'))return 'I asked him to find space in the box. He did exactly that.';
 if(e.question.startsWith('Was there time'))return 'Their substitute found a gap. It is my job to help us deal with that.';
 if(e.question.startsWith('What changed'))return 'We kept our heads and started giving the man on the ball more options.';
 if(e.question.startsWith('Where did')||e.question.startsWith('What happened'))return 'We needed to see it out together. I will not single anyone out.';
 if(e.question.startsWith('How did you keep'))return 'They knew one chance could change it. They kept going right to the end.';
 if(e.question.startsWith('Do you regret'))return 'I chose those words. Put the blame on me and leave the players out of it.';
 if(e.question.startsWith('Will you shake'))return 'Of course. We both wanted to win. My players gave everything for me today.';
 if(e.question.startsWith('You said'))return 'The pressure was mine. I still believe in these players and I told them that afterwards.';
 if(e.derby)return r==='win'?'Our supporters will be talking about this all week. The lads gave them that.':r==='loss'?'We know how much this hurts. These players will work to give the supporters a better afternoon.':'They wanted the bragging rights. I hope they saw a side that fought for every ball.';
 return null;
}
export function mediaChoices(e){
 if(e.phase==='post'&&e.closeFlag)return [
  {id:'respect',label:'Agree with the flag',text:'I thought he was just offside. A good spot.',morale:0,supporters:0,relationship:1,risk:false},
  {id:'neutral',label:'Unsighted',text:'I could not tell from the dugout.',morale:0,supporters:0,relationship:0,risk:false},
  {id:'confident',label:'Disagree',text:'He looked level to me. I would have let play go on.',morale:0,supporters:0,relationship:0,risk:false},
  {id:'none',label:'No comment',text:'I have nothing to add.',morale:0,supporters:0,relationship:0,risk:false}
 ];
 if(e.phase==='post'){const result=e.result.outcome;return [
 {id:'respect',label:'Credit the opposition',text:result==='loss'?'They earned that result. Credit to their players and manager.':result==='win'?'They made us work for it. We respect the contest they gave us.':'Both sides worked hard. There was quality in the opposition as well.',morale:0,supporters:0,relationship:2,risk:false},
 {id:'neutral',label:'Keep perspective',text:'We will review the performance carefully and prepare for the next game.',morale:0,supporters:0,relationship:0,risk:false},
 {id:'confident',label:result==='win'?'Praise our players':result==='loss'?'Stand by our players':'Credit our effort',text:postBacking(e)??(result==='win'?'The players deserve the praise. They delivered when it mattered.':result==='loss'?'I stand by this group. We will work together to put things right.':'The effort was there. We will build on the positives.'),morale:1,supporters:0,relationship:0,risk:false},
 {id:'provoke',label:'Criticise the other manager',text:'I disagree with their assessment. They should concentrate on their own team.',morale:0,supporters:e.derby?1:0,relationship:-3,risk:false},
 {id:'none',label:'No comment',text:'I have nothing to add.',morale:0,supporters:0,relationship:0,risk:false}
 ];}return [
 {id:'respect',label:'Show respect',text:e.grudge?'Of course. We can disagree and still shake hands.':e.pressure?'A bad run happens to all of us. They deserve time to put it right.':'They are a good side. We respect the work their manager is doing.',morale:0,supporters:0,relationship:2,risk:false},
 {id:'neutral',label:'Focus on our team',text:'Our preparation is what matters. We will concentrate on our own performance.',morale:0,supporters:0,relationship:0,risk:false},
 {id:'confident',label:'Back our players',text:'I trust this group. We are going there to win.',morale:1,supporters:e.derby?1:0,relationship:0,risk:true},
 {id:'provoke',label:'Challenge the other manager',text:e.grudge?'I will shake hands when I see some respect from the other bench.':e.pressure?'Results speak for themselves. Their supporters have every right to ask questions.':'They have plenty to say. Let us see whether their team can back it up.',morale:1,supporters:1,relationship:-3,risk:true},
 {id:'none',label:'No comment',text:'I have nothing to add.',morale:0,supporters:0,relationship:0,risk:false}
 ];}
function applyReaction(c,morale,supporters){
 const s=initialiseMedia(c),out={morale:0,supporters:0};
 // Cumulative media contribution stays within ±3, independent of other stories.
 if(!c.clubLife)return out;
 for(const [key,field,wanted] of [['morale','morale',morale],['supporters','supporters',supporters]]){
  const allowed=clamp(s.totals[key]+wanted,-3,3)-s.totals[key],before=c.clubLife[field];
  c.clubLife[field]=clamp(before+allowed,0,100);out[key]=c.clubLife[field]-before;s.totals[key]+=out[key];
 }
 return out;
}
export function settleMediaResults(c){
 const s=c.managerMedia;if(!s)return;
 for(const e of s.events){
  if(e.phase==='post')continue;
  if(e.status==='pending'){const f=fixtureFor(c,e);if(f&&f.homeGoals!==null){e.status='expired';e.expiryReason='The match has been played.';}continue;}
  if(e.status!=='responded'||e.settled)continue;
  const f=fixtureFor(c,e);if(!f||f.homeGoals===null||f.awayGoals===null)continue;
  e.settled=true;const us=f.home===e.clubId?f.homeGoals:f.awayGoals,them=f.home===e.clubId?f.awayGoals:f.homeGoals;
  const risk=mediaChoices(e).find(x=>x.id===e.choice)?.risk;
  const lost=us<them||us===them&&f.penalties&&f.winner&&f.winner!==e.clubId;
  const changes=risk&&lost?applyReaction(c,e.choice==='provoke'?-2:-1,e.derby||e.choice==='provoke'?-1:0):{morale:0,supporters:0};
  e.followUp={date:c.date,...changes,text:risk&&lost?'The defeat puts your pre-match confidence under scrutiny.':'The result brings no further direct media effect.'};
  if(risk)c.news.push({date:c.date,kind:'manager-media',mediaKey:e.key,clubId:c.clubId,text:`Press follow-up: ${e.followUp.text} Club morale ${changes.morale>=0?'+':''}${changes.morale}; community goodwill ${changes.supporters>=0?'+':''}${changes.supporters}.`});
 }
}
export function refreshMedia(c,league){
 const s=initialiseMedia(c);settleMediaResults(c);
 for(const e of s.events.filter(e=>e.status==='pending')){
  const f=fixtureFor(c,e),m=managerFor(c,e.opponentId);
  const closed=e.phase==='post'?c.date>e.deadline:!f||f.homeGoals!==null||e.matchDate<c.date||m?.id!==e.managerId;
  if(!s.enabled||e.season!==c.season||closed){e.status='expired';e.expiryReason=!s.enabled?'Press questions disabled.':e.phase!=='post'&&m?.id!==e.managerId?'The opposing manager has changed.':'The response window has closed.';}
 }
 return s;
}
export function mediaDay(c,league){
 const s=refreshMedia(c,league);
 if(!s.enabled||pendingMedia(c))return null;
 const next=c.schedule.flatMap(r=>r.fixtures.map(f=>({date:r.date,...f}))).filter(f=>!f.friendly&&f.homeGoals===null&&[f.home,f.away].includes(c.clubId)&&f.date>=c.date).sort((a,b)=>a.date.localeCompare(b.date))[0];
 // Do not queue an interview behind a matchday that is already opening.
 if(!next||days(c.date,next.date)<1||days(c.date,next.date)>3)return null;
 const opponentId=next.home===c.clubId?next.away:next.home,manager=managerFor(c,opponentId);if(!manager)return null;
 const key=mediaFixtureKey(c.season,next.date,next),derby=clubRivals(c.clubId,opponentId);
 if(s.events.some(e=>e.key===key)||s.lastCreated&&days(s.lastCreated,c.date)<(derby||c.employment?.spells?.some(x=>x.clubId===opponentId)||Math.abs(s.relationships[manager.id]||0)>=4?7:21))return null;
 const relation=s.relationships[manager.id]||0,type=Math.abs(relation)>=4||hash(key)%2===0?'comment':'question';
 const history=rivalryHistory(c,opponentId,manager.id,next.date);
 const personality=managerPersonality(manager.id),quote=type==='question'?null:relation<=-4?'There has been enough talk from their side. They still have to face us on the pitch.':relation>=4?'We have had our battles, but I respect the way they go about the job. That will count for nothing once the whistle goes.':preQuote(personality,derby,key);
 const e={key,date:c.date,matchDate:next.date,season:c.season,clubId:c.clubId,opponentId,managerId:manager.id,managerName:manager.name,personality,context:history.text,question:rivalryQuestion(history,derby),derby,type,quote:quote&&history.lastChoice==='provoke'?'I remember the comments at our previous meeting. '+quote:quote,status:'pending',deferred:false,choice:null,changes:null,reply:null,responseDate:null,followUp:null,settled:false};
 // Let previous exchanges take precedence over general press questions.
 const former=c.employment?.spells?.some(spell=>spell.clubId===opponentId);
 const oldBoss=manager.history?.some(spell=>spell.clubId===c.clubId);
 if(relation<=-4){
   e.question=history.lastChoice==='provoke'?'You challenged this manager last time. Will you shake hands before kick-off?':'There is history between the two dugouts. Will you shake hands before kick-off?';
   e.grudge=true;
  }
 const appointment=(c.managerWorld.events||[]).findLast(x=>x.clubId===opponentId&&x.in===manager.id);
 if(!history.lastChoice&&Math.abs(relation)<4){
  if(former){
   e.type='comment';e.quote='They know this dressing room well. A few of our lads have a point to prove.';
   e.question=derby?'How do you expect your former supporters to react to the switch to their rivals?':'What will it feel like to face your old players?';
  }else if(oldBoss){
   e.type='comment';e.quote='I know what makes that team tick. We have worked together before.';
   e.question='Does their manager know too much about your side?';
  }else if(closeMeetings(c,opponentId,next.date)){
   e.type='comment';e.quote='There has been very little between us the last two times. One mistake could settle it.';
   e.question='Their manager expects another tight game. Do you agree?';
  }else if(manager.pressureMonths>0){
   e.type='comment';e.pressure=true;
   e.quote='I know what is being said about my job. The dressing room is still behind me.';
   e.question='Is the criticism of their manager fair?';
  }else if(appointment&&days(appointment.date,c.date)<=28){
   e.type='question';e.quote=null;
   e.question=appointment.caretaker&&!appointment.confirmedOn?'Does facing a caretaker make this side harder to prepare for?':'What do you expect to change under their new manager?';
  }
 }
 s.events.push(e);s.events=s.events.slice(-80);s.lastCreated=c.date;
 c.news.push({date:c.date,kind:'manager-media',mediaKey:key,clubId:c.clubId,text:`${derby?'Rivalry match: ':''}${type==='comment'?manager.name+' has spoken before your meeting. The press want your response.':'The press ask for your view of '+manager.name+' ahead of your next match.'}`});return e;
}
function pressCallback(pre,manager,result,derby){
 const {outcome,penalties,us,them}=result;
 const same=pre?.managerId===manager.id&&pre.status==='responded';
 if(penalties&&outcome!=='draw')return {quote:outcome==='win'?'We took them all the way. It hurts to go out on kicks.':'You can practise penalties all week. It still takes nerve to step up.',question:'What did you say to the players after the shoot-out?'};
 if(same&&pre.choice==='provoke')return {
  quote:outcome==='loss'?'They asked us to prove it on the pitch. I think we have.':outcome==='win'?'I did not care for the build-up, but they deserved the result.':'All that talk and neither of us could find a winner.',
  question:outcome==='loss'?'Do you regret challenging their manager before kick-off?':'Will you shake hands and put the comments behind you?'};
 if(same&&pre.choice==='confident')return {question:outcome==='win'?'You backed your players to win. How did they repay that faith?':outcome==='loss'?'You said you expected to win. Did that put extra pressure on your players?':'You came for a win. Are you happy with a draw?'};
 if(derby)return {question:outcome==='win'?'What will this win mean to the supporters when they get to work on Monday?':outcome==='loss'?'What would you say to the supporters after losing to your rivals?':'How do you think the supporters will take that derby draw?'};
 if(Math.abs(us-them)>=3)return {question:outcome==='win'?'Did you expect to win by that margin?':'How will you lift the dressing room after a defeat like that?'};
 return {};
}
export function postMatchMedia(c,league,report){
 const s=initialiseMedia(c);if(!s.enabled||report.friendly||report.date!==c.date||![report.homeId,report.awayId].includes(c.clubId)||pendingMedia(c))return null;
 const f=c.schedule.find(r=>r.date===report.date)?.fixtures.find(f=>f.home===report.homeId&&f.away===report.awayId&&f.competition===report.competition);
 if(!f||f.homeGoals===null||f.awayGoals===null)return null;
 const base=mediaFixtureKey(c.season,report.date,f),key=base+':post',pre=s.events.find(e=>e.key===base),derby=clubRivals(c.clubId,report.opponent);
 if(s.events.some(e=>e.key===key)||pre?.choice==='none'||s.lastPostCreated&&days(s.lastPostCreated,c.date)<7)return null;
 const flag=Math.abs(report.us-report.them)<=1&&report.events?.findLast(x=>x.closeFlag&&x.type==='offside'&&x.minute>=65);
 const former=c.employment?.spells?.some(spell=>spell.clubId===report.opponent);
 if(!flag&&!former&&!derby&&!(pre?.status==='responded'&&['respect','confident','provoke'].includes(pre.choice))&&!(Math.abs(report.us-report.them)>=3&&(!s.lastPostCreated||days(s.lastPostCreated,c.date)>=14)))return null;
 const manager=managerFor(c,report.opponent);if(!manager)return null;
 const outcome=report.us>report.them?'win':report.us<report.them?'loss':report.penalties&&report.winner?(report.winner===c.clubId?'win':'loss'):'draw',result={us:report.us,them:report.them,outcome,penalties:!!report.penalties},personality=managerPersonality(manager.id);
 const callback=pressCallback(pre,manager,result,derby);
 const point=turningPoint(report,c.clubId);
 if(point&&!result.penalties&&!former&&!['confident','provoke'].includes(pre?.choice)){
  const ours=point.ours;
  callback.question=point.type==='bench'?(ours?'What did you ask the substitute to change?':'Was there time to adjust when they made the change?'):
   point.type==='comeback'?(ours?'What changed after you went behind?':'Where did the lead slip away?'):
   ours?'How did you keep your players believing so late on?':'What happened in those final minutes?';
 }
 if(flag){
  callback.quote=flag.team===c.clubId?'It looked level from some angles. I can understand why the flag went up.':'I thought our lad timed the run perfectly. That was a big call.';
  callback.question='That offside decision ('+flag.minute+' min) looked tight. Did the linesman get it right?';
 }else if(former&&!callback.question)callback.question='Did facing your old club make that result feel different?';
 const e={key,phase:'post',closeFlag:!!flag,date:c.date,matchDate:report.date,deadline:after(c.date,2),season:c.season,clubId:c.clubId,opponentId:report.opponent,managerId:manager.id,managerName:manager.name,personality,derby,type:'comment',quote:callback.quote||postQuote(personality,result),question:callback.question,result,status:'pending',deferred:false,choice:null,changes:null,reply:null,responseDate:null,followUp:null,settled:false};
 s.events.push(e);s.events=s.events.slice(-80);s.lastPostCreated=c.date;
 c.news.push({date:c.date,kind:'manager-media',mediaKey:key,clubId:c.clubId,text:`After the ${outcome==='win'?'win':outcome==='loss'?'defeat':'draw'}: ${manager.name} has spoken. The press ask for your assessment.`});return e;
}
export function respondMedia(c,key,choiceId){
 const s=c.managerMedia,e=s?.events.find(e=>e.key===key),option=e&&mediaChoices(e).find(x=>x.id===choiceId),f=e&&fixtureFor(c,e);
 if(!e||e.status!=='pending'||!option)return {error:'This press question is no longer awaiting a response.'};
 const closed=e.phase==='post'?c.date>e.deadline:!f||f.homeGoals!==null||e.matchDate<c.date||managerFor(c,e.opponentId)?.id!==e.managerId;
 if(!s.enabled||e.season!==c.season||closed)return {error:'This response window has closed. Return to the club and advance time.'};
 const reaction=applyReaction(c,option.morale,option.supporters),before=s.relationships[e.managerId]||0,after=clamp(before+option.relationship,-10,10);s.relationships[e.managerId]=after;
 e.choice=option.id;e.status='responded';e.responseDate=c.date;e.changes={...reaction,relationship:after-before};
 e.reply=managerReply(e,choiceId);
 if(e.phase==='post'){e.settled=true;e.followUp={date:c.date,morale:0,supporters:0,text:'Your response is recorded. There is no further media reaction pending.'};}
 c.news.push({date:c.date,kind:'manager-media',mediaKey:e.key,clubId:c.clubId,text:`Your press response: ${option.text} Club morale ${reaction.morale>=0?'+':''}${reaction.morale}; community goodwill ${reaction.supporters>=0?'+':''}${reaction.supporters}; relationship ${after-before>=0?'+':''}${after-before}.${e.reply?' '+e.managerName+': '+e.reply:''}`});
 return {event:e};
}

export function validMedia(c,league){
 const s=c.managerMedia;if(s===undefined)return true;
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),str=(v,n)=>typeof v==='string'&&v.length<=n,date=v=>str(v,10)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v)),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,clubs=new Set(league.clubs.map(x=>x.id)),people=c.managerWorld?.people||{},reaction=x=>obj(x)&&int(x.morale,-3,3)&&int(x.supporters,-3,3);
 if(!obj(s)||s.version!==1||typeof s.enabled!=='boolean'||!Array.isArray(s.events)||s.events.length>80||!obj(s.relationships)||Object.keys(s.relationships).length>500||!reaction(s.totals)||s.lastCreated!==''&&!date(s.lastCreated)||s.lastPostCreated!==undefined&&s.lastPostCreated!==''&&!date(s.lastPostCreated))return false;
 if(Object.entries(s.relationships).some(([id,n])=>!people[id]||!int(n,-10,10)))return false;
 const keys=new Set();for(const e of s.events){
  if(obj(e)&&e.question!==undefined&&!str(e.question,500))return false;
  if(obj(e)&&e.context!==undefined&&!str(e.context,700))return false;
  if(!obj(e)||!str(e.key,300)||keys.has(e.key)||!date(e.date)||!date(e.matchDate)||e.date>e.matchDate||!int(e.season,1,c.season)||e.clubId!==c.clubId||!clubs.has(e.opponentId)||e.opponentId===e.clubId||!people[e.managerId]||!str(e.managerName,100)||typeof e.derby!=='boolean'||!['comment','question'].includes(e.type)||e.quote!==null&&!str(e.quote,500)||!['pending','responded','expired'].includes(e.status)||typeof e.deferred!=='boolean'||typeof e.settled!=='boolean'||e.expiryReason!==undefined&&!str(e.expiryReason,200))return false;
  const parts=e.key.split(':');if(parts[0]!==String(e.season)||parts[1]!==e.matchDate||![parts[2],parts[3]].includes(e.clubId)||![parts[2],parts[3]].includes(e.opponentId))return false;
  if(e.phase!==undefined&&!['pre','post'].includes(e.phase)||e.personality!==undefined&&!PERSONALITIES.includes(e.personality))return false;
  if(e.phase==='post'){
   if(!e.key.endsWith(':post')||e.date!==e.matchDate||!date(e.deadline)||e.deadline!==after(e.date,2)||!obj(e.result)||!int(e.result.us,0,99)||!int(e.result.them,0,99)||!['win','draw','loss'].includes(e.result.outcome)||typeof e.result.penalties!=='boolean'||e.result.us>e.result.them&&e.result.outcome!=='win'||e.result.us<e.result.them&&e.result.outcome!=='loss'||e.result.us===e.result.them&&!e.result.penalties&&e.result.outcome!=='draw')return false;
  }
  keys.add(e.key);
  if(e.status==='responded'){
   if(!mediaChoices(e).some(x=>x.id===e.choice)||!date(e.responseDate)||e.responseDate<e.date||e.responseDate>(e.phase==='post'?e.deadline:e.matchDate)||!reaction(e.changes)||!int(e.changes.relationship,-3,2)||e.reply!==null&&!str(e.reply,300))return false;
   if(e.phase==='post'&&(!e.settled||!e.followUp||e.followUp.morale!==0||e.followUp.supporters!==0))return false;
  }else if(e.choice!==null||e.responseDate!==null||e.changes!==null||e.reply!==null||e.settled)return false;
  if(e.followUp!==null&&(!reaction(e.followUp)||!date(e.followUp.date)||e.followUp.date<e.matchDate||!str(e.followUp.text,500)||!e.settled)||e.settled&&e.followUp===null)return false;
 }
 return true;
}

// Keep supporter reaction independent of whether interviews are enabled.
function closeMeetings(c,id,date){
 const pair=(c.reports||[]).filter(x=>!x.friendly&&x.date<date&&days(x.date,date)<=540&&x.opponent===id&&[x.homeId,x.awayId].includes(c.clubId)).slice(-2);
 return pair.length===2&&pair.every(x=>Math.abs(x.us-x.them)<=1);
}
export function recordLocalReaction(c,r,league){
 if(!r||r.friendly||!c.clubLife||![r.homeId,r.awayId].includes(c.clubId))return;
 const derby=clubRivals(c.clubId,r.opponent),former=c.employment?.spells?.some(s=>s.clubId===r.opponent);
 const tight=Math.abs(r.us-r.them)<=1&&closeMeetings(c,r.opponent,r.date);
 const goal=(r.events||[]).find(e=>e.type==='goal'&&!e.ownGoal&&[c.clubId,r.opponent].includes(e.team)&&
  (c.transferHistory||[]).some(d=>d.id===e.playerId&&d.to===e.team&&d.from===(e.team===c.clubId?r.opponent:c.clubId)&&d.date<=r.date));
 const scorer=goal&&league?.players?.find(p=>p.id===goal.playerId)?.name;
 if(!derby&&!former&&!tight&&!scorer)return;
 const key=[c.season,r.date,r.homeId,r.awayId,r.competition].join(':');
 if(c.lastLocalReport===key)return;
 c.lastLocalReport=key;
 const result=r.us===r.them&&r.penalties&&r.winner?(r.winner===c.clubId?1:-1):Math.sign(r.us-r.them);
 if(!Number.isFinite(result))return;
 const prev=c.clubLife.supporters,large=Math.abs(r.us-r.them)>=3;
 const change=result*(derby&&large?2:1);
 c.clubLife.supporters=clamp(prev+change,0,100);
 const actual=c.clubLife.supporters-prev;
 const last=(c.reports||[]).filter(x=>x!==r&&x.date<r.date&&!x.friendly&&x.opponent===r.opponent&&[x.homeId,x.awayId].includes(c.clubId)).at(-1);
 const point=turningPoint(r,c.clubId);
 const angle=r.penalties?null:point?.type==='bench'?(result?'Substitute decides the derby':'Substitute rescues a derby draw'):point?.type==='late'?(result===0?'Late equaliser in the derby':'Late winner settles the derby'):point?.type==='comeback'?'Derby comeback turns the tables':
 last&&result>0&&last.us<last.them?'Revenge for the last derby defeat':
 last&&result>0&&last.us>last.them&&last.kind==='league'&&r.kind==='league'&&last.homeId!==r.homeId?'Back-to-back derby wins in the league':null;
 const headline=scorer?scorer+' scores against former club'+(goal.minute?' ('+goal.minute+'′)':''):tight&&!derby&&!former?'Three close meetings in a row with '+(league?.clubs?.find(t=>t.id===r.opponent)?.name||'the opposition'):derby&&angle?angle:former?(result>0?'Manager gets the last word against former club':result<0?'Old club comes back to haunt manager':'Honours even against familiar faces'):
 result>0?(large?'Derby rout gives fans bragging rights':'Fans celebrate derby victory'):
 result<0?(large?'Fans demand answers after derby rout':'Rivals take the bragging rights'):'Derby ends all square';
 c.news.push({date:r.date,clubId:c.clubId,kind:derby||former?'derby-result':'match',reportDate:r.date,text:headline+' · '+r.us+'–'+r.them+(r.penalties?' (pens)':'')+(actual?' · Supporters '+(actual>0?'+':'')+actual:'')});
}
