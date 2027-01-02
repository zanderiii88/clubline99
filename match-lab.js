import {createAmbience} from './ambience.js?v=1.172.0';
import {PRESETS,PLAN_OPTIONS,PROFILES,STRENGTHS,assessPlan,labShape,matchShirtColours} from './lab-tactics.js?v=1.260.0';
import {boxAttempt,createSimulation,stepSimulation,matchFlow,startSecondHalf,simulationSnapshot,setTactic,adjustPlan,instructPlayer,formationPosition,formationGrid,snapFormationPosition,moveFormationPosition,resetFormationPositions,assessBuildUp,onPitch,requestSubstitution,continueAfterInjury,cancelQueuedSubstitutions,suggestedReplacement,STEP} from './possession-sim.js?v=1.260.0';
import {registerRealNames,applyRealNames} from './real-names.js?v=1.93.0';
import {realNamesEnabled} from './preferences.js?v=1.125.0';
import {normalisePitchContinuity} from './match-control.js?v=1.221.0';
import {matchObservation, intervalReview, subReview, subCondition, matchSlot} from './match-assistant.js?v=1.260.0';
import {cornerOutput,isPitchCorner,pitchPenaltyShot,penaltyIncidentText,penaltyReplayMoment} from './match-incidents.js?v=1.193.0';
import {scottishPlayable} from './scottish-world.js?v=1.89.0';
const root=document.querySelector('#match-lab'),query=selector=>root.querySelector(selector),svgNS='http://www.w3.org/2000/svg';
let pauseReason='';
let editingShape=false,shapeDrag=null;
let showCareerControls=()=>{}, updateQuickOrders=()=>{};
let benchCards=null, selectedSub=null, benchDrag=null, suppressBenchClick=false, intervalNoteTime=-1;
let fullMatch=false,fastForward=false,view='full';
let lastHighlight='',highlightFrames=[],clip=null,pendingParry=null,lastCorner=null;
let penaltyUntil=null,penaltyText='';
let assistantNote=null,nextAssistantCheck=0,assistantReviewAt=0;
const seenObservations=new Set();
const penaltyReady=()=>sim.phase==='restart'&&sim.restartKind==='penalty'&&sim.pendingRestart;
const watchingPenalty=()=>penaltyUntil!==null&&sim.time<penaltyUntil;
const highlights=()=>fullMatch&&view!=='full';
const scanning=()=>highlights()&&!clip&&!watchingPenalty();
const triggersHighlight=e=>e.type==='goal'||e.type==='save'&&e.onTarget||
 e.type==='miss'&&(e.close||e.penalty)||
 view==='extended'&&(e.dangerous&&['block','miss'].includes(e.type)||
 e.type==='offside'&&e.releasePosition?.margin<.6);
const currentClipMoment=()=>clip?.frames[Math.min(Math.floor(clip.cursor),clip.frames.length-1)];
function clearClip(){clip=null;pendingParry=null;highlightFrames=[];}
function rememberFrame(){
 if((!careerPitch&&!highlights())||!running||fastForward)return;
 if(highlightFrames.at(-1)?.time===sim.time)return;
 highlightFrames.push(simulationSnapshot(sim));
 while(highlightFrames[0]?.time<sim.time-7)highlightFrames.shift();
}
const pausesMatch=e=>e.type==='half-time'||e.type==='penalty'||e.type==='card'&&e.colour==='red'
 ||e.team===0&&['injury','knock'].includes(e.type);
let sim=createSimulation({managedTeam:0}),previous=simulationSnapshot(sim),running=false,speed=2,lastFrame=null,accumulator=0,eventCursor=0,sound=false,inspected=null,disposed=false,runGeneration=0;
const careerHost=globalThis.location?.search.includes('career=1')&&window.parent!==window?window.parent.clublineCareerPitch:null;
const careerPitch=careerHost?.open(window);
if(careerPitch){
 sim=careerPitch.sim;
 previous=simulationSnapshot(sim);
 fullMatch=true;
 view=careerPitch.playback?.view??'highlights';
 speed=careerPitch.playback?.speed??2;
 if(!careerPitch.playback?.speed){
  try{const preferred=Number(localStorage.getItem('clubline-match-speed'));if([1,2,4,8].includes(preferred))speed=preferred}catch{}
 }
 sound=careerPitch.playback?.sound??true;
 eventCursor=sim.events.length;
 lastCorner=sim.events.findLast(isPitchCorner);
 const continuity=normalisePitchContinuity(careerPitch.playback,sim.time);
 for(const id of continuity.handledAdvice)seenObservations.add(id);
 if(continuity.penalty&&!['ended','half-time'].includes(sim.phase)){
  penaltyUntil=continuity.penalty.until;
  penaltyText=continuity.penalty.text;
 }else if(sim.phase==='play'&&(sim.flight?.delivery==='penalty'||sim.flight?.kind==='rebound'&&sim.restartKind==='penalty')){
  const kick=sim.events.findLast(e=>e.type==='shot'&&e.delivery==='penalty');
  if(kick&&sim.time-kick.second<3.5){
   penaltyUntil=kick.second+3.5;
   const recent=sim.events.findLast(e=>e.shotId===kick.id)||kick;
   penaltyText=penaltyIncidentText(recent.text,true);
  }
 }
 root.classList.add('career-pitch');
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let ambience=null;
let prefs={};try{prefs=JSON.parse(localStorage.getItem('clubline-audio-settings')||'{}')}catch{}
const configureAudio=()=>ambience?.configure({muted:!sound||prefs.ambienceMuted===true,volume:prefs.ambienceVolume??.25,effectsMuted:!sound||prefs.effectsMuted===true,effectsVolume:prefs.effectsVolume??.65,hidden:document.hidden});
configureAudio();
let lastOrder=null;
let draftPreset='balanced',draftPlan={...sim.teams[0].plan},appliedPlan={...draftPlan},appliedPreset='balanced',profile='balanced';
let strengths=['standard','standard'],initialInstructions={},lastAdviceSecond=-1;
const formations=['4-4-2','4-4-2'];
let useClubRatings=false,clubCatalog=null,clubRosters=null,useLineups=true,clubIds=['EU051','SC05'],homeSide=null,clubLoadPending=false;
const ratedFixture=()=>fullMatch&&useClubRatings?clubIds.map(id=>clubCatalog.get(id)):null;
let shirts=matchShirtColours(careerPitch?.shirts,careerPitch?.homeSide);
if(careerPitch){
 draftPreset=appliedPreset=sim.teams[0].tactic;
 appliedPlan=draftPlan={...sim.teams[0].plan};
 query('[data-view]').value=view;
 query('[data-speed]').value=String(speed);
 updateSoundControl();
 query('.lab-header h1').textContent='Career match';
 const scoreboard=query('.lab-score');
 scoreboard.setAttribute('aria-label','Career match score');
 query('.lab-header').insertBefore(scoreboard,query('[data-lab="save-exit"]'));
 query('[data-lab="save-exit"]').textContent='Save & exit';
 const toolbar=query('.lab-toolbar');
 const viewControl=query('[data-view-control]');
 const speedControl=query('[data-speed-control]');
 const viewPicker=query('[data-view]');
 const speedPicker=query('[data-speed]');
 speedPicker.title='Speed of play · goal replays stay at normal replay speed';
 viewPicker.setAttribute('aria-label','Match coverage');
 // The selects already have accessible names. Their own values label them visually.
 for(const control of [viewControl,speedControl]){
  for(const child of control.childNodes)if(child.nodeType===Node.TEXT_NODE)child.remove();
 }
 viewControl.title=viewPicker.getAttribute('aria-label');
 speedControl.title=speedPicker.getAttribute('aria-label');
 toolbar.append(query('[data-lab="fast-forward"]'),viewControl);
 const tactics=query('[data-tactics]');
 tactics.querySelector('summary').textContent='Tactics';
 const bench=query('.lab-bench');
 bench.querySelector('summary').textContent='Subs';
 benchCards=document.createElement('div');
 benchCards.className='career-bench-cards';
 const subHint=document.createElement('p');
 subHint.textContent='Drag a sub onto a shirt or tap both.';
 bench.querySelector('[data-sub-count]').after(subHint,benchCards);
 const list=document.createElement('details');
 list.dataset.starterList='';list.hidden=true;
 const summary=document.createElement('summary');summary.textContent='Choose from team list';
 list.append(summary);list.ontoggle=showStartingList;benchCards.after(list);
 const waiting=document.createElement('p');waiting.dataset.queuedNames='';waiting.hidden=true;
 list.after(waiting);
 for(const selector of ['[data-sub-out]','[data-sub-in]'])bench.querySelector(selector).closest('label').hidden=true;
 for(const selector of ['[data-bench-attributes]','[data-lab="substitute"]'])bench.querySelector(selector).hidden=true;
 tactics.prepend(query('[data-shape-controls]'),query('[data-shape-hint]'));
 tactics.prepend(tactics.querySelector('summary'));
 const quick=query('.lab-adjust-plan:has([data-plan-fields])');
 quick.querySelector('summary').textContent='Orders';
 const commands=document.createElement('div');
 commands.className='career-quick-orders';
 const receipt=document.createElement('div');
 receipt.className='order-receipt';
 const status=document.createElement('span');status.setAttribute('role','status');
 const undo=document.createElement('button');
 undo.type='button';undo.className='btn slim';undo.textContent='Undo';
 receipt.append(status,undo);
 function giveOrder(key,next,restore=false){
  if(sim.phase==='ended')return;
  const previous=sim.teams[0].plan[key];
  if(previous===next||!adjustPlan(sim,0,key,next))return;
  lastOrder=restore?null:{key,previous,next};
  appliedPlan={...sim.teams[0].plan};
  draftPlan={...draftPlan,[key]:next};
  syncPlanControls();
  if(restore)status.textContent='Restored · '+PLAN_OPTIONS[key].label+' · '+PLAN_OPTIONS[key].values[next];
  checkpointCareer();
 }
 undo.addEventListener('click',()=>{
  if(lastOrder&&sim.teams[0].plan[lastOrder.key]===lastOrder.next)giveOrder(lastOrder.key,lastOrder.previous,true);
 });
 for(const [label,key,value] of [['Press higher','press','high'],['Drop deeper','press','deep'],
  ['Play direct','passing','direct'],['Keep it short','passing','short'],
  ['Push fullbacks','fullbacks','attack'],['Hold fullbacks','fullbacks','stay'],
  ['Raise tempo','tempo','quick'],['Slow it down','tempo','patient']]){
  const button=document.createElement('button');
  button.type='button';
  button.className='btn slim';
  button.textContent=label;
  button.dataset.quickField=key;
  button.dataset.quickValue=value;
  button.addEventListener('click',()=>{
   if(sim.phase==='ended')return;
   const next=quickChoice(key,value,sim.teams[0].plan[key]);
   giveOrder(key,next);
  });
  commands.append(button);
 }
 updateQuickOrders=()=>{
  if(lastOrder&&sim.teams[0].plan[lastOrder.key]!==lastOrder.next)lastOrder=null;
  undo.hidden=!lastOrder;
  status.textContent=lastOrder?PLAN_OPTIONS[lastOrder.key].label+' · '+PLAN_OPTIONS[lastOrder.key].values[lastOrder.next]:'Tap an active order to reset it';
  for(const button of commands.children){
   button.setAttribute('aria-pressed',String(sim.teams[0].plan[button.dataset.quickField]===button.dataset.quickValue));
  }
 };
 const fineTuning=document.createElement('details');
 const fineLabel=document.createElement('summary');
 fineLabel.textContent='Team plan details';
 fineTuning.append(fineLabel,...Array.from(quick.children).slice(1));
 const apply=document.createElement('button');
 apply.type='button';apply.className='btn slim';apply.textContent='Apply plan';apply.dataset.lab='apply';
 fineTuning.append(apply);
 quick.append(commands,receipt,fineTuning);
 const stats=document.createElement('details');
 stats.className='career-match-stats';
 const heading=document.createElement('summary');
 heading.textContent='Stats';
 const statsContent=query('.lab-support');
 statsContent.querySelector('.lab-log summary').textContent='Match incidents';
 stats.append(heading,statsContent);
 const controls=document.createElement('div');
 controls.className='career-match-controls';
 const panels=document.createElement('div');
 panels.className='career-control-panels';
 const items=[tactics,quick,stats,bench].map(panel=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='btn slim';
  button.textContent=panel.querySelector('summary').textContent;
  button.setAttribute('aria-expanded','false');
  panel.querySelector('summary').hidden=true;
  panel.hidden=true;
  panel.open=true;
  controls.append(button);
  panels.append(panel);
  button.addEventListener('click',()=>{
   if(editingShape&&(panel!==tactics||!panel.hidden))stopShapeEdit();
   if(panel.hidden&&panel===tactics&&(running||fastForward)){
    fastForward=false;
    running=false;
    accumulator=0;
    checkpointCareer();
   }
   showCareerControls(panel.hidden?panel:null);
   paint(1);
  });
  return {button,panel};
 });
 showCareerControls=panel=>{
  if(panel!==bench){list.hidden=true;list.open=false;selectedSub=null;query('.lab-pitch-wrap').classList.remove('choosing-sub');}
  if(panel===bench){clearClip();if(editingShape)stopShapeEdit();running=false;fastForward=false;accumulator=0;}
  for(const item of items){
   item.panel.hidden=item.panel!==panel;
   item.button.setAttribute('aria-expanded',String(item.panel===panel));
  }
 };
 const audioButton=query('[data-lab="sound"]');
 audioButton.replaceWith(speedControl);
 query('.lab-pitch-wrap').append(audioButton);
 audioButton.classList.add('camera-sound');
 toolbar.after(controls,panels);
 if(sim.pendingInjury)showCareerControls(bench);

 const pitch=query('.lab-pitch-wrap');
 const ribbon=query('.match-ribbon'),skip=query('[data-lab="skip-highlight"]');
 skip.textContent='Skip';skip.setAttribute('aria-label','Skip highlight');ribbon.append(skip);
 const fitPitch=()=>{
  const pageTop=pitch.getBoundingClientRect().top+window.scrollY;
  const note=query('[data-live-assistant]');
  const reserved=ribbon.offsetHeight+(parseFloat(getComputedStyle(document.body).paddingBottom)||0)+(note.hidden?0:note.offsetHeight+12)+5;
  const viewport=Math.min(document.documentElement.clientHeight,window.visualViewport?.height||Infinity);
  const available=viewport-pageTop-reserved;
  const height=Math.floor(Math.min(640,Math.max(200,available),(pitch.parentElement.clientWidth-2)*105/68));
  pitch.style.setProperty('--career-pitch-height',height+'px');
  pitch.style.setProperty('--field-width',(height*68/105+2)+'px');
 };
 const pitchHeaderObserver=new ResizeObserver(fitPitch);
 for(const element of [ribbon,query('.lab-header'),query('.lab-score'),query('[data-career-status]'),toolbar,controls,panels,query('[data-live-assistant]'),query('[data-intervention]')]){
  pitchHeaderObserver.observe(element);
 }
 pitchHeaderObserver.observe(ribbon);
 window.visualViewport?.addEventListener('resize',fitPitch);
 window.addEventListener('resize',fitPitch);
 fitPitch();
}
let lastCheckpoint=Date.now(),finishing=false;
// Use the host ground's actual projected touchlines. Rasterise the stands once.
function broadcastView(){
 const wrap=query('.lab-pitch-wrap'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const camera=document.createElement('select'),badge=document.createElement('b');
 canvas.className='ground-camera';canvas.hidden=true;
 camera.className='camera-pick';camera.setAttribute('aria-label','Match camera');
 camera.innerHTML='<option value="fixed">Stadium</option><option value="ground">Broadcast</option><option value="pitch">Top down</option><option value="stats">Live stats</option>';
 badge.className='instant-tag';badge.textContent='Instant Replay';badge.hidden=true;
 wrap.append(canvas,camera,badge);
 const pref=document.createElement('select');
 pref.innerHTML='<option value="all">All goals</option><option value="own">Our goals</option><option value="off">Off</option>';
 const label=document.createElement('label');label.textContent='Goal replays ';label.append(pref);label.className='goal-pref';
 query('[data-tactics]').append(label);
 function setting(el,key){
  try{const saved=localStorage.getItem(key);if([...el.options].some(o=>o.value===saved))el.value=saved;}catch{}
  el.addEventListener('change',()=>{try{localStorage.setItem(key,el.value)}catch{}});
 }
 setting(pref,'clubline-goal-replays');setting(camera,'clubline-camera');
 camera.addEventListener('change',()=>{focus=null;paint(1)});
 let foreground=null,seating=null;
 let focus=null,ground=null,coords,box,raster,wide,fixed=false,district=[];
 const image=new Image();
 function fallback(){camera.options[0].disabled=camera.options[1].disabled=true;if(['ground','fixed'].includes(camera.value))camera.value='pitch';paint(1)}
 image.onerror=fallback;
 image.onload=()=>{
  const backing=document.createElement('canvas');
  backing.width=image.naturalWidth;backing.height=image.naturalHeight;
  backing.getContext('2d').drawImage(image,0,0);
  ground=backing;paint(1);
 };
 setTimeout(()=>{
  try{
   const scene=careerHost.ground(window);
   if(!scene||!ctx)return fallback();
   coords=scene.points;box=scene.box;raster=scene.raster;wide=scene.wide;
   district=(scene.district||[]).map(({markup,box})=>{
    const img=new Image();
    img.onload=()=>{if(fixed&&!disposed)paint(1)};
    img.src=new DOMParser().parseFromString(markup,'image/svg+xml').documentElement.getAttribute('href');
    return {img,box};
   });
   function loadLayer(markup){
    const img=new Image();
    img.onload=()=>{if(!disposed)paint(1)};
    img.onerror=fallback;
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup);
    return img;
   }
   foreground=loadLayer(scene.foreground);
   seating=loadLayer(scene.seating);
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(scene.svg);
  }catch{fallback()}
 },0);
 function draw(players,x,y,z,carrierId=null){
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  const [o,a,b]=coords;
  const project=(x,y)=>[0,1].map(k=>o[k]+(a[k]-o[k])*x/105+(b[k]-o[k])*y/68);
  const ball=project(x,y),zoom=fixed?Math.min(w/wide[2],h/wide[3]):Math.max(w/box[2],h/box[3])*(reduced?1:1.36);
  const target=ball.map((v,k)=>{const margin=(k?h:w)/zoom/2;return Math.max(box[k]+margin,Math.min(box[k]+box[k+2]-margin,v))});
  if(!focus||reduced)focus=target;
  focus=focus.map((v,k)=>{
   const range=(k?h:w)*.33/zoom;
   return Math.min(ball[k]+range,Math.max(ball[k]-range,v+(target[k]-v)*.18));
  });
  if(fixed)focus=wide.slice(0,2);
  const screen=point=>[(point[0]-focus[0])*zoom+w/2,(point[1]-focus[1])*zoom+h/2];
  ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#48614f';ctx.fillRect(0,0,w,h);
  function layer(asset){
   if(!asset?.img.naturalWidth)return;
   const rect=asset.box;
   ctx.drawImage(asset.img,...screen(rect),rect[2]*zoom,rect[3]*zoom);
  }
  layer(district[0]);
  ctx.drawImage(ground,...screen(raster),raster[2]*zoom,raster[3]*zoom);
  if(!fixed)layer({img:seating,box:raster});
  const dot=(x,y,rx,ry,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill()};
  for(const p of players)p.xy=screen(project(p.x,p.y));
  const unit=fixed?Math.max(.35,Math.min(.6,w/800)):Math.max(.78,Math.min(1.18,w/340));
  // Sort at ground contact, not by the top of the sprite. The ball's
  // shadow stays on the turf while its centre follows the flight.
  const carrier=carrierId==null?null:players.find(p=>p.id===carrierId);
  const [bx,by]=screen(ball);
  const radius=fixed?3.3:5;
  const lift=unit*(Math.min(2,z)*13+Math.max(0,z-2)*2.4);
  let ballX=bx,ballY=by;
  if(carrier&&z<.25&&Math.hypot(bx-carrier.xy[0],by-carrier.xy[1])<10*unit){
   const sign=carrier.team===0?1:-1;
   ballX=carrier.xy[0]+sign*(radius+4*unit);
   ballY=carrier.xy[1]+sign*1.5*unit;
  }
  dot(ballX,ballY,radius,2*unit,'#00170999');
  const drawBall=()=>{
   const centre=ballY-radius*.69-lift;
   dot(ballX,centre,radius,radius,'#122438');
   dot(ballX,centre,radius-1,radius-1,'white');
   if(!fixed)dot(ballX+1,centre-1,1.4,1.4,'#253944');
  };
  let drawn=false;
  for(const p of players.sort((m,n)=>m.xy[1]-n.xy[1])){
   if(!drawn&&p.xy[1]>ballY){drawBall();drawn=true;}
   const [u,v]=p.xy;
   if(u< -20||u>w+20||v<0||v>h+35)continue;
   const stride=reduced?0:Math.sin((p.x+p.y)*2.2)*2;
   const dive=p.role==='GK'&&z>.35&&Math.hypot(p.x-x,p.y-y)<3.5&&!reduced;
   ctx.save();ctx.translate(u,v);ctx.scale(unit,unit);
   dot(2,0,8,2.4,'#092b2477');
   if(dive)ctx.rotate((ball[0]<project(p.x,p.y)[0]?-1:1)*.85);
   for(const side of [-1,1]){
    ctx.fillStyle='#eff3ef';ctx.fillRect(side*3-1.5,-7,3,6+stride*side);
    ctx.fillStyle='#122237';ctx.fillRect(side*3-2,-2+stride*side,5,2);
   }
   ctx.fillRect(-5,-10,10,5);
   ctx.fillStyle=p.col;ctx.strokeStyle='#132738';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(-9,-16);for(const [i,j] of [[-5,-21],[5,-21],[9,-16],[6,-13],[6,-9],[-6,-9],[-6,-13]])ctx.lineTo(i,j);
   ctx.closePath();ctx.fill();ctx.stroke();dot(0,-23,3.7,4,'#ce9265');dot(0,-25,3.9,2.3,'#322921');
   ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.lineWidth=2;ctx.strokeText(p.number,0,-11);ctx.fillStyle='white';ctx.fillText(p.number,0,-11);
   ctx.restore();
  }
  if(!drawn)drawBall();
  if(fixed){
   layer({img:foreground,box:raster});
   layer(district[1]);
  }
 }
 return {draw,show(quiet,edit,replay){
  const active=!!ground&&!!(camera.value==='fixed'?foreground:seating)?.naturalWidth&&['fixed','ground'].includes(camera.value)&&!quiet&&!edit;
  fixed=camera.value==='fixed'&&!!wide;
  camera.hidden=edit;canvas.hidden=!active;
  query('[data-lab="sound"]').hidden=edit||!!replay;badge.hidden=!replay||quiet||edit;
  wrap.classList.toggle('using-ground',active);
  if(!active)focus=null;
  return active;
 },stats:()=>camera.value==='stats',replay:e=>pref.value==='all'||pref.value==='own'&&e.team===0,reset:()=>{focus=null}};
}

const tv=careerPitch?broadcastView():null;
function checkpointCareer(exit=false){
 if(!careerPitch)return;
 lastCheckpoint=Date.now();
 const penalty=watchingPenalty()&&!['ended','half-time'].includes(sim.phase)?{until:penaltyUntil,text:penaltyText}:null;
 const saved=careerHost.checkpoint(window,sim,exit,{view,speed,sound,penalty,handledAdvice:[...seenObservations]});
 const status=query('[data-career-status]');
 status.textContent=saved?'':'Could not save the match on this device.';
}
if(careerPitch){
 window.clublinePitchNavigation={
  pause(){
   const playback={running,fastForward};
   running=false;fastForward=false;accumulator=0;lastFrame=null;
   checkpointCareer();
   syncAudio();paint(1);
   return playback;
  },
  resume(playback){
   if(['ended','half-time','injury'].includes(sim.phase))return;
   running=playback?.running===true;
   fastForward=playback?.fastForward===true;
   accumulator=0;lastFrame=null;
   syncAudio();paint(1);
  }
 };
}
async function toggleClubRatings(){
 if(clubLoadPending)return;
 if(useClubRatings){
  useClubRatings=false;
  restart();
  return;
 }
 const button=query('[data-lab="club-ratings"]'),status=query('[data-club-status]');
 if(!clubCatalog){
  clubLoadPending=true;
  button.disabled=true;
  const get=async file=>{
   const response=await fetch(file);
   if(!response.ok)throw new Error('Club data unavailable');
   return response.json();
  };
  try{
   const [england,scotland]=await Promise.all([get('./data/league.json?v=1.91.0'),get('./data/scotland.json?v=1.91.0')]);
   const source={clubs:[...england.clubs,...scotland.clubs],players:[...england.players,...scotland.players]};
   registerRealNames(source);applyRealNames(source,realNamesEnabled());
   const groups=[['England',england.clubs],['Scotland',scotland.clubs.filter(club=>scottishPlayable(club.id))]];
   const rosters=new Map();
   for(const player of source.players){
    if(!rosters.has(player.clubId))rosters.set(player.clubId,[]);
    rosters.get(player.clubId).push(player);
   }
   const catalog=new Map();
   for(const [label,clubs] of groups){
    for(const club of clubs)catalog.set(club.id,club);
    for(const select of root.querySelectorAll('[data-rated-club]')){
     const group=document.createElement('optgroup');group.label=label;
     for(const club of clubs){
      const option=document.createElement('option');
      option.value=club.id;option.textContent=catalog.get(club.id).name;group.append(option);
     }
     select.append(group);
    }
   }
   if(!clubIds.every(id=>catalog.has(id)))throw new Error('Missing club ratings');
   clubCatalog=catalog;clubRosters=rosters;
  }catch{
   status.textContent='Could not load club ratings. Try again.';
   status.hidden=false;
   return;
  }finally{
   clubLoadPending=false;button.disabled=false;
  }
 }
 status.hidden=true;
 useClubRatings=true;
 fullMatch=true;
 restart();
}

const descriptions={direct:'Long kicks and early balls into wide areas. Back the forwards to win second balls.',balanced:'A middle block and mixed passing. A starting point for most sides.',possession:'Short, patient passing. Composure matters when opponents press.',counter:'Defend deeper and break quickly. Trades territory for space to attack.',press:'Win the ball high up the pitch. Costs energy and can leave space behind.'};
const pendingPlan=()=>JSON.stringify(draftPlan)!==JSON.stringify(appliedPlan)||draftPreset!==appliedPreset;
function updateAdvice(){
 const preview={...sim,teams:[{...sim.teams[0],plan:draftPlan},sim.teams[1]]},assessment=assessPlan(preview);
 query('[data-suitability]').textContent=assessment.label+(pendingPlan()?' · Draft':'');
 const signature=JSON.stringify(assessment);if(query('[data-advice]').dataset.signature!==signature){query('[data-advice]').dataset.signature=signature;query('[data-advice]').replaceChildren(...assessment.reasons.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));}
 const names=[0,1].map(team=>{const active=sim.players.find(p=>p.team===team&&['Overlap with cover','Risk an overlap','Recover the flank'].includes(p.intent)),cover=sim.players.find(p=>p.team===team&&['Cover the fullback','Cover the recovering fullback'].includes(p.intent));return `${sim.teams[team].name}: ${active?`#${active.shirtNumber??active.number} ${active.intent.toLowerCase()}`:sim.flankPlans?.[team]?.reason||'Hold shape'}${cover?`; #${cover.shirtNumber??cover.number} covers`:''}.`;});query('[data-flank-summary]').textContent=names.join(' ');
 query('[data-energy]').textContent=`Your team energy ${assessment.energy}%`;
}
function syncPlanControls(){
 updateQuickOrders();
 for(const el of root.querySelectorAll('[data-strength]'))el.value=strengths[Number(el.dataset.strength)];query('[data-strength-summary]').textContent=`${STRENGTHS[strengths[0]]} v ${STRENGTHS[strengths[1]]}`;query('[data-tactic]').value=draftPreset;query('[data-profile]').value=profile;
 for(const el of root.querySelectorAll('[data-plan-field]'))el.value=draftPlan[el.dataset.planField];
 const rated=ratedFixture();
 query('[data-club-setup]').hidden=!rated;
 query('[data-fictional-setup]').hidden=!!rated;
 query('[data-lab="club-ratings"]').setAttribute('aria-pressed',String(!!rated));
 query('[data-lab="club-ratings"]').textContent=rated?'Use fictional teams':'Use club ratings';
 for(const el of root.querySelectorAll('[data-rated-club]'))el.value=clubIds[Number(el.dataset.ratedClub)];
 query('[data-rated-venue]').value=homeSide??'neutral';
 query('[data-rated-lineups]').checked=useLineups;
 query('[data-formation-setup]').hidden=!fullMatch||!!careerPitch;
 for(const el of root.querySelectorAll('[data-formation]'))el.value=formations[Number(el.dataset.formation)];
 query('[data-roster-status]').textContent=sim.teams.every(team=>team.rosterBased)
  ?'Database lineups':'Fictional lineups';
 if(rated)query('[data-strength-summary]').textContent=rated.map(c=>c.name).join(' v ');
 for(const el of root.querySelectorAll('[data-team-name]'))el.textContent=sim.teams[Number(el.dataset.teamName)].name;
 query('[data-pitch]').setAttribute('aria-label',`Top-down football test. ${sim.teams[0].name} attack the top goal.`);
 query('[data-plan-description]').textContent=descriptions[draftPreset];
 query('[data-applied-plan]').textContent=pendingPlan()?`${PRESETS[appliedPreset].label} active · changes not applied`:`${PRESETS[appliedPreset].label} applied${Object.keys(PLAN_OPTIONS).some(k=>appliedPlan[k]!==PRESETS[appliedPreset][k])?' · adjusted':''}`;
 query('[data-lab="apply"]').hidden=!pendingPlan();updateAdvice();
}
function applyDraft(){lastOrder=null;setTactic(sim,0,draftPreset);for(const key of Object.keys(PLAN_OPTIONS))if(sim.teams[0].plan[key]!==draftPlan[key])adjustPlan(sim,0,key,draftPlan[key]);appliedPreset=draftPreset;appliedPlan={...sim.teams[0].plan};syncPlanControls();}
for(const [key,field]of Object.entries(PLAN_OPTIONS)){const label=document.createElement('label');label.textContent=field.label;const select=document.createElement('select');select.className='select';select.dataset.planField=key;select.setAttribute('aria-label',field.label);for(const [value,text]of Object.entries(field.values)){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);}label.append(select);query('[data-plan-fields]').append(label);}
const nodes=new Map(),format=seconds=>`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
for(const x of formationGrid.depths)for(const y of formationGrid.lanes){
 const spot=document.createElementNS(svgNS,'circle');
 spot.setAttribute('cx',String(y*10));spot.setAttribute('cy',String((105-x)*10));spot.setAttribute('r','4');
 query('[data-shape-spots]').append(spot);
}
for(const p of sim.players){
 const g=document.createElementNS(svgNS,'g');g.setAttribute('class','lab-player');g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('data-player-id',p.id);g.setAttribute('data-team',String(p.team));g.setAttribute('aria-label',`${sim.teams[p.team].name}, number ${p.shirtNumber??p.number}, ${p.name}, ${p.role}`);
 const hit=document.createElementNS(svgNS,'rect');
 for(const [attr,value] of Object.entries({x:-32,y:-31,width:64,height:70,fill:'transparent',class:'shirt-hit'}))hit.setAttribute(attr,value);
 g.append(hit);
 const label=document.createElementNS(svgNS,'text');
 label.setAttribute('class','lab-shape-name');label.setAttribute('y','39');
 const title=document.createElementNS(svgNS,'title');title.textContent=`${p.name} · #${p.shirtNumber??p.number} · ${p.role}`;g.append(title);
 const shirt=document.createElementNS(svgNS,'path');shirt.setAttribute('d','M-13 -20 L-26 -10 L-19 1 L-13 -3 L-13 20 L13 20 L13 -3 L19 1 L26 -10 L13 -20 L6 -15 L-6 -15Z');shirt.setAttribute('class','lab-shirt');shirt.setAttribute('fill',p.role==='GK'?(p.team===0?'#e4af34':'#65a178'):shirts[p.team]);g.append(shirt);
 const number=document.createElementNS(svgNS,'text');number.setAttribute('class','lab-number');number.setAttribute('y','9');number.textContent=p.number;g.append(number,label);query('[data-shirts]').append(g);nodes.set(p.id,g);
}
function enableAudio(){
 try{
  ambience??=createAmbience();
  syncAudio();
  ambience.unlock();
 }catch{
  sound=false;
  updateSoundControl();
  query('[data-lab="sound"]').textContent='Sound unavailable';
 }
}
function updateSoundControl(){
 const control=query('[data-lab="sound"]');
 control.textContent=careerPitch?(sound?'Sound on':'Muted'):(sound?'Sound on':'Sound off');
 control.setAttribute('aria-label',sound?'Mute match':'Enable match sound');
 control.setAttribute('aria-pressed',String(sound));
}
function syncMatchAudio(){
 if(!ambience)return;
 const mode=document.hidden?'off':sim.phase==='ended'?'changing':sim.phase==='half-time'?'interval':running?'match':'paused';
 ambience.setContext(mode);
}
function syncAudio(){configureAudio();syncMatchAudio();}
let goalTimeout,goalKey,descriptionTimer;
function stadiumClock(seconds){
 if(!sim.fullMatch)return format(seconds);
 const start=sim.fullMatch.secondStart??sim.duration-2700;
 const second=sim.fullMatch.half===2&&seconds>=start;
 const elapsed=seconds-(second?start:0);
 if(elapsed>=2700)return (second?'90':'45')+'+'+format(elapsed-2700);
 return format(elapsed+(second?2700:0));
}
// Replay-only movement. Never write to the live simulation or the saved frames.
function quickChoice(key,value,current){
 return value===current?({passing:'mixed',fullbacks:'balanced',tempo:'normal',press:'normal'})[key]:value;
}
function goalContext(e,score,home){
 const lead=score[e.team]-score[1-e.team],late=(e.matchMinute??Math.ceil(e.second/60))>=80;
 const label=e.ownGoal?'OWN GOAL':lead===0?'LEVEL!':lead===1&&late?'LATE GOAL!':'GOAL!';
 const context=lead===0?'Equaliser':lead===1?'Take the lead':lead<0?'One back':'Extend the lead';
 const base=home==null ? .39 : e.team===home ? .47 : .28;
 return {label,context,urgent:late&&lead<0,gain:Math.min(.62,base*(late&&(lead===0||lead===1)?1.28:Math.abs(lead)>2?.78:1))};
}
function celebrationRuns(players,event,score){
 const scorer=players.find(p=>p.onField&&p.id===event.actorId&&p.team===event.team);
 if(!scorer||event.ownGoal)return null;
 const dir=scorer.team===0?1:-1,sign=scorer.y<34?-1:1;
 const urgent=goalContext(event,score,null).urgent;
 const cx=Math.max(7,Math.min(98,scorer.x+(urgent?-8:3)*dir));
 const cy=Math.max(6,Math.min(62,scorer.y+(urgent?Math.sign(34-scorer.y):sign)*6));
 const dist=p=>Math.hypot(p.x-cx,p.y-cy);
 const group=players.filter(p=>p.onField&&p.team===scorer.team&&p.id!==scorer.id&&p.role!=='GK'&&dist(p)<(p.id===event.assistId?40:32))
  .sort((a,b)=>Number(b.id===event.assistId)-Number(a.id===event.assistId)||dist(a)-dist(b)).slice(0,urgent?2:6);
 const paths=new Map([[scorer.id,{x:cx,y:cy,delay:0,speed:5.8}]]);
 group.forEach((p,i)=>{
  const angle=2*Math.PI*i/Math.max(4,group.length)+.35;
  paths.set(p.id,{x:cx+4.5*Math.cos(angle),y:cy+4.5*Math.sin(angle),delay:.12+.075*i,speed:6.2+(i%3)*.55});
 });
 return paths;
}
function replayRun(position,path,elapsed){
 if(!path||elapsed<=path.delay)return;
 const dx=path.x-position.x,dy=path.y-position.y,d=Math.hypot(dx,dy);
 const t=Math.min(1,(elapsed-path.delay)*path.speed/Math.max(.1,d));
 const progress=t<.8?t:t+.5*(t-.8)*(1-t)/.2;
 position.x+=dx*progress;position.y+=dy*progress;
}
function matchReaction(e){
 if(!sound||!['goal','save'].includes(e.type))return;
 const home=careerPitch?careerPitch.homeSide:homeSide;
 const gain=e.type==='save'?(e.outcome==='parried'?.18:.11):goalContext(e,sim.score,home).gain;
 ambience?.react({type:e.type,key:runGeneration+':'+sim.seed+':'+e.id,gain});
}
// Match names are user-editable. Build text nodes, never interpolated markup.
const commentaryNames=new WeakMap();
function writeCall(node,message){
 const text=String(message??'');
 if(node.textContent===text)return;
 let matcher=commentaryNames.get(sim.players);
 if(!matcher){
  const names=[...new Set(sim.players.map(p=>p.name).filter(Boolean))].sort((a,b)=>b.length-a.length);
  const escaped=names.map(name=>name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  if(!escaped.length){node.textContent=text;return;}
  matcher=new RegExp('(?<![\\p{L}\\p{N}])('+escaped.join('|')+')(?![\\p{L}\\p{N}])','gu');
  commentaryNames.set(sim.players,matcher);
 }
 const parts=text.split(matcher);
 node.replaceChildren(...parts.map((part,i)=>{
  if(i%2===0)return part;
  const bold=document.createElement('strong');bold.textContent=part;return bold;
 }));
 node.scrollTop=0;
}
// Use the displayed outfield shirt, including clash changes and own goals.
function goalPalette(primary,club){
 const valid=value=>/^#[0-9a-f]{6}$/i.test(value);
 const kit=club?.kits?.find(k=>valid(k?.[0])&&k[0].toLowerCase()===primary.toLowerCase());
 const luminance=hex=>[1,3,5].reduce((sum,index,i)=>{
  const part=parseInt(hex.slice(index,index+2),16)/255;
  return sum+[.2126,.7152,.0722][i]*(part<=.04045?part/12.92:((part+.055)/1.055)**2.4);
 },0);
 const ink=bg=>luminance(bg)>.179?'#000000':'#ffffff';
 const trim=[kit?.[1],kit?.[3],kit?.[4],...(!kit&&club?.colour===primary?[club.secondary]:[])].find(c=>{
  if(!valid(c))return false;
  const a=luminance(c)+.05,b=luminance(primary)+.05;
  return Math.max(a/b,b/a)>=1.6;
 })||ink(primary);
 return {shirt:primary,trim,ink:ink(primary),label:ink(trim)};
}
function celebrateGoal(e){
 if(!careerPitch||e.type!=='goal'||fastForward)return;
 const key=[runGeneration,e.id,e.second,e.team].join('/');
 if(goalKey===key)return;
 goalKey=key;
 const panel=root,strip=query('[data-goal-strip]');
 const palette=goalPalette(shirts[e.team],careerPitch.shirts?.[e.team]);
 for(const [key,value] of Object.entries(palette))panel.style.setProperty('--goal-'+key,value);
 const scorer=sim.players.find(p=>p.id===e.actorId);
 const name=scorer?.name||sim.teams[e.team].name;
 const moment=goalContext(e,sim.score,careerPitch.homeSide);
 strip.querySelector('b').textContent=moment.label;
 strip.querySelector('span').textContent=name+' · '+(e.minuteLabel??Math.max(1,Math.ceil(e.second/60)))+'′';
 strip.querySelector('small').textContent=sim.score.join('–')+' · '+sim.teams[e.team].name+' · '+moment.context;
 clearTimeout(goalTimeout);
 clearTimeout(descriptionTimer);
 const detail=strip.querySelector('em');
 detail.hidden=true;
 writeCall(detail,e.description||e.text||'');
 detail.scrollTop=0;
 descriptionTimer=setTimeout(()=>{detail.hidden=false;},2400);
 panel.removeAttribute('data-celebrate');
 void panel.offsetWidth;
 panel.dataset.celebrate=String(e.team);
 strip.hidden=false;
 goalTimeout=setTimeout(()=>{
  panel.removeAttribute('data-celebrate');
  strip.hidden=true;
 },6800);
}
function carrierCall(p,second){
 const x=p.team===0?p.x:105-p.x,wide=Math.abs(p.y-34),name=p.name;
 const pick=lines=>name+' '+lines[Math.floor((second||0)/3)%lines.length];
 if(!Number.isFinite(x)||!Number.isFinite(wide))return name+' in possession';
 if(p.role==='GK')return pick(['has it in goal','has the ball','in possession']);
 if(x>=88.5&&wide<=20.16)return pick(['inside the box!','in the penalty area','has it inside the area']);
 if(x>76&&wide>20.16)return pick(['wide of the box','has it on the wing','out wide in the final third']);
 if(x>70)return pick(['in the final third','has it in attacking territory','in possession upfield']);
 if(wide>25)return pick(['on the flank','has it out wide','near the touchline']);
 if(x<35)return pick(['building from the back','in the defensive third','has it deep']);
 return pick(['in possession','has the ball in midfield','on the ball']);
}
function replayCaption(moment,index){
 if(index>=clip.frames.length-1)return lastHighlight||clip.event.text;
 const action=clip.actions.findLast(e=>e.second<=moment.time&&moment.time-e.second<1.8);
 if(action)return action.text;
 const carrier=moment.players.find(p=>p.id===moment.ball.owner);
 return carrier?carrierCall(carrier,moment.time): 'Ball in play';
}
function showHighlight(event, outcome=event){
 lastHighlight=outcome.text;
 const liveGoal=careerPitch&&event.type==='goal'&&(!highlights()||watchingPenalty());
 if(!running||(!highlights()&&!liveGoal))return;
 if(highlightFrames.length<2){
  if(!careerPitch||event.type!=='goal')return;
  highlightFrames=[previous,simulationSnapshot(sim)];
 }
 const frames=highlightFrames.slice();
 const endpoint=outcome.type==='ball-out'?outcome.point:outcome.type==='offside'?outcome.contact:outcome.end;
 if(sim.phase==='restart'&&endpoint){
  const lastInPlay=frames.at(-2);
  frames[frames.length-1]={...lastInPlay,time:sim.time,score:[...sim.score],
   ball:{...lastInPlay.ball,...endpoint,z:0}};
 }
 let celebration = null;
 if (event.type === 'goal' && !reduced) {
  const players = frames.at(-1).players;
  celebration=celebrationRuns(players,event,sim.score);
 }
 const actions=sim.events.filter(e=>e.text&&e.second>=frames[0].time&&e.second<event.second&&e.type!=='info');
 clip={frames,cursor:liveGoal?frames.length-1:0,event,audioPlayed:false,celebration,actions};
}
function consumeEvents(){
 const events=sim.events.slice(eventCursor);
 eventCursor=sim.events.length;
 let interrupted=false;
 for(const e of events){
  if(isPitchCorner(e))lastCorner=e;
  if(watchingPenalty()){
   const moment=penaltyReplayMoment(e,sim.events);
   if(moment){
    penaltyText=moment.text;
    if(moment.settled)penaltyUntil=sim.time+1.5;
   }
  }
  if((!watchingPenalty()||careerPitch&&e.type==='goal')&&triggersHighlight(e)){
   if(e.type==='save'&&e.outcome==='parried'&&running&&highlights()&&!fastForward)pendingParry=e;
   else showHighlight(e);
  }
  if(pausesMatch(e)&&(!fastForward||!careerPitch||['half-time','injury'].includes(e.type))){
   running=false;
   fastForward=false;
   pauseReason=e.text;
   if(e.type==='penalty'){penaltyUntil=null;penaltyText='';clearClip();}
   interrupted=true;
  }
  if(e.type==='end'&&sound&&fullMatch){
   syncMatchAudio();
   ambience?.react({type:'full',key:`${runGeneration}:${sim.seed}:full-time`,gain:.32});
  }
  if(e.type==='goal'&&clip?.event!==e)celebrateGoal(e);
  if(!sound||!running||scanning()||clip?.event===e)continue;
  if(e.type==='goal'||e.type==='save')syncMatchAudio();
  matchReaction(e);
 }
 if(pendingParry&&sim.flight?.passEvent!==pendingParry.id){
  const corner=events.find(e=>e.restartKind==='corner'&&e.saveEventId===pendingParry.id);
  if(!clip&&!interrupted)showHighlight(pendingParry,corner||pendingParry);
  pendingParry=null;
 }
 return interrupted;
}
let benchSignature='';
function updateBench(){
 const outgoing=sim.players.filter(p=>p.team===0&&!p.bench&&!p.subbedOff&&!p.sentOff),incoming=sim.players.filter(p=>p.team===0&&p.bench&&!p.played&&!p.injuredOff);
 const signature=JSON.stringify([outgoing.map(p=>[p.id,!!p.injuredOff]),incoming.map(p=>p.id),sim.subsUsed,sim.pendingSubs,sim.pendingInjury?.playerId]);
 if(signature!==benchSignature){benchSignature=signature;
  if(benchCards){
   const waiting=query('[data-queued-names]');
   const name=id=>sim.players.find(p=>p.id===id)?.name||id;
   waiting.textContent=(sim.pendingSubs||[]).filter(q=>q.team===0).map(q=>name(q.incomingId)+' for '+name(q.outgoingId)).join(' · ');
   waiting.hidden=!waiting.textContent;
   showStartingList();
   benchCards.replaceChildren(...incoming.map(p=>{
    const card=document.createElement('button');
    card.type='button';card.className='btn slim career-sub-card';card.dataset.benchPlayer=p.id;
    const roles=careerPitch?.roles?.[p.rosterId];
    card.textContent='#'+(p.shirtNumber??p.number)+' '+p.name+' · '+(roles?.primary??p.naturalRole??p.role);
    if(roles?.cover.length){
     const cover=document.createElement('span');
     cover.className='bench-cover';cover.textContent=' '+roles.cover.join(' · ');card.append(cover);
    }
    return card;
   }));
   const hurt=outgoing.find(p=>p.id===sim.pendingInjury?.playerId);
   if(hurt){
    const target=document.createElement('button');
    target.type='button';target.className='btn slim';target.dataset.injuredSub=hurt.id;
    target.textContent='Replace '+hurt.name+' (injured)';
    benchCards.append(target);
   }
  }for(const [selector,players]of [['[data-sub-out]',outgoing],['[data-sub-in]',incoming]]){const control=query(selector),prior=control.value;control.replaceChildren(...players.map(p=>{const option=document.createElement('option');option.value=p.id;option.textContent=`#${p.shirtNumber??p.number} ${p.name} · ${p.role}${p.injuredOff?' · injured':''}`;return option;}));if(players.some(p=>p.id===prior))control.value=prior;}
  if(sim.pendingInjury?.team===0){query('[data-sub-out]').value=sim.pendingInjury.playerId;const match=suggestedReplacement(sim,sim.pendingInjury.playerId);if(match)query('[data-sub-in]').value=match.id;query('.lab-bench').open=true;}
 }
 const queued=(sim.pendingSubs||[]).filter(q=>q.team===0).length;query('[data-sub-count]').textContent=`${sim.subsUsed?.[0]||0}/3 substitutions used${queued?`; ${queued} queued`:''}. ${careerPitch?'':' Five named substitutes.'}`;
 query('[data-lab="substitute"]').disabled=!outgoing.length||!incoming.length||(sim.subsUsed?.[0]||0)+queued>=3||sim.phase==='ended';query('[data-lab="cancel-subs"]').hidden=!queued;query('[data-lab="continue-injury"]').hidden=!sim.pendingInjury;
 if(benchCards){
  const pending=sim.pendingSubs||[];
  const available=(sim.subsUsed?.[0]||0)+queued<3&&sim.phase!=='ended';
  for(const card of benchCards.querySelectorAll('[data-bench-player]')){
   card.disabled=!available||pending.some(move=>move.incomingId===card.dataset.benchPlayer)||!outgoing.length;
   card.setAttribute('aria-pressed',String(selectedSub===card.dataset.benchPlayer));
  }
  const injured=benchCards.querySelector('[data-injured-sub]');
  if(injured)injured.disabled=!selectedSub;
 }
 const p=sim.players.find(p=>p.id===query('[data-sub-in]').value);query('[data-bench-attributes]').textContent=p?`${p.name}: passing ${Math.round(p.pass)}, technique ${Math.round(p.technique)}, stamina ${Math.round(p.stamina)}, energy ${Math.round(p.energy)}%.`:'';
}
function openSubReview(outId,inId){
 const outgoing=sim.players.find(p=>p.id===outId),incoming=sim.players.find(p=>p.id===inId);
 if(!outgoing||!incoming||!careerPitch||sim.phase==='ended'||document.querySelector('dialog.sub-review'))return;
 const info=subReview(sim,outgoing,incoming,careerPitch.roles);
 const dialog=document.createElement('dialog');
 dialog.className='sub-review';
 dialog.setAttribute('aria-label','Review substitution');
 const add=(tag,text,cls='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;dialog.append(el);return el;
 };
 add('h3','Substitution · '+info.slot);
 add('small','OFF · '+info.off);
 add('strong',outgoing.name);
 add('small','ON · '+info.on);
 add('strong',incoming.name);
 add('p',info.fit,info.warning?'risk':'');
 add('p',info.timing+' · '+info.left+' left after change');
 const confirm=add('button',info.now?'Make substitution':'Queue substitution','btn primary');
 const cancel=add('button','Cancel','btn');
 cancel.onclick=()=>dialog.close();
 confirm.onclick=()=>{confirm.disabled=true;dialog.close();useSub(outId,inId);};
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();cancel.focus();
}
function showStartingList(){
 const list=query('[data-starter-list]');
 if(!list)return;
 list.querySelectorAll("button").forEach(b=>b.remove());
 if(!list.open)return;
 const queued=sim.pendingSubs||[];
 for(const p of sim.players.filter(p=>p.team===0&&!p.subbedOff&&!p.sentOff&&!p.bench)){
  const button=document.createElement('button');
  button.type='button';button.className='btn slim';
  button.textContent=matchSlot(sim,p)+' · '+p.name+' · '+subCondition(sim,p);
  button.disabled=queued.some(q=>q.outgoingId===p.id);
  button.onclick=()=>{if(selectedSub)openSubReview(p.id,selectedSub);};
  list.append(button);
 }
}

function selectSub(id){
 const list=query('[data-starter-list]');
 if(list){list.hidden=!id;list.open=false;}

 selectedSub=id;
 query('.lab-pitch-wrap').classList.toggle('choosing-sub',!!id);
 updateBench();
}
function useSub(outgoingId,incomingId){
 const result=requestSubstitution(sim,0,outgoingId,incomingId);
 query('[data-sub-feedback]').textContent=result.ok
  ?(result.queued?'Change queued for the next stoppage.':'Substitution made.')
  :result.reason;
 if(result.ok){
  if(sim.phase!=='half-time'&&!sim.pendingInjury)pauseReason='';
  previous=simulationSnapshot(sim);
  if(careerPitch){selectSub(null);checkpointCareer();}
 }
 paint(1);
}
function pitchSubTarget(target){
 const id=target?.closest('[data-player-id]')?.dataset.playerId;
 return onPitch(sim).some(p=>p.id===id&&p.team===0)?id:target?.closest('[data-injured-sub]')?.dataset.injuredSub;
}
function benchDropTarget(event){
 const hit=document.elementFromPoint(event.clientX,event.clientY);
 const exact=pitchSubTarget(hit);
 if(exact)return hit.closest('[data-player-id],[data-injured-sub]');
 if(!hit?.closest('[data-pitch]'))return null;
 let nearest=null, closest=24;
 for(const player of onPitch(sim)){
  if(player.team!==0)continue;
  const shirt=nodes.get(player.id);
  const rect=shirt.getBoundingClientRect();
  if(!rect.width)continue;
  const distance=Math.hypot(event.clientX-rect.x-rect.width/2,event.clientY-rect.y-rect.height/2);
  if(distance<closest){nearest=shirt;closest=distance;}
 }
 return nearest;
}
function finishBenchDrag(event,drop){
 if(!benchDrag||benchDrag.pointer!==event.pointerId)return;
 const drag=benchDrag;
 benchDrag=null;
 drag.card.classList.remove('is-dragging');
 drag.target?.classList.remove('is-sub-target');
 if(!drag.moved)return;
 suppressBenchClick=true;
 setTimeout(()=>{suppressBenchClick=false;},0);
 if(!drop)return;
 const target=pitchSubTarget(benchDropTarget(event));
 if(target)openSubReview(target,drag.card.dataset.benchPlayer);
 else selectSub(drag.card.dataset.benchPlayer);
}
root.addEventListener('pointerdown',event=>{
 const card=event.target.closest('[data-bench-player]:not(:disabled)');
 if(!card||benchDrag||event.button!==0)return;
 benchDrag={card,pointer:event.pointerId,x:event.clientX,y:event.clientY,moved:false,target:null};
 card.setPointerCapture(event.pointerId);
});
root.addEventListener('pointermove',event=>{
 if(!benchDrag||benchDrag.pointer!==event.pointerId)return;
 const drag=benchDrag;
 if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<7)return;
 drag.moved=true;
 drag.card.classList.add('is-dragging');
 drag.target?.classList.remove('is-sub-target');
 drag.target=benchDropTarget(event);
 drag.target?.classList.add('is-sub-target');
});
root.addEventListener('pointerup',event=>finishBenchDrag(event,true));
root.addEventListener('pointercancel',event=>finishBenchDrag(event,false));
root.addEventListener('lostpointercapture',event=>finishBenchDrag(event,false));

for(const type of ['contextmenu','selectstart','dragstart']){
 root.addEventListener(type,e=>{if(editingShape&&e.target.closest('[data-pitch]'))e.preventDefault()});
}
function stopShapeEdit(){
 editingShape=false;
 if(shapeDrag)delete nodes.get(shapeDrag.id).dataset.dragging;
 shapeDrag=null;
}
function draggablePlayer(id){
 return onPitch(sim).find(p=>p.id===id&&p.team===0&&p.role!=='GK');
}
function pitchPoint(event){
 const pitch=query('[data-pitch]'),matrix=pitch.getScreenCTM();
 if(!matrix)return null;
 const point=pitch.createSVGPoint();
 point.x=event.clientX;point.y=event.clientY;
 const local=point.matrixTransform(matrix.inverse());
 return {x:105-local.y/10,y:local.x/10};
}
root.addEventListener('pointerdown',event=>{
 if(!editingShape||shapeDrag||event.button!==0)return;
 const id=event.target.closest('[data-player-id]')?.dataset.playerId;
 if(!draggablePlayer(id))return;
 shapeDrag={id,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,point:null};
 nodes.get(id).setPointerCapture(event.pointerId);
 nodes.get(id).dataset.dragging='true';
 event.preventDefault();
});
root.addEventListener('pointermove',event=>{
 if(shapeDrag?.pointerId!==event.pointerId)return;
 if(!shapeDrag.point&&Math.hypot(event.clientX-shapeDrag.startX,event.clientY-shapeDrag.startY)<5)return;
 const player=draggablePlayer(shapeDrag.id),point=pitchPoint(event);
 if(player&&point)shapeDrag.point=snapFormationPosition(sim,player,point);
 paint(1);
});
function finishShapeDrag(event,apply){
 if(shapeDrag?.pointerId!==event.pointerId)return;
 const {id,point}=shapeDrag;
 delete nodes.get(id).dataset.dragging;
 shapeDrag=null;
 if(apply&&point&&moveFormationPosition(sim,id,point))checkpointCareer();
 paint(1);
}
root.addEventListener('pointerup',event=>finishShapeDrag(event,true));
root.addEventListener('pointercancel',event=>finishShapeDrag(event,false));
root.addEventListener('lostpointercapture',event=>finishShapeDrag(event,false));
let adviceReceipt='',receiptTimeout;
function confirmAdvice(message){
 adviceReceipt=message;
 clearTimeout(receiptTimeout);
 receiptTimeout=setTimeout(()=>{adviceReceipt='';if(!disposed)paintAssistant();},2800);
}
let intervalOffer=null,reviewingChange=false,assistantPhase=0;
function paintInterval(notice){
 const stamp=JSON.stringify([sim.time,sim.teams[0].shape,sim.subsUsed,sim.pendingSubs,sim.serial,reviewingChange]);
 if(intervalNoteTime===stamp)return;
 intervalNoteTime=stamp;
 const review=intervalReview(sim,careerPitch.roles);
 intervalOffer=review.change;
 notice.replaceChildren();
 const line=text=>{
  const p=document.createElement('p');p.textContent=text;notice.append(p);
 };
 const button=(key,text)=>{
  const b=document.createElement('button');b.type='button';b.className='btn slim';
  b.dataset.lab='interval-'+key;b.textContent=text;notice.append(b);
 };
 const [us,them]=sim.stats;
 const total=us.possession+them.possession;
 const share=total?Math.round(us.possession*100/total):50;
 line('Half-time · '+sim.teams[0].name+' '+sim.score[0]+'–'+sim.score[1]+' '+sim.teams[1].name);
 line('Possession '+share+'%–'+(100-share)+'%');
 line('Shots '+us.shots+'–'+them.shots+' · On target '+(us.shotsOnTarget||0)+'–'+(them.shotsOnTarget||0));
 review.notes.forEach(text=>{
  const p=document.createElement('p');
  const who=sim.players.filter(x=>x.team===0&&x.name&&text.includes(x.name)).sort((a,b)=>b.name.length-a.name.length)[0];
  if(!who){line(text);return;}
  const i=text.indexOf(who.name),b=document.createElement('b');
  b.textContent=who.name;p.append(text.slice(0,i),b,text.slice(i+who.name.length));notice.append(p);
 });
 if(intervalOffer){
  const q=intervalOffer;
  if(reviewingChange){
   line(q.name+' ('+q.slot+', '+q.energy+'%) for '+q.replaces+' · Uses 1 sub');
   button('confirm','Make sub');button('cancel','Cancel');
  }else button('review','Review '+q.name+' for '+q.replaces);
 }
 notice.hidden=false;
 notice.classList.add('half-time-briefing');
}
function handleInterval(action){
 if(!careerPitch||sim.phase!=='half-time'||sim.pendingInjury||!intervalOffer)return;
 const fresh=intervalReview(sim,careerPitch.roles).change;
 const same=fresh&&fresh.in===intervalOffer.in&&fresh.out===intervalOffer.out&&fresh.slot===intervalOffer.slot;
 const confirmed=action==='interval-confirm'&&reviewingChange&&same;
 reviewingChange=action==='interval-review'&&same;
 intervalNoteTime=-1;
 if(confirmed){
  selectSub(null);
  useSub(fresh.out,fresh.in);
  if(sim.players.find(p=>p.id===fresh.out)?.subbedOff){
   confirmAdvice(fresh.name+' on for '+fresh.replaces+'.');
   paintAssistant();
  }
 }else paint(1);
}
function paintAssistant(){
 if(!careerPitch)return;
 const phase=sim.phase==='half-time'?1:sim.fullMatch?.half===2?2:0;
 if(assistantPhase!==phase){
  assistantPhase=phase;
  assistantReviewAt=0;
  assistantNote=null;
  nextAssistantCheck=0;
 }
 if(assistantNote&&sim.teams[0].plan[assistantNote.key]===assistantNote.value){
  seenObservations.add(assistantNote.id);
  assistantNote=null;
 }
 const canShow=!editingShape&&!fastForward&&!clip&&!sim.pendingInjury&&!penaltyReady()&&!watchingPenalty()&&sim.phase!=='ended';
 if(assistantNote&&canShow&&(assistantNote.plan!==JSON.stringify(sim.teams[0].plan)||sim.time>=assistantReviewAt||assistantNote.score!==sim.score.join('-'))){
  const current=matchObservation(sim,seenObservations);
  assistantNote=current?.id===assistantNote.id?{...current,score:sim.score.join('-'),plan:JSON.stringify(sim.teams[0].plan)}:null;
  assistantReviewAt=sim.time+60;
 }
 if(!assistantNote&&canShow&&['restart','half-time'].includes(sim.phase)&&sim.time>=nextAssistantCheck){
  nextAssistantCheck=sim.time+60;
  assistantNote=matchObservation(sim,seenObservations);
  if(assistantNote){
   assistantNote.score=sim.score.join('-');
   assistantNote.plan=JSON.stringify(sim.teams[0].plan);
   nextAssistantCheck=sim.time+10*60;
   assistantReviewAt=sim.time+2*60;
  }
 }
 const card=query('[data-live-assistant]');
 card.hidden=(!assistantNote&&!adviceReceipt)||!canShow;
 if(!card.hidden){
  const message=query('[data-assistant-observation]'),apply=query('[data-lab="assistant-apply"]');

  apply.parentElement.hidden=!!adviceReceipt;
  if(adviceReceipt){
   if(message.textContent!==adviceReceipt)message.textContent=adviceReceipt;
   return;
  }
  if(apply.textContent!==assistantNote.action)apply.textContent=assistantNote.action;
  const conflict=pendingPlan()&&draftPlan[assistantNote.key]!==appliedPlan[assistantNote.key]&&draftPlan[assistantNote.key]!==assistantNote.value;
  apply.disabled=conflict;
  const copy=assistantNote.text+(conflict?' Check your draft first.':'');
  if(message.textContent!==copy)message.textContent=copy;
 }
}
// Ignore repeated animation frames. Rebuild on a restore or a new incident.
const shotCache=new WeakMap();
function updateShotBreakdown(game){
 const last=game.events.at(-1);
 const previous=shotCache.get(game);
 if(previous?.last===last&&previous?.length===game.events.length)return;
 const inside=[0,0],blocked=[0,0],shots=new Map();
 for(const e of game.events){
  if(e.type==='shot'){
   shots.set(e.id,e.team);
   if(boxAttempt(e))inside[e.team]++;
  }else if(e.type==='block'&&shots.has(e.shotId)){
   blocked[shots.get(e.shotId)]++;
   shots.delete(e.shotId);
  }
 }
 query('[data-inside-box]').textContent=inside.join(' – ');
 query('[data-shots-blocked]').textContent=blocked.join(' – ');
 shotCache.set(game,{last,length:game.events.length});
}
const intervalRows=[
 ['shots','Shots'],['shotsOnTarget','On target'],['corners','Corners'],
 ['saves','Saves'],['fouls','Fouls'],['offsides','Offsides'],['woodwork','Woodwork'],['yellow','Bookings']
].map(([key,label])=>{
 const row=document.createElement('div');
 const left=document.createElement('strong');
 const right=document.createElement('strong');
 const title=document.createElement('span');
 title.textContent=label;
 row.append(left,title,right);
 query('[data-quiet-update]').append(row);
 return {key,left,right};
});
const timeline=document.createElement('div');
timeline.className='match-timeline';
timeline.setAttribute('aria-label','Match timeline');
timeline.hidden=!careerPitch;
query('[data-quiet-update]').after(timeline);
let lastTimelineSecond=-1;
function updateTimeline(){
 const second=Math.floor(sim.time);
 if(lastTimelineSecond===second)return;
 lastTimelineSecond=second;
 const start=sim.fullMatch?.secondStart;
 const clock=t=>start!=null&&t>=start?Math.min(100,50+(t-start)/54):Math.min(50,Math.max(0,t/54));
 const frag=document.createDocumentFragment();
 for(const e of sim.events){
  if(!['goal','card','injury'].includes(e.type)||![0,1].includes(e.team))continue;
  const mark=document.createElement('span');
  mark.className='trace-'+(e.type==='card'?e.colour:e.type);
  mark.style.left=clock(e.second)+'%';mark.style.top=e.team?'76%':'24%';
  mark.title=e.text||e.type;mark.setAttribute('aria-label',mark.title);
  frag.append(mark);
 }
 timeline.replaceChildren(frag);
 timeline.style.setProperty('--elapsed',clock(second)+'%');
}
const intervalEvents=new Set(['goal','save','miss','block','card','injury','offside','corner','substitution']);
let captionAt=-Infinity,captionSim=null,captionText='';
function intervalCommentary(){
 const now=performance.now();
 if(captionSim!==sim||now-captionAt>=1800){
  captionSim=sim;captionAt=now;captionText=liveIntervalLine();
 }
 return captionText;
}
function liveIntervalLine(){
 const carrier=sim.players.find(p=>p.id===sim.ball.owner);
 const name=sim.teams[sim.possession]?.name||'';
 if(sim.phase==='restart')return query('[data-play-state]').textContent;
 for(let i=sim.events.length-1;i>=0;i--){
  const e=sim.events[i];if(sim.time-e.second>=12)break;
  if(e.text&&['tackle','interception','cross','clearance'].includes(e.type))return e.text;
 }
 if(carrier)return carrierCall(carrier,sim.time);
 return name+' · '+(sim.flight?.kind==='cross'?'Cross into the box':sim.flight?.kind==='shot'?'Shot at goal':'Ball in play');
}
function updateIntervalStats(blue,red){
 if(careerPitch)updateTimeline();
 for(const {key,left,right} of intervalRows){
  const stat=side=>String(key==='yellow'?(side.yellows??0):(side[key]??0));
  const first=stat(blue),second=stat(red);
  if(left.textContent!==first)left.textContent=first;
  if(right.textContent!==second)right.textContent=second;
 }
 let event;
 for(let i=sim.events.length-1;i>=0;i--){
  const entry=sim.events[i];
  if(sim.time-entry.second>=300)break;
  if((intervalEvents.has(entry.type)||entry.type==='ball-out'&&entry.restartKind==='corner')&&entry.text){event=entry;break;}
 }
 const line=query('[data-quiet-event]');
 const message=event?(typeof stadiumClock==='function'?stadiumClock:format)(event.second)+' · '+event.text:'';
 writeCall(line,message);
}
function paint(alpha=1){
 const edit=editingShape||!!selectedSub||!!benchDrag||!!(careerPitch&&!query('.lab-bench').hidden);
 const quiet=!edit&&(fastForward||running&&scanning()||tv?.stats()&&!['half-time','ended','injury'].includes(sim.phase)&&!penaltyReady());
 const stadium=tv?.show(quiet,edit,clip?.instant);
 const actors=[];
 const target=sim.fullMatch?.half===2?'FT':'HT';
 const skip=query('[data-lab="skip-highlight"]');
 if(careerPitch){
  skip.textContent=clip?.instant?'Skip replay':'Skip';
  skip.setAttribute('aria-label',clip?.instant?'Skip replay':'Skip highlight');
  query('[data-quiet] b').textContent=fastForward?'Skipping to '+target:tv.stats()?'Match stats':'Between highlights';
 }
 const clipIndex=clip?Math.min(Math.floor(clip.cursor),clip.frames.length-1):0;
 const displayed=currentClipMoment();
 query('[data-quiet]').hidden=!quiet;
 query('[data-lab="skip-highlight"]').hidden=!clip||(clip.audioPlayed&&clip.event.type==='goal'&&!clip.instant);
 query('[data-shape-dock]').hidden=!editingShape;
 query('.lab-pitch-wrap').classList.toggle('is-scanning',quiet);
 query('.lab-pitch-wrap').classList.toggle('is-forming',editingShape);
 query('[data-shape-controls]').hidden=!fullMatch||sim.phase==='ended';
 query('[data-shape-hint]').hidden=!editingShape;
 query('[data-lab="edit-shape"]').textContent=editingShape?'Done':'Edit shape';
 query('[data-lab="edit-shape"]').setAttribute('aria-pressed',String(editingShape));
 query('[data-lab="edit-shape"]').disabled=!!sim.pendingInjury;
 query('[data-lab="reset-shape"]').hidden=!editingShape||!sim.teams[0].customAnchors;
 if(quiet){
  const [blue,red]=sim.stats;
  const totalPossession=blue.possession+red.possession;
  const percent=totalPossession?Math.round(100*blue.possession/totalPossession):0;
  const teams=query('[data-quiet-teams]'),names=sim.teams.map(team=>team.name).join(' v ');
  const share=query('[data-quiet-share]'),split=totalPossession?`${percent}% – ${100-percent}%`:'Awaiting kick-off';
  if(teams.textContent!==names)teams.textContent=names;
  if(share.textContent!==split)share.textContent=split;
  const bar=query('[data-quiet-bar]');
  if(bar.hidden!==!totalPossession)bar.hidden=!totalPossession;
  if(bar.value!==percent)bar.value=percent;
  updateIntervalStats(blue,red);
 }
 if(!quiet){
  const beforeFrame=displayed||previous;
  const now=clip?clip.frames[Math.min(clipIndex+1,clip.frames.length-1)]:simulationSnapshot(sim);
  const old=new Map(beforeFrame.players.map(p=>[p.id,p])),blend=reduced?1:clip?clip.cursor%1:alpha;
  const carrierId=(blend<.5?beforeFrame:now).ball.owner;
  let carrier=null;
  for(const p of now.players){const before=old.get(p.id)||p,x=before.x+(p.x-before.x)*blend,y=before.y+(p.y-before.y)*blend;const node=nodes.get(p.id);node.style.display=p.onField?'':'none';if(node.dataset.role!==p.role||node.dataset.shirt!==shirts[p.team]||node.dataset.playerName!==p.name||node.dataset.shirtNumber!==String(p.number)){node.dataset.role=p.role;node.dataset.shirt=shirts[p.team];node.dataset.playerName=p.name;node.dataset.shirtNumber=String(p.number);
    node.querySelector('title').textContent=`${p.name} · #${p.shirtNumber??p.number} · ${p.role}`;
    node.querySelector('.lab-number').textContent=p.number;node.setAttribute('aria-label',`${sim.teams[p.team].name}, number ${p.shirtNumber??p.number}, ${p.name}, ${p.role}`);node.querySelector('.lab-shirt').setAttribute('fill',p.role==='GK'?(p.team===0?'#e4af34':'#65a178'):shirts[p.team]);}
   const live=editingShape&&p.onField?sim.players.find(q=>q.id===p.id):null;
   if(live?.team===0){
    const name=live.name.split(' ').at(-1).slice(0,14);
    node.querySelector('.lab-shape-name').textContent=`${name} · ${Math.round(live.energy)}%`;
   }
   const position=editingShape&&p.onField?(shapeDrag?.id===p.id&&shapeDrag.point||formationPosition(sim,live)):{x,y};
   if(clip?.celebration&&clip.cursor>=clip.frames.length-1&&!editingShape){
    replayRun(position,clip.celebration.get(p.id),(clip.cursor-clip.frames.length+1)*STEP/1.5);
   }
   if(stadium){
    if(p.onField)actors.push({...position,id:p.id,team:p.team,role:p.role,number:p.number,col:node.querySelector('.lab-shirt').getAttribute('fill')});
    continue;
   }
   if(p.id===carrierId&&p.onField)carrier={...position,team:p.team};
   node.setAttribute('transform',`translate(${position.y*10} ${(105-position.x)*10})${live?.team===0?' scale(1.35)':''}`);
  }
  const height=Math.max(0,(beforeFrame.ball.z||0)*(1-blend)+(now.ball.z||0)*blend);query('[data-ball]').setAttribute('r',String(9+Math.min(height,16)*.45));
  const x=beforeFrame.ball.x+(now.ball.x-beforeFrame.ball.x)*blend,y=beforeFrame.ball.y+(now.ball.y-beforeFrame.ball.y)*blend;
  if(stadium)tv.draw(actors,x,y,height,carrierId);
  else{
   const marker=query('[data-ball-marker]'),shirtsGroup=query('[data-shirts]');
   const airborne=height>1.9;
   if(airborne&&marker.nextElementSibling===shirtsGroup)shirtsGroup.after(marker);
   else if(!airborne&&shirtsGroup.nextElementSibling===marker)shirtsGroup.before(marker);
   // The tactical shirts are much larger than a player's footprint.
   // Offset only a ball held at the player's feet, never a moving pass.
   const held=carrier&&height<.25&&Math.hypot(carrier.x-x,carrier.y-y)<1.2;
   const cy=held?Math.max(11,Math.min(1039,(105-carrier.x)*10+(carrier.team===0?-26:26))):(105-x)*10;
   const beside=held&&Math.abs(cy-(105-carrier.x)*10)<21;
   const cx=beside?carrier.y*10+(carrier.y>34?-27:27):y*10;
   for(const sel of ['[data-ball]','[data-ball-halo]']){
    query(sel).setAttribute('cx',cx);query(sel).setAttribute('cy',cy);
   }
  }
 }
 query('[data-restart]').hidden=sim.phase!=='restart'||!!sim.pendingInjury||penaltyReady()||watchingPenalty();query('[data-restart-status]').textContent=`Restart setup · ${Math.max(0,Math.ceil(sim.restartUntil-sim.time))}s`;query('[data-timing]').textContent=`Ball in play ${format(sim.timing?.live||0)} · Restart setup ${format(sim.timing?.stopped||0)}. Skipping setup advances the same simulation clock.`;
 query('[data-lab="full-match"]').setAttribute('aria-pressed',String(fullMatch));
 query('[data-lab="full-match"]').textContent=fullMatch?'Short tests':'Full match test';
 const forward=query('[data-lab="fast-forward"]');
 forward.hidden=!fullMatch||penaltyReady()||watchingPenalty()||['half-time','injury','ended'].includes(sim.phase);
 forward.textContent=careerPitch?(fastForward?'Stop':'Skip to '+target):(fastForward?'Stop fast-forward':'Fast-forward');
 forward.setAttribute('aria-label',fastForward?'Stop skipping':careerPitch?(target==='HT'?'Skip to half-time':'Skip to full-time'):'Fast-forward');
 query('[data-scenario]').disabled=fullMatch;
 query('[data-view-control]').hidden=!fullMatch;
 query('[data-speed-control]').hidden=!careerPitch&&highlights();
 query('[data-speed]').disabled=!careerPitch&&highlights();
 const flow=matchFlow(sim);
 const pair=fn=>flow.map(fn).join(' – ');
 query('[data-flow-spells]').textContent=`Average possession ${pair(row=>row.spells?row.meanSeconds.toFixed(1)+'s':'—')} · Under 5s ${pair(row=>row.shortSpells)}`;
 query('[data-flow-losses]').textContent=`Turnovers by own third / midfield / final third · ${sim.teams[0].name} ${flow[0].losses.join(' / ')} · ${sim.teams[1].name} ${flow[1].losses.join(' / ')}`;
 query('[data-flow-clearances]').textContent=`After clearing · Opponent controls within 5s ${pair(row=>row.quickOppositionRegains)} · Opponent shoots within 12s ${pair(row=>row.returnShots)}`;
 query('[data-score]').textContent=`${(clip?.instant?sim.score:displayed?.score??sim.score).join(' – ')}`;query('[data-clock]').textContent=sim.fullMatch?stadiumClock(clip?.instant?sim.time:displayed?.time??sim.time):format(sim.time)+' / '+format(sim.duration);
 query('[data-play-state]').textContent=clip?`${clip.instant?'Replay':'Highlight'} · ${stadiumClock(displayed.time)}${running?'':' · Paused'}`:sim.phase==='ended'?(fullMatch?'Full-time':'Test complete'):sim.phase==='half-time'?'Half-time':fastForward?'Fast-forwarding':!running?(sim.time===0?'Pre-match setup':'Paused'):sim.phase==='restart'?(({'direct':'Direct free kick','penalty':'Penalty kick','kickoff':'Kick-off','goal-kick':'Goal kick','throw-in':'Throw-in','corner':'Corner','indirect':'Indirect free kick'}[sim.restartKind]||'Restart')):sim.flight?.kind==='shot'?'Shot':sim.flight?.kind==='kick'?'Long keeper kick':sim.flight?.kind==='long-ball'?'Ball over the top':sim.flight?.kind==='cross'?'Cross into the box':sim.flight?.kind==='cutback'?'Cutback':sim.flight?.kind==='clearance'?'Headed clearance':`${sim.teams[sim.possession].name} possession`;
 const play=query('[data-lab="pause"]');
 const playLabel=sim.phase==='half-time'?'Start second half':sim.phase==='ended'?(careerPitch?'Match report':'Replay'):
  running||fastForward?'Pause':watchingPenalty()?'Resume penalty':penaltyReady()?'Watch penalty':'Play';
 play.textContent=careerPitch&&sim.phase==='half-time'?'2nd half':playLabel;
 play.setAttribute('aria-label',playLabel);
 const owner=sim.players.find(p=>p.id===(inspected||sim.ball.owner));query('[data-ball-owner]').textContent=owner?`${inspected?'Player':'Ball'}: #${owner.shirtNumber??owner.number} ${owner.name}`:sim.flight?'Ball in flight':'Loose ball';
 let recentGoal,recentFlag;
 for(let i=sim.events.length-1;i>=0;i--){
  const e=sim.events[i],age=sim.time-e.second;
  if(age>=3)break;
  if(e.type==='goal'&&age<2){recentGoal=e;break;}
  if(e.type==='offside'&&!recentFlag)recentFlag=e;
 }
 const recentCorner=lastCorner&&sim.time-lastCorner.second<3?lastCorner:null,latest=recentGoal||recentFlag||recentCorner||sim.events.at(-1);writeCall(query('[data-current]'),watchingPenalty()&&penaltyText?penaltyText:clip?replayCaption(displayed,clipIndex):quiet?intervalCommentary():(latest?.text||'Ready to play.'));if(!clip&&recentGoal&&!['ended','half-time'].includes(sim.phase))query('[data-play-state]').textContent='GOAL!';else if(!clip&&recentFlag&&!['ended','half-time'].includes(sim.phase))query('[data-play-state]').textContent='Offside · Indirect free kick';
 if(!careerPitch||!query('.career-match-stats').hidden){
 query('[data-through-balls]').textContent=sim.stats.map(row=>
  `${row.throughBallsCompleted||0}/${row.throughBalls||0}`).join(' – ');
 query('[data-one-twos]').textContent=sim.stats.map(row=>
  `${row.oneTwosCompleted||0}/${row.oneTwos||0}`).join(' – ');
 updateShotBreakdown(sim);
 const accuracy=sim.stats.map(row=>row.shots?Math.round(100*(row.shotsOnTarget||0)/row.shots)+'%':'—').join(' – ');
 query('[data-hit-post]').textContent=sim.stats.map(s=>s.woodwork||0).join(' – ');
 const accuracyCell=query('[data-shot-accuracy]');
 if(accuracyCell.textContent!==accuracy)accuracyCell.textContent=accuracy;
 query('[data-pass-attempts]').textContent=sim.stats.map(row=>row.passes).join(' – ');
 query('[data-pass-completion]').textContent=sim.stats.map(row=>
  row.passes?`${Math.round(100*row.completed/row.passes)}%`:'—').join(' – ');
 query('[data-goal-kicks]').textContent=sim.stats.map(row=>row.goalKicks||0).join(' – ');
 query('[data-shots]').textContent=sim.stats.map(s=>s.shots).join(' – ');query('[data-passes]').textContent=sim.stats.map(s=>s.completed).join(' – ');for(const [selector,key]of Object.entries({'[data-shots-on-target]':'shotsOnTarget','[data-injuries]':'injuries','[data-subs]':'substitutions','[data-fouls]':'fouls','[data-penalties]':'penalties','[data-yellows]':'yellows','[data-reds]':'reds','[data-knocks]':'knocks','[data-recycles]':'recycles','[data-switches]':'switches','[data-saves]':'saves','[data-parries]':'parries','[data-blocks]':'blocks','[data-long-balls]':'longBalls','[data-crosses]':'crosses','[data-cutbacks]':'cutbacks','[data-errant-passes]':'errantPasses','[data-aerials]':'aerials','[data-clearances]':'clearances'}))query(selector).textContent=sim.stats.map(st=>st[key]||0).join(' – ');query('[data-offsides]').textContent=sim.stats.map(s=>s.offsides||0).join(' – ');query('[data-corners]').textContent=sim.stats.map(s=>s.corners||0).join(' – ');query('[data-miscontrols]').textContent=sim.stats.map(s=>s.miscontrols||0).join(' – ');query('[data-long-kicks]').textContent=sim.stats.map(s=>s.longKicks||0).join(' – ');query('[data-carries]').textContent=sim.stats.map(s=>s.carries).join(' – ');
 const carrier=sim.players.find(p=>p.id===sim.ball.owner);query('[data-build-summary]').textContent=carrier?`#${carrier.shirtNumber??carrier.number} ${carrier.name}: ${assessBuildUp(sim,carrier).reason.toLowerCase()}.`:sim.flight?'Ball in flight; support and cover are moving.':'Both sides can collect the loose ball.';
 }
 const taker=penaltyReady()?onPitch(sim).find(p=>p.id===sim.restartTaker):null;
 const notice=query('[data-intervention]');
 if(careerPitch&&sim.phase==='half-time'&&!sim.pendingInjury){
  paintInterval(notice);
 }else{
 reviewingChange=false;
 intervalOffer=null;
 intervalNoteTime=-1;
 notice.classList.remove('half-time-briefing');
 if(sim.pendingInjury)pauseReason=sim.events.findLast(e=>e.type==='injury')?.text||'An injury needs a decision.';
 const intervention=sim.pendingInjury?`${pauseReason} Choose a replacement below or continue short-handed.`:
  taker&&!watchingPenalty()?`Penalty for ${sim.teams[taker.team].name}. ${taker.name} will take it.`:
  pauseReason?`${pauseReason} ${sim.phase==='half-time'?'Use Start second half when ready.':'Adjust your plan or press Play to continue.'}`:'';
 query('[data-intervention]').hidden=!intervention;
 query('[data-intervention]').textContent=intervention;
 }
 if(watchingPenalty()||taker){
  if(!['ended','half-time'].includes(sim.phase))query('[data-play-state]').textContent=running?'Penalty':'Penalty · Paused';
  
 }
 query('[data-lab="pause"]').disabled=!!sim.pendingInjury;query('[data-lab="step"]').disabled=!!sim.pendingInjury||sim.phase==='half-time'||penaltyReady()||watchingPenalty();updateBench();
 const total=sim.stats.reduce((n,s)=>n+s.possession,0),home=total?Math.round(sim.stats[0].possession/total*100):50;query('[data-possession]').textContent=`${home}% – ${100-home}%`;
 paintAssistant();
 updateMatchLog();
 query('[data-seed]').textContent=`Seed ${sim.seed}`;if(sim.time===0||Math.floor(sim.time)!==lastAdviceSecond){lastAdviceSecond=Math.floor(sim.time);updateAdvice();}if(inspected){const p=sim.players.find(p=>p.id===inspected);query('[data-instruction]').disabled=p.team!==0||!onPitch(sim).some(q=>q.id===p.id);query('[data-player-intent]').textContent=`Now: ${p.intent}. Energy ${Math.round(p.energy)}%.`;}
}
function groupedGoals(events,players){
 const byId=new Map(players.map(p=>[p.id,p.name]));
 const grouped=[new Map(),new Map()];
 const kicks=new Map(events.filter(e=>e.type==='shot').map(e=>[e.id,e.delivery]));
 for(const e of events){
  if(e.type!=='goal'||!grouped[e.team])continue;
  const key=e.actorId+':'+!!e.ownGoal,team=grouped[e.team];
  if(!team.has(key))team.set(key,{name:byId.get(e.actorId)||'Unknown scorer',own:!!e.ownGoal,goals:[]});
  const assist=!e.ownGoal&&e.actorId!==e.assistId&&byId.get(e.assistId);
  team.get(key).goals.push({minute:e.minuteLabel??Math.max(1,Math.min(90,Math.ceil(e.second/60))),assist:assist||null,penalty:!e.ownGoal&&kicks.get(e.shotId)==='penalty'});
 }
 return grouped;
}
function renderLiveGoals(){
 const box=query('[data-live-goals]');
 const teams=groupedGoals(sim.events,sim.players);
 box.hidden=!teams.some(t=>t.size);
 box.replaceChildren();
 teams.forEach((rows,team)=>{
  if(!rows.size)return;
  const section=document.createElement('section');
  const club=document.createElement('h4');
  club.textContent=sim.teams[team].name;
  section.append(club);
  for(const scorer of rows.values()){
   const name=document.createElement('strong');
   name.textContent=scorer.name+(scorer.own?' (OG)':'');
   section.append(name);
   for(const g of scorer.goals){
    const line=document.createElement('span');
    line.textContent=g.minute+'′'+(g.penalty?' (pen)':'')+(g.assist?' · Assist: '+g.assist:'');
    section.append(line);
   }
  }
  box.append(section);
 });
}
const careerIncidentTypes=new Set(['goal','card','penalty','injury','substitution','half-time','end','offside','block','miss']);
let logSource=null,logCursor=0,logIncidents=[];
function updateMatchLog(){
 if(logSource!==sim.events){
  logSource=sim.events;logCursor=0;logIncidents=[];
  query('[data-log]').replaceChildren();
  query('[data-live-goals]').hidden=true;
  query('[data-corner-shots]').textContent=query('[data-corner-goals]').textContent='0 – 0';
 }
 if(logCursor===sim.events.length)return;
 const recent=sim.events.slice(logCursor);
 if(!logCursor||recent.some(e=>e.type==='goal'))renderLiveGoals();
 if(!logCursor||recent.some(e=>e.type==='goal'||e.type==='shot')){
  const output=cornerOutput(sim.events);
  query('[data-corner-shots]').textContent=output.map(row=>row.cornerShots).join(' – ');
  query('[data-corner-goals]').textContent=output.map(row=>row.cornerGoals).join(' – ');
 }
 logCursor=sim.events.length;
 const additions=careerPitch?recent.flatMap(e=>{
  const penalty=(['goal','miss','save','block'].includes(e.type)||isPitchCorner(e))&&!!pitchPenaltyShot(e,sim.events);
  if(!careerIncidentTypes.has(e.type)&&!isPitchCorner(e)&&!(e.type==='save'&&e.onTarget)&&!penalty)return [];
  return [{...e,text:penaltyIncidentText(e.text,penalty)}];
 }):recent;
 if(!additions.length)return;
 const linkedSaves=new Set(additions.filter(isPitchCorner).map(e=>e.saveEventId).filter(Number.isInteger));
 logIncidents=[...logIncidents,...additions].filter(e=>!careerPitch||!linkedSaves.has(e.id)).slice(-12);
 query('[data-log]').replaceChildren(...logIncidents.slice().reverse().map(e=>{
  const li=document.createElement('li');
  const clock=document.createElement('time'),description=document.createElement('span');
  clock.textContent=stadiumClock(e.second);
  li.dataset.incident=e.type;
  writeCall(description,e.text);
  li.append(clock,description);
  return li;
 }));
}
function watchPenalty(){
 clearClip();
 // Move through retrieval and positioning on the same simulation clock.
 while(penaltyReady()&&sim.restartUntil-sim.time>1.3)advance(false);
 penaltyUntil=sim.restartUntil+3.5;
 const taker=onPitch(sim).find(p=>p.id===sim.restartTaker);
 penaltyText=taker?`${taker.name} steps up to take the penalty.`:'';
 previous=simulationSnapshot(sim);
 running=true;
}

function advance(visual=true){
 if(visual)previous=simulationSnapshot(sim);
 const phase=sim.phase;
 const serial=sim.serial;
 stepSimulation(sim);
 rememberFrame();
 if(visual&&sim.phase!==phase)previous=simulationSnapshot(sim);
 const interrupted=(sim.serial!==serial||pendingParry&&sim.flight?.passEvent!==pendingParry.id)&&consumeEvents();
 if(penaltyUntil!==null&&!watchingPenalty()){
  lastHighlight=penaltyText||lastHighlight;
  penaltyUntil=null;
  penaltyText='';
 }
 if(sim.phase==='ended'){running=false;fastForward=false;}
 if(careerPitch&&interrupted){
  if(sim.pendingInjury)showCareerControls(query('.lab-bench'));
  else if(sim.phase==='half-time')showCareerControls(null);
  checkpointCareer();
 }else if(careerPitch&&sim.phase==='ended')checkpointCareer();
 return interrupted;
}
function advanceBatch(limit,keepGoing){
 const deadline=performance.now()+(fastForward?24:9);
 let count=0;
 while(count<limit&&keepGoing()&&performance.now()<deadline){
  advance(false);
  count++;
 }
 previous=simulationSnapshot(sim);
 return count;
}
let lastSkipPaint=0;
function frame(timestamp){
 if(disposed)return;
 if(lastFrame===null)lastFrame=timestamp;
 const elapsed=Math.max(0,Math.min(.15,(timestamp-lastFrame)/1000));
 lastFrame=timestamp;
 if(!document.hidden){
  if(fastForward){
   advanceBatch(2400,()=>fastForward);
   if(!fastForward||timestamp-lastSkipPaint>140){paint(1);lastSkipPaint=timestamp;}
  }else if(running&&clip){
   // Playback speed only affects the run-up. Keep celebrations readable even at 8x.
   const end=clip.frames.length-1;
   const pace=clip.instant ? ((end-clip.cursor)*STEP<1.5?.68:1) :clip.cursor>=end?1.5:careerPitch?speed:1.5;
   const next=clip.cursor+elapsed*pace/STEP;
   clip.cursor=clip.cursor<end?Math.min(end,next):next;
   if(clip.cursor>=clip.frames.length-1&&!clip.audioPlayed){
    clip.audioPlayed=true;
    celebrateGoal(clip.event);
    matchReaction(clip.event);
   }
   const goal=careerPitch&&clip.event.type==='goal';
   const hold=goal?(clip.instant ? .75 : 6.8):(clip.celebration?3:1.33);
   if(clip.cursor>=clip.frames.length-1+hold*(clip.instant ? .68 : 1.5)/STEP){
    if(goal&&!clip.instant&&tv.replay(clip.event)&&!tv.stats()&&clip.frames.length>2){
     clip.instant=true;clip.cursor=Math.max(0,end-Math.round(8/STEP));clip.celebration=null;tv.reset();
     query('[data-goal-strip]').hidden=true;root.removeAttribute('data-celebrate');
    }else{clearClip();previous=simulationSnapshot(sim);}
   }
   paint(1);
  }else if(running&&scanning()){
   accumulator=Math.min(40,accumulator+elapsed*(assistantNote?20:careerPitch?({1:90,2:125,4:170,8:220}[speed]||125):100));
   const count=advanceBatch(Math.floor(accumulator/STEP),()=>running&&scanning());
   accumulator=running&&scanning()?accumulator-count*STEP:0;
   paint(1);
  }else if(running){
   accumulator+=elapsed*(watchingPenalty()?1:highlights()?1.5:speed);
   let guard=0;
   while(running&&!clip&&!scanning()&&accumulator>=STEP&&guard++<16){
    advance();
    accumulator-=STEP;
   }
   if(!running||clip||scanning())accumulator=0;
   paint(running&&!scanning()?Math.min(1,accumulator/STEP):1);
  }
  syncMatchAudio();
  if(careerPitch&&Date.now()-lastCheckpoint>=15000&&(running||fastForward))checkpointCareer();
 }
 requestAnimationFrame(frame);
}
function restart(seed=sim.seed,scenario=query('[data-scenario]').value,autoplay=false){
 const custom=sim.teams[0].shape===formations[0]?sim.teams[0].customAnchors:null;
 stopShapeEdit();
 fastForward=false;clearClip();lastCorner=null;penaltyUntil=null;penaltyText='';lastHighlight='';benchSignature='';query('[data-sub-feedback]').textContent='';runGeneration++;ambience?.setContext('off');const clubs=ratedFixture();
 shirts=matchShirtColours(clubs,homeSide);
 const rosters=clubs&&useLineups?clubs.map(club=>clubRosters.get(club.id)):null;
 sim=createSimulation({seed,scenario,profile,strengths,preset:appliedPreset,managedTeam:0,fullMatch,clubs,homeSide,rosters,formations});
 if(fullMatch&&custom){
  sim.teams[0].customAnchors=structuredClone(custom);
  for(const p of onPitch(sim).filter(p=>p.team===0&&p.role!=='GK')){
   if(custom[p.number-1])p.role=custom[p.number-1][2];
  }
 }
 sim.teams[0].plan={...appliedPlan};for(const [id,instruction]of Object.entries(initialInstructions))instructPlayer(sim,id,instruction);
 pauseReason=sim.events.findLast(e=>e.type==='injury'&&e.team===0||e.type==='penalty'||e.type==='card'&&e.colour==='red'||e.type==='knock'&&e.team===0)?.text||'';previous=simulationSnapshot(sim);accumulator=0;lastFrame=null;eventCursor=sim.events.length;inspected=null;query('.lab-player-instructions').hidden=true;lastAdviceSecond=-1;
 running=autoplay&&!reduced;syncPlanControls();syncAudio();paint();
}
function inspectPlayer(id){
 if(careerPitch)showCareerControls(query('.career-match-stats'));
 const p=sim.players.find(p=>p.id===id);if(!p)return;inspected=id;const panel=query('.lab-player-instructions');panel.hidden=false;panel.open=true;query('[data-selected-player]').textContent=`${sim.teams[p.team].name} · #${p.shirtNumber??p.number} ${p.name}`;query('[data-player-attributes]').textContent=`${p.role==='GK'?`Handling ${Math.round(p.handling)} · Reflexes ${Math.round(p.reflexes)} · Distribution ${Math.round(p.pass)}`:`Passing ${Math.round(p.pass)} · Finishing ${Math.round(p.finish)} · Dribbling ${Math.round(p.dribbling)} · Heading ${Math.round(p.heading)} · Pace ${Math.round(Math.max(0,Math.min(100,(p.pace-3)*25)))} · Acceleration ${Math.round(p.acceleration)} · Agility ${Math.round(p.agility)}`}  · Off-ball ${Math.round(p.offball)} · Decisions ${Math.round(p.decisions)} · Discipline ${Math.round(p.discipline)} · Teamwork ${Math.round(p.teamwork)}`;const control=query('[data-instruction]');control.disabled=p.team!==0;control.value=p.instruction;for(const option of control.options)option.disabled=p.role==='GK'&&!['hold','auto'].includes(option.value);paint(1);
}
root.addEventListener('click',event=>{
 const card=event.target.closest('[data-bench-player]:not(:disabled)');
 if(card){
  if(!suppressBenchClick)selectSub(selectedSub===card.dataset.benchPlayer?null:card.dataset.benchPlayer);
  return;
 }
 const target=selectedSub&&pitchSubTarget(event.target);
 if(target){openSubReview(target,selectedSub);return;}
 const person=event.target.closest('[data-player-id]');if(person){if(!editingShape)inspectPlayer(person.dataset.playerId);return;}
 const action=event.target.closest('[data-lab]')?.dataset.lab;if(!action)return;
 if(careerPitch&&['full-match','replay','mismatch','even','new','club-ratings'].includes(action))return;
 if(careerPitch&&action==='save-exit'){running=false;fastForward=false;checkpointCareer(true);paint(1);return;}
 if(careerPitch&&action==='pause'&&sim.phase==='ended'){
  if(!finishing){
   finishing=true;
   careerHost.finish(window,sim).then(saved=>{
    if(!saved)query('[data-career-status]').textContent='Could not record the result.';
   }).catch(()=>{query('[data-career-status]').textContent='Could not record the result.';})
    .finally(()=>{finishing=false;});
  }
  return;
 }
 if(action.startsWith('interval-')){handleInterval(action);return;}
 if(action==='assistant-apply'||action==='assistant-dismiss'){
  if(adviceReceipt||!assistantNote||query('[data-live-assistant]').hidden)return;
  if(action==='assistant-apply'){
   const check=matchObservation(sim,seenObservations);
   if(!check||check.id!==assistantNote.id||query('[data-lab="assistant-apply"]').disabled){
    assistantNote=null;nextAssistantCheck=0;paint(1);return;
   }
   const {key,value}=assistantNote;
   if(adjustPlan(sim,0,key,value)){
    lastOrder=null;
    appliedPlan={...sim.teams[0].plan};
    draftPlan={...draftPlan,[key]:value};
    confirmAdvice(PLAN_OPTIONS[key].label+' · '+PLAN_OPTIONS[key].values[value]+' applied.');
    syncPlanControls();
   }
  }
  seenObservations.add(assistantNote.id);
  if(assistantPhase===1)nextAssistantCheck=Infinity;
  assistantNote=null;
  checkpointCareer();
  paint(1);
  return;
 }
 if(action==='skip-highlight'){
  if(!clip)return;
  if(careerPitch&&clip.event.type==='goal'&&!clip.audioPlayed){
   clip.cursor=clip.frames.length-1;running=true;paint(1);return;
  }
  if(!clip.audioPlayed)matchReaction(clip.event);
  celebrateGoal(clip.event);
  clearClip();
  previous=simulationSnapshot(sim);
  accumulator=0;
  lastFrame=null;
  paint(1);
  query('[data-lab="pause"]').focus({preventScroll:true});
  return;
 }
 if(action==='finish-shape'){
  if(!editingShape)return;
  stopShapeEdit();
  paint(1);
  checkpointCareer();
  query('[data-lab="edit-shape"]').focus({preventScroll:true});
  return;
 }
 if(action==='edit-shape'&&fullMatch&&sim.phase!=='ended'&&!sim.pendingInjury){
  if(editingShape)stopShapeEdit();
  else{clearClip();editingShape=true;running=false;fastForward=false;accumulator=0;lastFrame=null;}
 }
 if(action==='reset-shape'&&editingShape){resetFormationPositions(sim,0);}
 if(['pause','step','skip-setup','fast-forward'].includes(action)&&editingShape)stopShapeEdit();
 if(action==='club-ratings'){void toggleClubRatings();return;}
 if(sim.pendingInjury&&['pause','step','skip-setup'].includes(action))return;
 if(action==='substitute'){useSub(query('[data-sub-out]').value,query('[data-sub-in]').value);return;}
 if(action==='cancel-subs'){cancelQueuedSubstitutions(sim,0);query('[data-sub-feedback]').textContent='Queued changes cancelled.';}
 if(action==='continue-injury'){continueAfterInjury(sim);pauseReason='';previous=simulationSnapshot(sim);query('[data-sub-feedback]').textContent='Continuing short-handed.';}
 if(action==='full-match'){
  fullMatch=!fullMatch;
  if(!fullMatch)useClubRatings=false;
  restart();
 }
 if(action==='fast-forward'&&!penaltyReady()&&!watchingPenalty())clearClip();
 if(action==='fast-forward'&&!penaltyReady()&&!watchingPenalty()&&fullMatch&&!['half-time','injury','ended'].includes(sim.phase)){
  pauseReason='';
  running=false;
  if(!fastForward&&sim.time===0&&pendingPlan())applyDraft();
  if(careerPitch)showCareerControls(null);
  fastForward=!fastForward;accumulator=0;lastFrame=null;
 }
 if(action==='pause'){
  if(careerPitch&&!running&&!fastForward&&!sim.pendingInjury)showCareerControls(null);
  pauseReason='';
  if(fastForward){fastForward=false;}
  else if(sim.phase==='half-time'){
   adviceReceipt='';
   startSecondHalf(sim);
   penaltyUntil=null;
   penaltyText='';
   clearClip();
   previous=simulationSnapshot(sim);
   running=true;
  }else if(sim.phase==='ended')restart(sim.seed,undefined,true);
  else if(!running&&penaltyReady()&&!watchingPenalty())watchPenalty();
  else if(!running&&sim.time===0&&pendingPlan()){applyDraft();running=true;}
  else running=!running;
  if(running&&sound&&careerPitch)enableAudio();
  accumulator=0;
  lastFrame=null;
 }
 if(action==='mismatch'){strengths=['elite','lower'];restart();}if(action==='even'){strengths=['standard','standard'];restart();}
 if(action==='apply')applyDraft();if(action==='replay')restart(sim.seed,undefined,true);if(action==='new')restart((sim.seed+1)>>>0);
 if(action==='skip-setup'){fastForward=false;const wasRunning=running;running=false;let interrupted=false;for(let i=0;i<700&&sim.phase==='restart'&&!interrupted;i++)interrupted=advance(false);running=wasRunning&&!interrupted&&!sim.pendingInjury&&sim.phase!=='ended';previous=simulationSnapshot(sim);accumulator=0;lastFrame=null;}
 if(action==='step'&&sim.phase!=='half-time'){pauseReason='';running=false;fastForward=false;const serial=sim.serial,budget=200+(sim.phase==='restart'?Math.ceil(Math.max(0,sim.restartUntil-sim.time)/STEP):0);for(let i=0;i<budget&&sim.serial===serial&&sim.phase!=='ended';i++)advance();previous=simulationSnapshot(sim);accumulator=0;}
 if(action==='sound'){
  sound=!sound;
  updateSoundControl();
  if(sound)enableAudio();
  checkpointCareer();
 }
 if(action==='export'){
  const report={prototype:'CLUBLINE 99 spatial match lab',version:'1.221.0',seed:sim.seed,scenario:sim.scenario,setup:{fullMatch,formations:sim.teams.map(t=>t.shape),clubs:ratedFixture()?.map(({id})=>id)??null,homeSide:ratedFixture()?homeSide:null,databaseLineups:sim.teams.every(team=>team.rosterBased),view:highlights()?view:'full',profile,strengths:[...strengths],preset:appliedPreset,plan:appliedPlan,instructions:initialInstructions},state:sim,limits:'Experimental passage with basic restarts and received-pass offside. Full-match tests use fixed pitch orientation and two 45-minute halves. Pending penalties can extend a half. General added time and further calibration remain open. Injury decisions and a five-player lab bench are active. Basic contact fouls, penalties, advantage, cards and temporary knocks are active. No VAR.'};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`Clubline-match-test-${sim.seed}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 syncAudio();paint(1);
 if(careerPitch&&!running&&!fastForward)checkpointCareer();
});
root.addEventListener('keydown',event=>{
 if(editingShape){
  if(event.key==='Escape'){stopShapeEdit();paint(1);return;}
  if(!event.target.matches('[data-player-id]'))return;
  const player=draggablePlayer(event.target.dataset.playerId);
  const delta={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[event.key];
  if(!player||!delta)return;
  event.preventDefault();
  const {x,y}=formationPosition(sim,player);
  const step=(values,value,direction)=>direction>0?values.find(option=>option>value)??value
   :direction<0?values.findLast(option=>option<value)??value:value;
  const moved=moveFormationPosition(sim,player.id,{x:step(formationGrid.depths,x,delta[0]),y:step(formationGrid.lanes,y,delta[1])});
  if(moved)checkpointCareer();
  paint(1);
 }else if(event.target.matches('[data-player-id]')&&['Enter',' '].includes(event.key)){
  event.preventDefault();
  const target=selectedSub&&pitchSubTarget(event.target);
  if(target)openSubReview(target,selectedSub);
  else inspectPlayer(event.target.dataset.playerId);
 }
});
root.addEventListener('change',event=>{
 const el=event.target;
 if(el.matches('[data-view]')){
  stopShapeEdit();
  view=el.value;
  clearClip();
  checkpointCareer();
  accumulator=0;
  lastFrame=null;
  previous=simulationSnapshot(sim);
  syncAudio();
 }
 if(el.matches('[data-speed]')){
  speed=Number(el.value);checkpointCareer();
  try{if(careerPitch)localStorage.setItem('clubline-match-speed',String(speed))}catch{}
 }
 if(el.matches('[data-tactic]')){draftPreset=el.value;draftPlan={...PRESETS[draftPreset]};syncPlanControls();}
 if(el.matches('[data-plan-field]')){draftPlan[el.dataset.planField]=el.value;syncPlanControls();}
 if(el.matches('[data-rated-club]')){
  if(clubCatalog?.has(el.value)){clubIds[Number(el.dataset.ratedClub)]=el.value;restart();}
 }
 if(el.matches('[data-formation]')&&fullMatch){
  const team=Number(el.dataset.formation),shape=labShape(el.value);
  if(formations[team]!==shape){
   formations[team]=shape;
   if(team===0)initialInstructions={};
   restart();
  }
 }
 if(el.matches('[data-rated-lineups]')){useLineups=el.checked;restart();}
 if(el.matches('[data-rated-venue]')){
  homeSide=['0','1'].includes(el.value)?Number(el.value):null;
  restart();
 }
 if(el.matches('[data-strength]')){strengths[Number(el.dataset.strength)]=el.value;restart();}
 if(el.matches('[data-profile]')){profile=el.value;restart();}
 if(el.matches('[data-instruction]')&&inspected&&instructPlayer(sim,inspected,el.value)){
  initialInstructions[inspected]=el.value;
  checkpointCareer();
 }
 if(el.matches('[data-scenario]'))restart();paint(1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;fastForward=false;accumulator=0;lastFrame=null;checkpointCareer();}syncAudio();paint(1);});
window.addEventListener('pagehide',()=>{disposed=true;running=false;fastForward=false;ambience?.stop();});
if(careerPitch?.autoKick&&!reduced&&!document.hidden&&sim.time===0){running=true;syncAudio();}
if(reduced)query('[data-current]').textContent='Reduced motion: press Play or Next action.';
syncPlanControls();paint();requestAnimationFrame(frame);

window.addEventListener('pageshow',event=>{if(event.persisted){disposed=false;running=false;lastFrame=null;accumulator=0;syncAudio();paint(1);requestAnimationFrame(frame);}});

query('[data-loading]').remove();
