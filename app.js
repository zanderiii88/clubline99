import {ranked as worldRows} from './background.js?v=1.260.0';
import {clubMovements,recordTransfer} from './transfer-history.js?v=1.194.1';
import {cycleStadiumField,stadiumChoice,buildDurationLabel} from './stadium-cycling.js?v=1.126.0';
import {passageOfPlay} from './match-commentary.js?v=1.125.0';
import {applyHistoricalManagers,managerNameText} from './historical-managers.js?v=1.260.0';
import {stadiumSectionReview} from './stadium-review.js?v=1.120.0';
let stadiumVisual='preview';
function stadiumVisualMode(){return stadiumVisual==='target'&&!career.stadiumBlueprint?'preview':stadiumVisual;}
function stadiumVisualControls(){const view=stadiumVisualMode();return `<div class="stadium-visual-controls" role="group" aria-label="Stadium comparison">${[['built','Built ground'],['preview','Current preview'],['target','Saved target']].map(([id,label])=>`<button class="btn slim ${view===id?'selected':''}" data-action="stadium-visual" data-view="${id}" aria-pressed="${view===id}" ${id==='target'&&!career.stadiumBlueprint?'disabled':''}>${label}</button>`).join('')}</div><p class="compact-note">${view==='built'?'Showing the built ground and current closures. Switch to Current preview to see your edits.':view==='target'?'Showing the saved target design after completion, without scaffolding. This is a plan; it does not change current capacity or start works.':'Showing your current design preview with active works marked. Editing and section selection apply to this preview.'}</p>`;}
function stadiumComparisonScene(c,draft){const view=stadiumVisualMode(),rows=stadiumSectionReview(career,draft),layout=view==='built'?career.stadium:view==='target'?restoreStadiumBlueprint(career):draft,motion={ambient:true,phase:'idle',designChanges:rows.filter(r=>r.previewChanged).map(r=>r.id),designClosed:rows.filter(r=>r.closed).map(r=>r.id),designTargets:rows.filter(r=>r.targetRemaining).map(r=>r.id)};return sceneSvg({...c,colour:myColour()},career.site,false,false,'designer',layout,view==='preview'?selectedStands:null,motion,view==='target'?[]:career.construction||[]);}
function stadiumVisualCapacity(c,draft){const view=stadiumVisualMode(),layout=view==='built'?career.stadium:view==='target'?restoreStadiumBlueprint(career):draft;return `${capacity(layout,c).toLocaleString('en-GB')} design capacity · ${view==='built'?'Built ground':view==='target'?'Saved target':'Current preview'}`;}
function stadiumSectionState(r){return [r.closed?'Closed for works until '+r.opens:null,r.previewChanged?'Preview change':null,r.targetRemaining?'Saved target pending':null,r.targetBuilt?'Saved target already built':null].filter(Boolean);}
function stadiumSectionLegend(){return '<div class="stadium-section-legend"><span class="section-closed">Closed for works</span><span class="section-preview">Preview change</span><span class="section-target">Saved target pending</span><span class="section-built">Saved target already built</span><span>Yellow outline: selected</span></div>';}
function stadiumChangeRegister(rows){const changed=rows.filter(r=>stadiumSectionState(r).length),labels={stand:STANDS,roof:ROOFS,rear:REARS,finish:FINISHES},describe=(from,to)=>['stand','roof','rear','finish','frontage'].filter(k=>(from[k]??'plain')!==(to[k]??'plain')).map(k=>{const show=v=>labels[k]?.[v]?.label||labels[k]?.[v]||v||'plain';return k+': '+show(from[k])+' → '+show(to[k]);}).join('; ');return `<details class="stadium-change-register"><summary>Section change register · ${changed.length}</summary><p>Saved plans need approval and payment for each phase.</p>${changed.map(r=>`<article><h4>${html(stadiumSectionLabel(r.id))}</h4><p>${html(stadiumSectionState(r).join(' · '))}</p><p>Built: ${html(STANDS[r.built.stand].label)}. Preview: ${html(describe(r.built,r.preview)||'No change')}.</p>${r.target?`<p>Saved target: ${html(describe(r.built,r.target)||'Matches the built ground')}.</p>`:''}</article>`).join('')||'<p>No changes, closures or phases to show.</p>'}</details>`;}
import {seasonStories} from './season-stories.js?v=1.117.0';
let seasonStoryScope='club';
function seasonStoriesPanel(){
 const feed=seasonStories(career,source,{scope:seasonStoryScope},clubName);
 const links=s=>`${s.playerId?newsAction({playerId:s.playerId}):''}${s.reportDate?newsAction({reportDate:s.reportDate}):''}${s.clubId?`<button class="btn slim" data-action="browse-club" data-club="${html(s.clubId)}">${s.otherClubId?html(clubName(s.clubId)):'Club & current manager'} →</button>`:''}${s.otherClubId?`<button class="btn slim" data-action="browse-club" data-club="${html(s.otherClubId)}">${html(clubName(s.otherClubId))} →</button>`:''}${s.press?'<button class="btn slim" data-action="media-open">Press room →</button>':''}${s.history?routeCard('Club records & history','organiser','club-history'):''}`;
 return `<section class="season-stories"><h2>Season stories</h2><p>Follow the chapters recorded in your career. ${feed.reportCount} competitive club report${feed.reportCount===1?'':'s'} retained this season.</p><div class="journey-actions" role="group" aria-label="Story scope">${[['club','Your club'],['division','Around your division']].map(([scope,label])=>`<button class="btn slim ${seasonStoryScope===scope?'selected':''}" data-action="season-story-scope" data-scope="${scope}" aria-pressed="${seasonStoryScope===scope}">${label}</button>`).join('')}${routeCard('League newsroom','organiser','news')}</div><p class="compact-note">${seasonStoryScope==='club'?'Current-season club records and the next competitive meeting. Older careers may have gaps in tracking.':'Appointments and selected results from the last 30 calendar days this season, involving clubs currently in your division. Cup meetings can appear too.'} These stories add no morale effects and never advance time or change selection.</p><div class="season-story-grid">${feed.items.map(s=>`<article class="season-story"><small>${html(s.group)} · ${fmtDate(s.date)}</small><h3>${html(s.title)}</h3><p>${html(s.text)}</p><details><summary>Behind this story</summary><p>${html(s.evidence)}</p></details><div class="journey-actions">${links(s)}</div></article>`).join('')||'<p>No stories yet.</p>'}</div></section>`;
}
import {matchWeek} from './match-week.js?v=1.114.0';
let matchWeekDays=14;
import {leagueNews,NEWS_CATEGORIES} from './league-news.js?v=1.114.0';
let leagueNewsView={category:'all',scope:'all',days:30,query:'',limit:40};
import {validStadiumBlueprint,saveStadiumBlueprint,restoreStadiumBlueprint,remainingBlueprintSections,stadiumPhases} from './stadium-blueprint.js?v=1.174.0';
import {validStadiumHistory} from './stadium-history.js?v=1.109.0';
import {stadiumProject,activeStadiumProject} from './stadium-project.js?v=1.108.0';
import {youthOpportunities} from './youth-opportunities.js?v=1.260.0';
import {recordTacticalState,recordTacticalMinute,sealTacticalRecord,tacticalSpells} from './tactical-review.js?v=1.102.0';
import {sellerAssessment} from './seller-assessment.js?v=1.101.0';
import {initialiseAIFunding,refreshAIFunding} from './ai-transfer-funding.js?v=1.260.0';
import {pressStories,declineBid,buyerAssessment,clubTransferFunds,settleClubFee,transferOfferDay} from './transfer-interest.js?v=1.260.0';
import {successionPlan} from './succession-planning.js?v=1.260.0';
import {recordLocalReaction,clubRivals,initialiseMedia,refreshMedia,mediaDay,pendingMedia,respondMedia,mediaChoices,postMatchMedia,settleMediaResults,validMedia,relationshipLabel,managerPersonality} from './manager-media.js?v=1.260.0';
let mediaOpen=null;
import {retirementOutlook} from './retirement-planning.js?v=1.95.0';
import {registerRealNames,applyRealNames,nameTranslator} from './real-names.js?v=1.93.0';
import {normalisePitchContinuity,restoreMatchControl,validLiveMatch} from './match-control.js?v=1.221.0';
import {developmentAssessment} from './development-context.js?v=1.260.0';
import {commercialIncome,runningCosts,transferFunds,attendanceShare,financeWeek,cashOutlook} from './finance-model.js?v=1.124.0';
import {mergeScotland,scottishClub,scottishCareer,domesticCupName,HAMPDEN_CLUB} from './scottish-world.js?v=1.89.0';
import {scottishCupRounds} from './scottish-cups.js?v=1.93.0';
import {formationAdvice} from './formation-guide.js?v=1.88.0';
import {assignSquad} from './squad-selection.js?v=1.87.0';
import {fixtureWorkload,rotationAdvice} from './squad-planning.js?v=1.85.0';
import {leagueSituation,leagueSnapshot,leagueChanges,runInRival,competitionProgress} from './season-context.js?v=1.93.0';
import {matchObservations} from './assistant-report.js?v=1.260.0';
import {observeClubHistory,validClubHistory} from './club-history.js?v=1.80.0';
import {initialisePlayerProgress,trackPlayer,recordPlayerProgress,progressSummary,playerTotals,youthAdvice,validPlayerProgress} from './player-progress.js?v=1.260.0';
import {SQUAD_ROLES,expectedRole,termsDemand,negotiationStatus,negotiateTerms,validTerms,commitTerms,roleAssessment} from './negotiations.js?v=1.90.0';
import {HISTORICAL_WINNERS} from './historical-winners.js?v=1.74.0';
import {generatedIdentity,COUNTRIES,flagMarkup,initialiseNationalities} from './nationalities.js?v=1.260.0';
import {managerMomentum,dismissPlayerManager,initialiseManagers,managerFor,managerDay,recordManagerResults,boardReviewDay,pendingBoardReview,appointPlayerManager} from './managers.js?v=1.260.0';
import {applyForManagerJob,availableManagerJobs,managerJobOffer,reviewEmployment,updateManagerMarket,validEmployment} from './employment.js?v=1.193.0';
let boardReviewOpen=null;
import {encodeCareer,decodeCareer} from './career-storage.js?v=1.74.0';
import {worldTransferDay,playerCharacter,selectionResponse,rivalWins} from './world-transfers.js?v=1.260.0';
import {youthReadiness} from './world-development.js?v=1.260.0';
import {registrationLimit,registerNumber,loanCandidates,loanDestinations,acceptLoan,returnLoan,recordLoanMinutes,loanDay} from './loans.js?v=1.260.0';
let loanReviewPlayer=null;
import {attributes,attributeGroups,attributeEstimate,attributeImpact} from './player-attributes.js?v=1.74.0';
import {normaliseName,playerAliases} from './player-aliases.js?v=1.74.0';
let renewalDraft=null,loanReportPlayer=null;
let comparisonPlayer=null,comparisonOther=null,comparisonQuery='',comparisonScope='own';
let comparisonFilters={league:'',club:'',nationality:'',position:'',free:''};
import {initialiseFreeAgents} from './free-agents.js?v=1.116.0';
import {ensureSeasonReview,validSeasonReviews} from './season-review.js?v=1.124.0';
import {UC_ID,UC_OPENING_ENGLISH,initialiseUC,progressUC,resolveUC,rolloverUC,validUC,ucFixtures,ucQualified} from './uefa-cup.js?v=1.260.0';
import {europeanKit} from './european-kit.js?v=1.74.0';
import {CL_ID,clSlots,clQualified,initialiseCL,progressCL,resolveCL,rolloverCL,validCL,clGroupTable,clFixtures} from './champions-league.js?v=1.260.0';
import {fixtureVenue,assignVenue,inferredVenueId,validVenue} from './venues.js?v=1.193.0';
import {WEMBLEY_CLUB,WEMBLEY_SITE} from './wembley-world.js?v=1.74.0';
import {CUP_ID,CUP_ROUNDS,initialiseCup,resolveCup,progressCup,rolloverCup,validCup,cupFixtures} from './league-cup.js?v=1.93.0';
import {FA_ID,FA_ROUNDS,initialiseFA,resolveFA,progressFA,rolloverFA,validFA,faFixtures} from './fa-cup.js?v=1.93.0';
import {cupName as baseCupName,isCup,dayFixtures,relevantFixture,prepareMatchday,pendingDraw,initialiseMatchdays,validMatchdays,announceDraws} from './matchday.js?v=1.93.0';
let statsCompetition=null,cupSelectedRound=null;
const cupName=id=>baseCupName(id,career);
const cupState=id=>id===UC_ID?career.uefaCup:id===CL_ID?career.championsLeague:id===FA_ID?career.faCup:career.leagueCup;
const cupRounds=id=>scottishCareer(career)?scottishCupRounds(id):id===FA_ID?FA_ROUNDS:CUP_ROUNDS;
const cupStage=f=>f.competition===UC_ID?'UEFA Cup · '+(career.uefaCup?.rounds[f.ucRound]?.name||'Cup'):f.competition===CL_ID?'Champions League · '+(career.championsLeague?.stages[f.clStage]?.name||'Group stage')+(f.group?' · Group '+f.group:''):cupName(f.competition)+' · '+(cupRounds(f.competition)[f.cupRound]?.name||'Cup')+(f.replay?' replay':'');
const contextCup=()=>statsCompetition!==null?statsCompetition:match?.competition||nextFixture()?.competition;
const playedFor=id=>contextCup()===UC_ID?career?.ucPlayedFor?.[id]:contextCup()===CL_ID?career?.clPlayedFor?.[id]:contextCup()===FA_ID?career?.faPlayedFor?.[id]:career?.cupPlayedFor?.[id];
import {domesticClub,DIVISIONS,startingDivision,divisionOf,divisionInfo,divisionClubs,divisionLeague,makeSchedule,initialiseDivisions,divisionTable,regularComplete,resolvePlayoff,progressPlayoffs,seasonReady,rolloverDivisions,tableZone,seasonPrize} from './divisions.js?v=1.93.0';
let browsedDivision=null;
const competitionId=()=>browsedDivision||divisionOf(career);
const ownDivisionName=()=>divisionInfo(divisionOf(career)).name;
const ownLeague=()=>divisionLeague(career,source);
import {updateChecklist,checklistRows,setChecklistChecked} from './manager-checklist.js?v=1.74.0';
import {dressingRoomStyle,CLUB_STORIES,BOOKING_TYPES,validClubLife,initialiseClubLife,advanceClubLife,resolveClubStory,respondToBooking,activeStadiumEvent,bookingConflict,bookingWindow} from './club-events.js?v=1.221.0';
import {clubPayroll,clubWageOutlook} from './wage-planning.js?v=1.116.0';
import {WELCOME_STOPS,topClubPlayers} from './career-guidance.js?v=1.74.0';
import {formationPitch} from './formation-board.js?v=1.74.0';
import {registerScottishSites,registerEuropeanSites,fixedSurroundings,fixedSiteError} from './fixed-surroundings.js?v=1.193.0';
import {offerFriendlies,respondToFriendly,expireFriendlies,friendlyEstimate} from './friendlies.js?v=1.89.0';
import {playerMatchInsight,MATCH_PACES,paceLevel,stepPace} from './match-insight.js?v=1.169.0';
import {investmentStatus,investInClub,advanceClubInvestments,facilityLevel,investmentAdvice} from './club-investment.js?v=1.91.0';
let fundingReview=null,selectionPreview=null;
import {seasonSchedule,extendSeason,positionRank,comparePositions,monthDays,shiftMonth,calendarEvents} from './season-calendar.js?v=1.74.0';
let calendarMonth=null,calendarDay=null;
let calendarAdvancing=false,calendarBatch=false,drawFlowOpen=false;
let calendarRunTarget=null,calendarAdvanceTarget=null,calendarStopRequested=false;
let playerReturnRoute=null,swapFeedback=null,outcomeCard=null,streamDecisionOpen=null,streamBudgetOpen=false;
const isStreamlined=()=>career?.managementMode==='streamlined';
const preparedSurfaces=new WeakSet();
import {TRAINING_MODES,TRAINING_POSITIONS,initialiseTraining,trainingMode,beginTrainingDay,trainingDay,setPositionTraining} from './training.js?v=1.91.0';
import {estimatedBid,saleAssessment,signingAssessment,recruitmentRecommendations,recruitmentAlternatives,suitsRole} from './recruitment.js?v=1.221.0';
let recruitmentPosition='priority',preMatchBriefOpen=false;
import {initialiseContracts,contractStatus,contractEnd,renewalDemand,renewContract,contractReminders,squadCover} from './contracts.js?v=1.90.0';
let renewalPlayer=null;
import {parseBackup,createBackup} from './career-backup.js?v=1.221.0';
import {initialiseExpectations,assessSeason,updateExpectations} from './season-board.js?v=1.124.0';
let simulationBatch=false;
import {notifyEnabled,setNotification,notificationOptions,gettingStarted,checklistVisible,setChecklistVisible,realNamesEnabled,setRealNames} from './preferences.js?v=1.125.0';
let pendingRestore=null;
let navOpen=false,focusMode=false,headerOpen=false,noticesOpen=false,workspaceTabs='';
let tacticsExpanded=false,fullStatisticsExpanded=false;
let titleOptionsOpen=false,transferReview=null,squadFilter='all',squadSort='overall',squadDescending=true;
import {SCOUT_LEVELS,matchPlan,scoutingPrice,scoutEstimate,scoutAdvice,reportDue,scoutUnits} from './scouting.js?v=1.74.0';
import {SUBSTITUTION_LIMIT,availableForMatch,completeDisciplineFixture,resetSeasonCards,simulatedCards} from './discipline.js?v=1.74.0';
import {setAudioContext,audioState,audioControls,syncAudioControls,handleAudioAction,handleAudioChange,playAdvance} from './audio.js?v=1.196.0';
import {prepareStadiumSurface} from './stadium-surface.js?v=1.75.0';
import {playerValue,blankTransferFilters,searchLeaguePlayers} from './transfer-search.js?v=1.93.0';
import {pitchPlayers} from './stadium-life.js?v=1.74.0';
import {syncStadiumLife,disposeStadiumLife} from './match-life.js?v=1.75.0';
import {ensureMatchStats,recordPossession,recordShot,possessionPercent} from './match-stats.js?v=1.74.0';
import {constructionQuote,startConstruction,advanceConstruction,usableCapacity} from './construction.js?v=1.165.0';
import {SITES as SITE_CATALOGUE,SHOWCASE_SITES} from './sites.js?v=1.74.0';
import {initialiseDevelopment,promoteProspect,callUpProspect,returnProspect,developmentDay,rolloverDevelopment,squadSpace,canRegister,youthLevel,estimatedStars} from './development.js?v=1.260.0';
import {sceneSvg,stadiumProfile} from './scene.js?v=1.260.0';
import {SECTIONS,STANDS,ROOFS,REARS,FINISHES,defaultLayout,normaliseLayout,capacity,changeCost} from './stadium-model.js?v=1.74.0';

const APP_VERSION='1.260.0';
const SAVE_KEY='clubline-career-98-r1';
const SITES=SITE_CATALOGUE.map(s=>[s.id,s.name,s.limit]);
const availableSites=c=>fixedSurroundings(c.id)?[[fixedSurroundings(c.id).id,fixedSurroundings(c.id).name,75000]]:SITES.filter(([, ,limit])=>c.capacity<=limit);
const siteLimit=id=>SITES.find(([key])=>key===id)?.[2]||75000;
const firstMenuScene=0;
let titleSceneIndex=firstMenuScene,titleSceneTimer=null;
const COLOURS=['#862e43','#de414b','#e17837','#e7bd63','#257b5e','#1b8189','#3a6cbc','#633d8d','#edf0e9','#252c38'];
import {FORMATIONS} from './formations.js?v=1.100.0';
const STYLES=['Balanced','High press','Possession','Direct','Counter'];
const ORDERS=['Standard','Attack','Protect lead'];
const PLAYER_ORDERS=['Standard','Get forward','Hold position','Press more','Stay wide','Cut inside'];
const MOODS=[['😠','Very unhappy'],['🙁','Unhappy'],['😐','Okay'],['🙂','Happy'],['😄','Very happy']];
let translateNameText=s=>String(s??'');
const html=s=>translateNameText(managerNameText(career,s,realNamesEnabled()),realNamesEnabled(),{...setup.names,...career?.names}).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars=(n,label)=>`<span class="stars" aria-label="${label}: ${n} of 5 stars">${'★'.repeat(Math.floor(n))}${n%1?'½':''}<span>${'☆'.repeat(5-Math.ceil(n))}</span> <small>${n}/5</small></span>`;
const fmtMoney=n=>'£'+Math.round(n||0).toLocaleString('en-GB');
const fmtDate=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const addDays=(s,n)=>new Date(Date.parse(s+'T12:00:00Z')+86400000*n).toISOString().slice(0,10);
const rand=(arr)=>arr[Math.floor(Math.random()*arr.length)];
let lastScrollSection=null;
let spotlightIndex=0,spotlightTimer=null,spotlightPauseUntil=0,spotlightSwipe=null,spotlightClickUntil=0;
let tickerState={item:null,elapsed:0,animation:null};
let dateFlashUntil=0,postMatchTable=false,benchExpanded=true,reservesExpanded=false,tickerTimer=null,tickerIndex=0;
let dragGhost=null,dragTarget=null,activeDrag=null,suppressDragClick=false,autoResumeTimer=null;
let touchButtonStart=null,touchActionReplay=null,touchButtonReleased=false;
let browsedClub=null,scoutedPlayer=null,clubReturnFixture=false,opponentScoutExpanded=false;
let stadiumAdvanced=false;
let stadiumBuildReview=false,blueprintScrollLeft=0,stadiumSectionPickerOpen=false;
let editing=null,selectedStand='N4',selectedStands=new Set(['N4']),opponentOpen=false,instructionAnchorType='shirt-slot',fixtureCursor=null,reportIndex=null;
let careerPanelOpen=false,careerSceneKey=null,notificationsExpanded=false,matchExitOpen=false,matchReturnState=null;
const careerPanelStates=new Map(),careerPanelNodes=new Map();
const sceneNodeCache=new Map();
let saveWarning='',source,career=null,view='title',section='hub',sub='lineup',setup={division:'premier',clubId:'C01',site:'aberdeen',names:{},colour:null},selectedPlayer=null,selectedSlot=null,instructionPlayer=null,statsScope='club',statsSort='goals',statsDescending=true,match=null,timer=null,notice='',updateMessage='',availableVersion=null,checkingUpdate=false;
const root=document.getElementById('app');

try {source=await (await fetch('./data/league.json?v=1.91.0',{cache:'no-store'})).json();const europe=await(await fetch('./data/europe-cl.json?v=1.74.0',{cache:'no-store'})).json();source.clubs.push(...europe.clubs);source.players.push(...europe.players);registerEuropeanSites(europe.clubs);const uefa=await(await fetch('./data/europe-uc.json?v=1.74.0',{cache:'no-store'})).json();source.clubs.push(...uefa.clubs);source.players.push(...uefa.players);registerEuropeanSites(uefa.clubs);const scotland=await(await fetch('./data/scotland.json?v=1.91.0',{cache:'no-store'})).json();mergeScotland(source,scotland);registerScottishSites([...scotland.clubs,HAMPDEN_CLUB]);for(const p of scotland.players)if(p.realName)playerAliases[p.id]=p.realName;}
catch(error){root.innerHTML='<main class="app-shell"><div class="shell-content"><h1>Clubline</h1><p>Could not load the league data. Open the game through a web server or GitHub Pages.</p></div></main>';throw error;}
setForwardRoles(source);
registerRealNames(source);
registerRealNames({players:[],clubs:[WEMBLEY_CLUB,HAMPDEN_CLUB]});
applyRealNames(source,realNamesEnabled());
applyRealNames({players:[],clubs:[WEMBLEY_CLUB,HAMPDEN_CLUB]},realNamesEnabled());
const originalLeague=structuredClone(source);
translateNameText=nameTranslator(originalLeague);
const ambitiousIds=new Set(source.clubs.map(c=>source.players.filter(p=>p.clubId===c.id).sort((a,b)=>a.overall-b.overall).slice(0,6).sort((a,b)=>b.potential-a.potential)[0]?.id));
const legacyMenuScenes=[false,true].flatMap(evening=>SHOWCASE_SITES.map((site,i)=>({club:source.clubs[(i+(evening?5:0))%source.clubs.length],site,evening}))); 
const menuScenes=[false,true].flatMap(evening=>source.clubs.filter(c=>!c.foreign).map(c=>({club:{...c,colour:fixedSurroundings(c.id)?.seatColour||c.colour,seatAccent:fixedSurroundings(c.id)?.seatAccent},site:fixedSurroundings(c.id).id,evening}))); 
let menuFraming=[];try{menuFraming=await(await fetch('./assets/menu/framing.json?v=1.74.0')).json()}catch{}
const menuFrame=i=>fixedSurroundings(menuScenes[i].club.id)?`<div class="scene menu-scene" data-menu-index="${i}">${sceneSvg(menuScenes[i].club,menuScenes[i].site,false,menuScenes[i].evening,'menu')}</div>`:legacyMenuFrame(legacyMenuScenes.indexOf(menuScenes[i]),i);
const legacyMenuFrame=(assetIndex,i)=>`<div class="scene menu-scene" data-menu-index="${i}"><picture><source media="(orientation:portrait)" srcset="assets/menu/scene-${assetIndex}-framed-mobile.webp?v=${APP_VERSION}"><img src="assets/menu/scene-${assetIndex}-framed-desktop.webp?v=${APP_VERSION}" alt="${html(menuScenes[i].club.ground)} stadium" decoding="async"></picture></div>`;
let indexedClubs=null,indexedPlayers=null,clubsById=new Map(),playersById=new Map();
const club=id=>{if(indexedClubs!==source.clubs||clubsById.size!==source.clubs.length){indexedClubs=source.clubs;clubsById=new Map(source.clubs.map(c=>[c.id,c]));}return clubsById.get(id);};
const player=id=>{if(indexedPlayers!==source.players||playersById.size!==source.players.length){indexedPlayers=source.players;playersById=new Map(source.players.map(p=>[p.id,p]));}return playersById.get(id);};
const owner=id=>career?.owners?.[id]||player(id)?.clubId;
let panelSquads=null,renderTables=null;
const squadPlayers=id=>{if(!panelSquads)return source.players.filter(p=>owner(p.id)===id&&!career?.players?.[p.id]?.retired&&!career?.players?.[p.id]?.unregistered);if(!panelSquads.size){for(const p of source.players){if(career?.players?.[p.id]?.retired||career?.players?.[p.id]?.unregistered)continue;const cid=owner(p.id);if(!panelSquads.has(cid))panelSquads.set(cid,[]);panelSquads.get(cid).push(p);}}return [...(panelSquads.get(id)||[])];};
const transferValue=playerValue;
let transferFilters=blankTransferFilters(),transferLimit=50;
const myClub=()=>club(career?.clubId||setup.clubId);
const clubName=id=>id==='FREE'?'Free agent':career?.names?.[id]||setup.names?.[id]||club(id)?.name||id;
const myColour=()=>career?.colour||setup.colour||myClub()?.colour||'#e5484f';
const playerFitness=id=>career?.players?.[id]?.fitness??player(id)?.fitness??80;
const ratingRole=p=>{const peers=squadPlayers(owner(p.id)).filter(x=>x.primary===p.primary||x.secondary===p.primary).sort((a,b)=>b.overall-a.overall);const index=peers.findIndex(x=>x.id===p.id);return index===0?'Starter':index<=2?'Rotation':'Fringe'};
const playerState=id=>career?.players?.[id]||{};
const eligible=id=>{const state=playerState(id),cup=isCup(contextCup());if(cup&&playedFor(id)&&playedFor(id)!==owner(id))return false;return (match?.friendly||(!match&&career&&nextFixture()?.friendly))?!state.injuryDays:availableForMatch(state)};
const cupTiedBadge=id=>isCup(contextCup())&&playedFor(id)&&playedFor(id)!==owner(id)?'<span class="suspension-badge">Cup tied</span>':'';
const suspensionBadge=id=>playerState(id).suspensionMatches>0?`<span class="suspension-badge" title="${html(playerState(id).suspensionReason||'Suspension')}">⛔ Suspended · ${playerState(id).suspensionMatches} match</span>`:'';
const moodLevel=id=>Math.max(0,Math.min(4,Math.floor((playerState(id).happiness??67)/20)));
const moodButton=(id)=>{if(!id)return '';const [face,label]=MOODS[moodLevel(id)];return `<button type="button" class="slot-tool mood mood-${moodLevel(id)}" data-action="player-happiness" data-player="${id}" title="${label}" aria-label="${html(player(id).name)}: ${label}">${face}</button>`};
const injuryLength=days=>days>=28?`${Math.ceil(days/30)}M`:`${Math.ceil(days/7)}W`;
const injuryBadge=id=>{const days=playerState(id).injuryDays||0;return days?`<span class="injury-badge" title="${html(playerState(id).injuryType||'Injury')} · ${days} days remaining"><span class="med-cross">✚</span>${injuryLength(days)}</span>`:''};
const INJURIES=[['Knock',2,5,0.43],['Muscle strain',6,14,0.32],['Ankle sprain',12,28,0.20],['Ligament injury',35,70,0.05]];
function applyInjury(id,context){
 const state=career.players[id],roll=Math.random();let acc=0,chosen=INJURIES.at(-1);
 for(const injury of INJURIES){acc+=injury[3];if(roll<acc){chosen=injury;break}}
 const recovery=owner(id)===career.clubId?(career.medical?.recovery||0):0;
 state.injuryType=chosen[0];state.injuryDays=Math.max(1,Math.round((chosen[1]+Math.floor(Math.random()*(chosen[2]-chosen[1]+1)))*(1-recovery*.12)));
 career.news.push({date:career.date,kind:'injury',playerId:id,clubId:owner(id),text:`${context}: ${player(id).name} has a ${state.injuryType.toLowerCase()} and is expected out ${injuryLength(state.injuryDays)}.`});
}
const positionRatio=(p,pos)=>pos===p.primary?1:(p.positions[pos]||0)/p.overall;
const positionTier=(p,pos)=>positionRatio(p,pos)>=.9?'natural':positionRatio(p,pos)>=.75?'comfortable':'unfamiliar';
const effectivePosition=(p,pos)=>positionTier(p,pos)==='unfamiliar'?Math.round(p.overall*.6):p.positions[pos];
const positionLabel=(p,pos)=>`${pos} ${Math.round(positionRatio(p,pos)*100)}%${pos===p.primary?' · Native':''}`;
const playerTraits=p=>{const traits=[...(p.traits||[])];if(p.potential-p.overall>=8)traits.push('High potential');if(p.risk<=3)traits.push('Durable');if(p.risk>=7)traits.push('Injury prone');if(Object.keys(p.positions).filter(pos=>positionRatio(p,pos)>=.75).length>=3)traits.push('Versatile');if(p.primary==='ST'&&p.overall>=82)traits.push('Clinical finisher');if(['AM','LW','RW'].includes(p.primary)&&p.overall>=82)traits.push('Creative');if(['CB','DM','GK'].includes(p.primary)&&p.overall>=82)traits.push('Defensive leader');return traits.length?traits:['Steady squad player']};
const instructionButton=id=>id?`<button type="button" class="slot-tool instructions" data-action="player-instructions" data-player="${id}" title="Full player information" aria-label="Full player information for ${html(player(id).name)}">↗</button>`:'';
const slotsFor=f=>FORMATIONS[f||'4-3-3'].flat();
const opposition=(fixture,me)=>fixture.home===me?fixture.away:fixture.home;

function selectionScore(p,pos,readiness=true){
 const fitness=playerFitness(p.id),ratio=positionRatio(p,pos);
 return effectivePosition(p,pos)+(p.primary===pos?5:0)-(ratio<.75?80:0)+(fitness-100)*(readiness ? .65 : .15)-Math.max(0,65-fitness)*(readiness?1.2:0);
}
function bestLineup(clubId,formation,readiness=true){
 const pool=squadPlayers(clubId).filter(p=>eligible(p.id));
 const lineup=assignSquad(pool,slotsFor(formation),(p,pos)=>selectionScore(p,pos,readiness));
 // Keep a natural striker in reserve if another fit wide player can start.
 if(!pool.some(p=>p.primary==='ST'&&!lineup.includes(p.id))){
  const slots=slotsFor(formation);
  const i=lineup.findIndex((id,j)=>['LW','RW','AM'].includes(slots[j])&&pool.some(p=>p.id===id&&p.primary==='ST'));
  if(i>=0){
   const pos=slots[i],starter=pool.find(p=>p.id===lineup[i]);
   const alternative=pool.filter(p=>!lineup.includes(p.id)&&p.primary!=='GK'&&positionRatio(p,pos)>=.75&&playerFitness(p.id)>=75)
    .sort((a,b)=>selectionScore(b,pos,readiness)-selectionScore(a,pos,readiness))[0];
   if(alternative&&selectionScore(alternative,pos,readiness)>=selectionScore(starter,pos,readiness)-10)lineup[i]=alternative.id;
  }
 }
 const bench=pickBalancedBench(pool.filter(p=>!lineup.includes(p.id)),7,formation);
 return {lineup,bench};
}
function formationLabel(f){return f==='4-4-2'?'4-4-2 · Flat':f==='4-1-2-1-2'?'4-4-2 · Diamond (4-1-2-1-2)':f;}
function formationOptions(){return Object.keys(FORMATIONS).map(f=>`<option value="${f}" ${f===career.formation?'selected':''}>${formationLabel(f)}</option>`).join('');}
function formationGuide(){
 const shape=career.formation,g=formationAdvice(shape);if(!g)return '';
 const rows=FORMATIONS[shape],live=match?.phase==='live',ids=live?match.lineup:career.lineup;
 let at=0;const marks=rows.map((row,i)=>row.map((role,j)=>{
  const p=player(ids[at++]),x=10+(j+1)*100/(row.length+1),y=18+i*118/(rows.length-1);
  return `<g transform="translate(${x} ${y})"><circle r="7" fill="${!p?'#66717a':positionRatio(p,role)>=.75?'#174d38':'#8a412b'}" stroke="#f5f0d9"/><text text-anchor="middle" y="2.5">${role}</text></g>`;
 }).join('')).join('');
 const counts=Object.entries(slotsFor(shape).reduce((a,p)=>(a[p]=(a[p]||0)+1,a),{})).map(([p,n])=>n+' '+p).join(' · ');
 return `<details class="formation-guide"><summary>Shape guide · ${formationLabel(shape)}</summary><div class="formation-guide-grid"><svg class="shape-preview" viewBox="0 0 120 154" role="img" aria-label="${formationLabel(shape)} position preview"><rect x="4" y="4" width="112" height="146" rx="2" fill="#286647" stroke="#d3dfcc"/><path d="M4 77H116 M29 4V29H91V4 M29 150V125H91V150" stroke="#d3dfcc" fill="none"/><circle cx="60" cy="77" r="12" stroke="#d3dfcc" fill="none"/>${marks}</svg><div><p><b>Strength:</b> ${g.strength}</p><p><b>Trade-off:</b> ${g.tradeoff}</p><p><b>Squad needs:</b> ${g.needs}</p><p class="compact-note">${counts}. Green: suitable selected player. Amber: unfamiliar role. Grey: vacant. This describes the shape; style and team orders remain separate choices.</p></div></div></details>`;
}
function swapDestination(current,incoming){
 const index=career.lineup.indexOf(incoming.id);
 const role=index<0?null:slotsFor(career.formation)[index];
 if(!current)return role?`<small class="candidate-warning">Leaves ${role} vacant</small>`:'';
 const destination=role||(career.bench.includes(incoming.id)?'Bench':'Reserves');
 const warning=role?(!eligible(current.id)?'Unavailable':positionRatio(current,role)<.75?'Unfamiliar role':''):destination==='Bench'&&!eligible(current.id)?'Unavailable':'';
 return `<small class="${warning?'candidate-warning':'swap-destination'}">${html(current.name)} → ${destination}${warning?' · '+warning:''}</small>`;
}
function filterChoices(el){
 const panel=el.closest('.selection-choices'),list=panel.querySelector('.selection-candidate-list');
 const mode=el.dataset.mode;
 for(const btn of panel.querySelectorAll('[data-mode]'))btn.setAttribute('aria-pressed',String(btn===el));
 let count=0;
 for(const row of list.querySelectorAll('.selection-candidate')){
  row.hidden=mode==='cover'?row.dataset.cover!=='yes':mode==='fresh'?row.dataset.fresh!=='yes':false;
  if(!row.hidden)count++;
 }
 list.querySelector('[data-no-choice]').hidden=!!count;
 list.scrollTop=0;
}
function manualSelectionPanel(){
 if(selectedSlot===null||match?.phase==='live'||!career)return '';
 const index=selectedSlot;if(!Number.isInteger(index)||index<0||index>=18)return '';
 const role=index<11?slotsFor(career.formation)[index]:null,old=(index<11?career.lineup:career.bench)[index<11?index:index-11],current=player(old);
 const candidates=squadPlayers(career.clubId).filter(p=>p.id!==old&&eligible(p.id)&&(!role||(role==='GK')===(p.primary==='GK'))).sort((a,b)=>(role?selectionScore(b,role)-selectionScore(a,role):b.overall-a.overall)||a.name.localeCompare(b.name));
 return `<div class="overlay selection-choices-overlay" role="dialog" aria-modal="true" aria-labelledby="selection-choices-heading"><article class="modal selection-choices"><header><div><span class="eyebrow">${role?'Starting XI · '+role:'Bench place '+(index-10)}</span><h3 id="selection-choices-heading">${current?'Replace '+html(current.name):'Fill this place'}</h3></div><button class="btn slim" data-action="cancel-selection" aria-label="Close player chooser">Close ×</button></header>${current?`<p class="compact-note">${current.primary} · ${current.overall} OVR · ${eligible(current.id)?playerFitness(current.id)+'% fit':html(clubAvailability(current.id))}</p>`:''}
${candidates.length?`<div class="cl-choice-tabs" role="group" aria-label="Filter replacements">${[['all','All'],['cover',role?'Spare '+role:'Reserves'],['fresh','Fit 90%+']].map(([mode,label])=>`<button class="btn slim" data-action="choice-filter" data-mode="${mode}" aria-pressed="${mode==='all'}">${label}</button>`).join('')}</div>`:''}<div class="selection-candidate-list"><p data-no-choice hidden>No matches. Tap All to see every option.</p>${candidates.map(p=>{const place=career.lineup.includes(p.id)?'Starting XI':career.bench.includes(p.id)?'Bench':'Reserve';return `<button class="selection-candidate" data-cover="${(role?place!=='Starting XI'&&positionRatio(p,role)>=.75:place==='Reserve')?'yes':'no'}" data-fresh="${playerFitness(p.id)>=90?'yes':'no'}" data-action="choose-slot-player" data-player="${p.id}" data-index="${index}"><span><b>${html(p.name)}</b><small>${place} · ${p.primary} · ${p.overall} OVR · ${playerFitness(p.id)}% condition</small>${role?`<small class="${positionRatio(p,role)>=.75?'candidate-suitable':'candidate-warning'}">${Math.round(positionRatio(p,role)*100)}% suitability at ${role}${positionRatio(p,role)<.75?' · unfamiliar role':''}</small>`:''}${swapDestination(current,p)}</span><strong>${place==='Reserve'?'Select':'Swap in'} →</strong></button>`}).join('')||'<p>No eligible players. Check availability or youth cover.</p>'}</div></article></div>`;
}
function matchPersonnelStatus(){
 if(match?.phase!=='live')return '';
 const reds=match.events.filter(e=>e.type==='red'&&e.team===career.clubId).length,count=match.lineup.filter(Boolean).length,allowed=11-reds,incident=match.events.findLast(e=>['red','injury'].includes(e.type)&&e.team===career.clubId);
 return `<section class="match-personnel-status" role="status"><b>${count} on the pitch · ${Math.max(0,SUBSTITUTION_LIMIT-match.subCount)} substitutions left</b>${reds?`<p>${reds} sending-off${reds===1?'':'s'}: maximum ${allowed} players. A dismissed player cannot be replaced.</p>`:''}${count<allowed?`<p>${allowed-count} vacant place${allowed-count===1?'':'s'} can be filled from the bench if substitutions remain.</p>`:''}${incident?`<p>Latest incident: ${html(incident.text)}</p>`:''}<small>Shape changes use no subs.</small></section>`;
}

function formationTeamControls(){return `<section class="formation-team-controls"><label>Formation<select class="select" data-squad-formation>${formationOptions()}</select></label><button class="btn slim" data-action="auto-lineup">Pick best XI</button><p class="compact-note">Keeps your formation. Review the XI and bench before confirming.</p></section>${formationSelectionNotes()}${formationGuide()}`;}
function formationSelectionNotes(){
 const slots=slotsFor(career.formation),issues=career.lineup.flatMap((id,i)=>{
  const p=player(id);return !p?[slots[i]+': no player selected.']:!eligible(id)?[p.name+' ('+slots[i]+') is unavailable.']:positionRatio(p,slots[i])<.75?[p.name+' is outside a suitable position at '+slots[i]+'.']:playerFitness(id)<70?[p.name+' has low condition ('+playerFitness(id)+'%).']:[];
 });
 return `<details class="formation-selection-notes" ${issues.length?'open':''}><summary>${formationLabel(career.formation)} · ${issues.length?'Selection compromises ('+issues.length+')':'All XI positions suitably covered'}</summary><p class="compact-note">${issues.length?issues.map(html).join('<br>'):'XI ready'}</p></details>`;
}
function pickBalancedBench(pool,count=7,formation="4-4-2"){
 const remaining=pool.filter(p=>eligible(p.id));
 const picks=[];for(const group of [['GK'],['CB','LB','RB'],['ST'],['CM','DM','AM'],['LW','RW']]){
  const candidates=remaining.filter(p=>(group[0]==='GK')===(p.primary==='GK')&&group.some(pos=>positionRatio(p,pos)>=.75)).sort((a,b)=>(group[0]==='ST'?Number(b.primary==='ST'&&playerFitness(b.id)>=75)-Number(a.primary==='ST'&&playerFitness(a.id)>=75):0)||(b.overall+(playerFitness(b.id)-100)*.65)-(a.overall+(playerFitness(a.id)-100)*.65));
  const chosen=candidates[0];if(chosen){picks.push(chosen.id);remaining.splice(remaining.indexOf(chosen),1)}
 }
 // Fill spare places with fit cover for roles still missing from the bench.
 const missing=new Set(slotsFor(formation));
 const mark=p=>{for(const pos of missing)if(positionRatio(p,pos)>=.75)missing.delete(pos)};
 for(const p of pool)if(picks.includes(p.id))mark(p);
 while(remaining.length&&picks.length<count){
  const coverGroup=p=>['CB','RB','LB'].includes(p.primary)?'D':['DM','CM','AM','LW','RW'].includes(p.primary)?'M':p.primary;
  const held=pool.filter(p=>picks.includes(p.id)).map(coverGroup);
  const score=p=>p.overall+(playerFitness(p.id)-100)*.65+
   (playerFitness(p.id)>=75&&held.filter(g=>g===coverGroup(p)).length<({D:2,M:3}[coverGroup(p)]||0)?9:0)+
   (playerFitness(p.id)>=75?12:0)*Math.min(2,[...missing].filter(pos=>positionRatio(p,pos)>=.75).length);
  remaining.sort((a,b)=>score(b)-score(a));
  const sub=remaining.shift();picks.push(sub.id);mark(sub);
 }
 const order=['GK','RB','CB','LB','DM','CM','AM','RW','LW','ST'];
 const ranks=new Map(pool.map(p=>[p.id,order.indexOf(p.primary)]));
 const selected=picks.slice(0,count).sort((a,b)=>ranks.get(a)-ranks.get(b));
 return Array.from({length:count},(_,i)=>selected[i]||null)
}
function scheduleSeason(startYear=1998){return makeSchedule(career||{clubId:setup.clubId},source,startYear)}
function setForwardRoles(league){
 const alf=league.players.find(p=>p.id==='P98-0030'&&p.clubId==='C09');
 if(alf){alf.secondary='CM';Object.assign(alf.positions,{CM:75,RB:71,CB:65,RW:62});}
 const kewell=league.players.find(p=>p.id==='P98-0323'&&p.clubId==='C09');
 if(kewell){kewell.secondary='ST';kewell.positions.ST=79;}
}
function openingReserves(league,edition=0){
 const used=new Set(league.players.flatMap(p=>[p.name,p.realName,p.parodyName].filter(Boolean)));
 const added=[];
 for(const club of league.clubs){
  const pool=league.players.filter(p=>p.clubId===club.id);
  if(!pool.length)continue;
  const cover=role=>pool.filter(p=>p.primary!=='GK'&&positionRatio(p,role)>=.75).length;
  const numbers=new Set(pool.map(p=>p.number));
  const add=(role,second,record,key=role)=>{
   const id='DEPTH98-'+club.id+'-'+(record?.key||key);
   if(pool.some(p=>p.id===id))return;
   const lilley=club.id==='C09'&&role==='ST'&&key==='ST';
   const identity=record?{name:record.alias,parodyName:record.alias,realName:record.name,nationality:record.country}:lilley?{name:'Derek Linton',parodyName:'Derek Linton',realName:'Derek Lilley',nationality:'SCO'}:generatedIdentity(club,id,used,true);
   let number=record?record.number:lilley?17:22;
   while(numbers.has(number))number++;
   numbers.add(number);
   const overall=record?record.rating:lilley?67:Math.max(35,Math.round(pool.reduce((n,p)=>n+p.overall,0)/pool.length)-10);
   const positions=Object.fromEntries(['GK','LB','CB','RB','DM','CM','AM','LW','RW','ST'].map(k=>[k,k===role?overall:k===second?Math.round(overall*.84):Math.round(overall*(k==='GK'?.28:.55))]));
   const wages=pool.map(p=>p.wage).sort((a,b)=>a-b);
   const wage=Math.max(50,Math.round(wages[Math.floor(wages.length*.2)]*(lilley?.7:.4)/10)*10);
   const seed=[...id].reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,0);
   const age=lilley?24:18+seed%4;
   const birthDate=lilley?'1974-02-09':new Date(Date.UTC(1998-age,6,1)-((seed>>>3)%360)*86400000).toISOString().slice(0,10);
   const p={id,clubId:club.id,...identity,primary:role,secondary:second,number,positions,overall,potential:overall+(lilley?2:4+seed%8),age,birthDate,wage,fitness:96,risk:lilley?4:2+seed%5,contract:2,ratingBasis:lilley?'Editorial estimate':'Fictional reserve',generated:!lilley};
   if(record)Object.assign(p,{age:record.age,birthDate:record.dob,wage:record.wage,potential:record.potential,generated:false,ratingBasis:'Editorial estimate'});
   pool.push(p);added.push(p);
  };
  if(club.id==='C09'){
   add('CB','LB',{key:'HIDEN',name:'Martin Hiden',alias:'Martin Heller',country:'AUT',age:25,dob:'1973-03-11',number:21,rating:73,potential:76,wage:4600});
   add('CM','AM',{key:'KNARVIK',name:'Tommy Knarvik',alias:'Tommy Karlsen',country:'NOR',age:18,dob:'1979-11-01',number:22,rating:58,potential:73,wage:600});
  }
  {
  if(club.id==='C09'||pool.filter(p=>p.primary==='ST').length<4)add('ST','AM');
  if(cover('LW')===0)add('LW','RW');
  if(cover('RW')===0)add('RW','LW');
  if(cover('LW')<2||cover('RW')<2){
   const left=pool.some(p=>p.id==='DEPTH98-'+club.id+'-RW')||(!pool.some(p=>p.id==='DEPTH98-'+club.id+'-LW')&&cover('LW')<=cover('RW'));
   add(left?'LW':'RW',left?'RW':'LW');
  }
  // Check the whole XI together so one utility player cannot cover two vacancies.
  const slots=slotsFor(club.formation);
  const fit=(p,pos)=>positionRatio(p,pos)>=.75?1:-100;
  const first=assignSquad(pool,slots,fit);
  for(const absent of first){
   const available=pool.filter(p=>p.id!==absent);
   const xi=assignSquad(available,slots,fit);
   xi.forEach((id,i)=>{
    const pos=slots[i],p=available.find(q=>q.id===id);
    if(p&&fit(p,pos)>0)return;
    const backup={CM:'DM',RB:'LB',LB:'RB',CB:'DM',DM:'CM',AM:'CM',RW:'LW',LW:'RW',ST:'AM'}[pos];
    if(backup)add(pos,backup);
   });
  }
  }
  // Fill thin units first, keeping a registration slot open for recruitment.
  const groups=[['GK'],['CB','LB','RB'],['CM','DM','AM'],['LW','RW'],['ST']];
  const firstDivision=(edition===7&&/^C(4[5-9]|5[0-9]|6[0-8])$/.test(club.id))||(edition>=6&&/^C(2[1-9]|3[0-9]|4[0-4])$/.test(club.id))||(edition>=4&&/^SC(1[2-9]|20)$/.test(club.id))||(edition>=5&&/^C(21|22|25)$/.test(club.id));
  const targets=firstDivision?[3,8,6,4,4]:[2,7,5,3,4];
  const alternatives={GK:null,CB:'DM',LB:'RB',RB:'LB',CM:'DM',DM:'CB',AM:'CM',LW:'RW',RW:'LW',ST:'AM'};
  const count=roles=>pool.filter(p=>roles.includes(p.primary)).length;
  for(let i=0;i<25&&pool.length<25;i++){
   const deficits=groups.map((g,j)=>targets[j]-count(g));
   const gap=Math.max(...deficits);
   if(gap<=0&&pool.length>=(firstDivision?25:23))break;
   const g=gap>0?groups[deficits.indexOf(gap)]:count(groups[1])<8?groups[1]:groups[2];
   const role=g.reduce((a,b)=>count([a])/(a==='CB'||a==='CM'?2:1)<=count([b])/(b==='CB'||b==='CM'?2:1)?a:b);
   add(role,alternatives[role],null,'RES'+i);
  }
 }
 return added;
}
// Opening snapshot 1. Keep this edition stable on reload. Period identities,
// estimated attributes and weekly wages. Source lists: FootballSquads 1998/99,
// club match archives and dated transfer reports. No scripted future moves.
function openingHistory(league,edition,create=false){
 if(![1,2,3,4,5,6,7].includes(edition))return [];
 const ids=new Map(league.players.map(p=>[p.id,p]));
 const moves=[
 ['0232','C02',10],['0225','C06',9],['0637','C13',10],['0811','C14',2],
 ['0178','C14',4],['0426','C14',7],['0790','C27',11],['0381','C39',9],
 ['0089','EU029',9],['0222','EU023',3]
 ];
 // Edition two covers the other fourteen English top-flight squads.
 if(edition>=2){
  moves.push(['0602','EU009',18],['0124','C07',5],['0070','C33',9],
   ['0343','EU073',9],['0431','EU088',9],['0050','C19',17],
   ['0583','C34',9],['0684','C65',9],['0613','EU021',3],
   ['0770','EU014',6],['0742','EU029',3],['0496','EU019',6],
   ['0609','C16',11],['0762','C10',5],['0438','SC11',11],
   ['0257','C05',2],['0046','C09',25]);
 }
 // July 1998. Keep the source IDs so contracts and scouting follow the player.
 if(edition>=3){
  moves.push(['EU98-051-11','C22',4],['EU98-051-13','EU045',10],
   ['EU98-001-10','EU047',5],['EU98-001-20','EU043',9],
   ['SC98-SC01-05','EU014',1],['SC98-SC01-19','SC05',11],
   ['SC98-SC03-10','EU001',14],['SC98-SC03-12','C23',10],
   ['SC98-SC05-19','SC12',5],['SC98-SC06-06','C47',8],
   ['SC98-SC06-12','C08',2],['SC98-SC02-23','SC01',23],
   ['SC98-SC04-18','SC01',34],['SC98-SC04-16','SC28',8],
   ['EU98-053-18','EU001',18]);
  const shirts=[1,13,23,2,3,6,15,16,5,22,null,8,null,11,12,14,17,18,10,20,21];
  shirts.forEach((no,i)=>{if(no)ids.get('EU98-051-'+String(i+1).padStart(2,'0')).number=no});
  for(const [id,role] of [['EU98-051-12','ST'],['EU98-051-07','RB'],['EU98-051-08','CM'],
     ['EU98-051-14','DM'],['EU98-051-15','LB'],['EU98-001-18','LW'],['SC98-SC01-09','LB'],
     ['SC98-SC01-12','LW'],['SC98-SC05-11','RW'],['SC98-SC06-09','DM']]){
   const p=ids.get(id);
   if(p.primary!==role){p.secondary=role;p.positions[role]=Math.max(p.positions[role]||0,Math.round(.9*p.overall))}
  }
 }
 const rosterPlayer=id=>ids.get(id.length===4?'P98-'+id:id);
 // Cardiff are outside this game world. Retain the legacy save ID as dormant.
 league.players=league.players.filter(p=>p.id!=='P98-0505');
 for(const [id,to] of moves)rosterPlayer(id).clubId=to;
 const numberFor=(clubId,preferred,id)=>{
  const used=new Set(league.players.filter(p=>p.clubId===clubId&&p.id!==id).map(p=>p.number));
  let n=preferred;if(used.has(n))for(n=22;used.has(n);n++);return n;
 };
 for(const [id,to,no] of moves){
  const p=rosterPlayer(id);p.number=numberFor(to,no,p.id);
 }
 for(const [id,primary,secondary] of [['0637','AM','ST'],['0705','CM','DM'],['0681','DM','CB'],['0463','CM','RW'],['0263','LB','CB'],['0225','ST','CB']]){
  const p=ids.get('P98-'+id);p.primary=primary;p.secondary=secondary;
  p.positions[primary]=p.overall;p.positions[secondary]=Math.round(p.overall*.93);
 }
 if(edition>=2){
  // Remove incorrect natural positions as well as assigning secondary cover.
  const profiles=[
   ['0773','CB','RB'],['0147','LW','RW'],['0273','CM','DM'],['0123','ST','CB'],
   ['0022','RB','CB'],['0164','RB','RW'],['0106','LB','LW'],['0306','LB','LW'],
   ['0215','CM','RW'],['0091','RW','ST'],['0459','DM','CM'],['0767','RW','CM'],
   ['0456','CM','RW'],['0189','CM','AM'],['0828','DM','CM'],['0573','CM','AM'],
   ['0792','LW','LB'],['0241','ST','LW'],['0798','RW','LW'],['0616','LW','AM'],
   ['0797','CM','DM'],['0850','RW','RB'],['0765','LW','LB'],['0050','RW','RB'],
   ['0575','RW','RB'],['0078','LB','CB']
  ];
  for(const [id,primary,secondary] of profiles){
   const p=ids.get('P98-'+id);
   if(![primary,secondary].includes(p.primary))p.positions[p.primary]=Math.round(.63*p.overall);
   p.primary=primary;p.secondary=secondary;
   p.positions[primary]=p.overall;p.positions[secondary]=Math.round(.89*p.overall);
  }
 }
 if(!create&&edition<3)return [];
 const rows=[
 ['C02',6,'David Unsworth','Daniel Underwood','ENG','1973-10-16','LB','CB',77,79,5650],
 ['C02',21,'Darren Byfield','Dean Baycroft','ENG','1976-09-29','ST','RW',63,72,750],
 ['C02',25,'Alan Lee','Aidan Lane','IRL','1978-08-21','ST','AM',59,73,450],
 ['C02',28,'Tommy Jaszczun','Toby Jarvis','ENG','1977-09-16','LB','CB',59,68,550],
 ['C02',30,'Adam Rachel','Alex Radley','ENG','1976-12-10','GK',null,62,68,650],
 ['C02',31,'Jlloyd Samuel','Jules Sampson','ENG','1981-03-29','LB','CB',56,79,300],
 ['C02',32,'Aaron Lescott','Adrian Lockwood','ENG','1978-12-02','RB','RW',59,70,450],
 ['C02',29,'Richard Walker','Russell Warner','ENG','1977-11-08','ST','AM',61,69,600],
 ['C06',20,'Gavin Strachan','Gordon Stirling','SCO','1978-12-23','CM','DM',61,70,500],
 ['C06',30,'Barry Quinn','Brendan Quill','IRL','1979-05-09','DM','CB',62,73,550],
 ['C06',32,'John Eustace','James Elston','ENG','1979-11-03','CM','DM',61,76,500],
 ['C06',40,'Gary McSheffrey','Glen McShane','ENG','1982-08-13','LW','ST',52,77,200],
 ['C06',43,'Chris Kirkland','Craig Kingsley','ENG','1981-05-02','GK',null,55,82,300],
 ['C06',21,'Andy Ducros','Anthony Dacre','ENG','1977-09-16','ST','AM',59,68,500],
 ['C09',15,'Mark Beeney','Matt Bexley','ENG','1967-12-30','GK',null,67,67,1700],
 ['C09',27,'Alan Maybury','Aaron Mayfield','IRL','1978-08-08','RB','LB',64,74,750],
 ['C09',29,'Mark Jackson','Miles Jameson','ENG','1977-09-30','CB','RB',62,69,650],
 ['C09',40,'Matthew Jones','Morgan Johns','WAL','1980-09-01','CM','DM',61,77,400],
 ['C09',26,'Tony Hackworth','Tom Hartley','ENG','1980-05-19','ST','AM',57,69,350],
 ['C09',3,'David Robertson','Duncan Robson','SCO','1968-10-17','LB','LW',72,72,3400],
 ['C12',23,'Michael Clegg','Martin Clay','ENG','1977-07-03','RB','CB',65,72,950],
 ['C12',24,'Wes Brown','Will Browning','ENG','1979-10-13','CB','RB',71,85,1400],
 ['C12',13,'John Curtis','Jack Carlton','ENG','1978-09-03','RB','CB',67,77,1000],
 ['C12',28,'Phil Mulryne','Pete Muldoon','NIR','1978-01-01','CM','AM',66,76,950],
 ['C12',31,'Nick Culkin','Neil Culver','ENG','1978-07-06','GK',null,60,69,600],
 ['C12',34,'Jonathan Greening','Joseph Greenhalgh','ENG','1979-01-02','CM','LW',66,79,900],
 ['C12',33,'Mark Wilson','Marcus Wilton','ENG','1979-02-09','CM','RW',63,74,700],
 ['C12',29,'Alex Notman','Alistair Norman','SCO','1979-12-10','ST','AM',61,72,600],
 ['C13',4,'Steve Vickers','Simon Vincent','ENG','1967-10-13','CB','RB',74,74,3200],
 ['C13',11,'Alan Moore','Andrew Moran','IRL','1974-11-25','LW','AM',70,75,2450],
 ['C13',17,'Vladimír Kinder','Viktor Kolar','SVK','1969-03-09','LB','CB',71,72,2700],
 ['C13',25,'Ben Roberts','Brad Rowley','ENG','1975-06-22','GK',null,66,74,950],
 ['C13',30,'Michael Cummins','Martin Cullen','IRL','1978-06-01','CM','DM',60,70,500],
 ['C13',31,'Jason Gavin','Jack Galvin','IRL','1980-03-14','CB','RB',58,72,350],
 ['C14',13,'Steve Harper','Scott Harker','ENG','1975-03-14','GK',null,71,79,1900],
 ['C14',38,'Andy Griffin','Adam Griffiths','ENG','1979-03-07','RB','LB',68,78,1200],
 ['C14',36,'Jamie McClen','Joe McCann','ENG','1979-05-13','CM','DM',59,68,450],
 ['C14',21,'Carl Serrant','Chris Searle','ENG','1975-09-12','LB','LW',68,73,1650],
 ['C14',22,'Des Hamilton','Dan Hampton','ENG','1976-08-15','CM','DM',67,73,1500]
 ];
 if(edition>=2)rows.push(
 ["C01",20,"Matthew Upson","","ENG","1979-04-18","CB","LB",66,81,1350],
 ["C01",22,"David Grondin","","FRA","1980-05-08","LB","CB",59,72,400],
 ["C01",23,"Alberto Méndez","","GER","1974-10-24","RW","CM",67,72,1350],
 ["C01",24,"John Lukic","","ENG","1960-12-11","GK",null,68,68,1350],
 ["C01",29,"Jason Crowe","","ENG","1978-09-30","RB","DM",61,73,700],
 ["C01",30,"Paulo Vernazza","","ENG","1979-11-01","CM","AM",60,73,700],
 ["C01",31,"Ashley Cole","","ENG","1980-12-20","LB","LW",55,87,400],
 ["C01",36,"Stuart Taylor","","ENG","1980-11-28","GK",null,54,76,400],
 ["C03",16,"Marlon Broomes","","ENG","1977-11-28","CB","RB",64,74,550],
 ["C03",21,"Jim Corbett","","ENG","1980-07-06","RW","ST",59,71,300],
 ["C03",22,"Alan Fettis","","NIR","1971-02-01","GK",null,69,69,2200],
 ["C03",26,"James Thomas","","WAL","1979-01-16","ST","LW",58,70,300],
 ["C03",28,"Martin Taylor","","ENG","1979-11-09","CB","RB",60,77,550],
 ["C03",29,"Wayne Gill","","ENG","1975-11-28","CM","DM",61,66,550],
 ["C03",18,"Anders Andersson","","SWE","1974-03-15","CM","DM",71,75,2200],
 ["C04",22,"Kevin Lisbie","","JAM","1978-10-17","ST","RW",63,75,550],
 ["C04",24,"Kevin Nicholls","","ENG","1979-01-02","CM","DM",61,73,550],
 ["C04",26,"Paul Konchesky","","ENG","1981-05-15","LB","LW",55,80,300],
 ["C04",27,"Scott Parker","","ENG","1980-10-13","CM","DM",57,85,300],
 ["C04",29,"Bradley Allen","","ENG","1971-09-13","ST","AM",69,70,2200],
 ["C04",32,"Jonathan Fortune","","ENG","1980-08-23","CB","RB",55,75,300],
 ["C04",20,"Anthony Barness","","ENG","1973-02-25","RB","LB",68,70,1050],
 ["C05",13,"Kevin Hitchcock","","ENG","1962-10-05","GK",null,66,66,1350],
 ["C05",18,"Andy Myers","","ENG","1973-11-03","CB","LB",70,73,2850],
 ["C05",22,"Mark Nicholls","","ENG","1977-05-30","ST","AM",64,72,700],
 ["C05",24,"Eddie Newton","","ENG","1971-12-13","DM","CM",73,73,4500],
 ["C05",26,"John Terry","","ENG","1980-12-07","CB","DM",57,89,400],
 ["C05",27,"Jon Harley","","ENG","1979-09-26","LB","LW",63,76,700],
 ["C05",29,"Neil Clement","","ENG","1978-10-03","LB","CB",63,74,700],
 ["C05",34,"Nick Crittenden","","ENG","1978-11-11","RW","CM",58,68,400],
 ["C07",15,"Marc Bridge-Wilkinson","","ENG","1979-03-16","AM","CM",59,72,300],
 ["C07",26,"Marvin Robinson","","ENG","1980-04-11","ST","AM",59,72,300],
 ["C07",28,"Adam Murray","","ENG","1981-09-30","CM","DM",55,74,300],
 ["C07",29,"Richard Knight","","ENG","1979-08-03","GK",null,58,69,300],
 ["C07",33,"Chris Riggott","","ENG","1980-09-01","CB","RB",57,78,300],
 ["C08",14,"Tony Grant","","ENG","1974-11-14","CM","AM",70,75,2200],
 ["C08",16,"Michael Branch","","ENG","1978-10-18","ST","LW",67,74,1050],
 ["C08",17,"Gareth Farrelly","","IRL","1975-08-28","CM","LW",69,74,2200],
 ["C08",21,"Mitch Ward","","ENG","1971-06-19","RW","RB",69,69,2200],
 ["C08",27,"Richard Dunne","","IRL","1979-09-21","CB","RB",66,82,1050],
 ["C08",29,"Danny Cadamarteri","","ENG","1979-10-12","ST","LW",69,78,2200],
 ["C08",30,"Phil Jevons","","ENG","1979-08-01","ST","AM",60,72,550],
 ["C08",36,"Jamie Milligan","","ENG","1980-01-03","CM","LW",59,69,300],
 ["C08",22,"Gavin McCann","","ENG","1978-01-10","DM","CM",64,78,550],
 ["C10",25,"Stuart Wilson","","ENG","1977-09-16","CM","AM",58,67,300],
 ["C10",28,"Steve Wenlock","","ENG","1978-03-11","RB","LB",57,66,300],
 ["C10",29,"Stefan Oakes","","ENG","1978-09-06","LW","CM",63,73,550],
 ["C10",30,"Ian Andrews","","ENG","1964-12-01","GK",null,64,64,550],
 ["C10",23,"Sam McMahon","","ENG","1976-02-10","CM","RW",60,69,550],
 ["C10",31,"Jordan Stewart","","ENG","1982-03-03","LB","LW",52,73,300],
 ["C11",3,"Bjørn Tore Kvarme","","NOR","1972-06-17","CB","RB",73,74,4500],
 ["C11",12,"Steve Harkness","","ENG","1971-08-27","LB","CB",73,74,4500],
 ["C11",21,"Dominic Matteo","","SCO","1974-04-24","CB","LB",73,79,4500],
 ["C11",22,"Tony Warner","","TRI","1974-05-11","GK",null,67,73,1350],
 ["C11",26,"Jørgen Nielsen","","DEN","1971-05-06","GK",null,65,68,1350],
 ["C11",27,"Haukur Ingi Guðnason","","ISL","1978-09-08","ST","RW",60,72,700],
 ["C11",29,"Stephen Wright","","ENG","1980-02-08","RB","CB",60,76,700],
 ["C15",12,"Chris Doig","","SCO","1981-02-13","CB","LB",56,74,300],
 ["C15",16,"Geoff Thomas","","ENG","1964-08-05","CM","DM",68,68,1050],
 ["C15",21,"Steve Guinan","","ENG","1975-12-24","ST","AM",63,68,550],
 ["C15",26,"Steve Melton","","ENG","1978-10-03","CM","RW",60,70,550],
 ["C15",28,"Gareth Williams","","SCO","1981-12-16","CM","AM",54,77,300],
 ["C15",39,"Mark Goodlad","","ENG","1980-09-09","GK",null,56,69,300],
 ["C15",23,"Andy Dawson","","ENG","1978-10-20","LB","LW",60,72,550],
 ["C15",8,"Scot Gemmill","","SCO","1971-01-02","CM","AM",73,74,3450],
 ["C16",7,"Guy Whittingham","","ENG","1964-11-10","ST","RW",68,68,1050],
 ["C16",12,"Philip Scott","","SCO","1974-11-14","CM","AM",65,70,1050],
 ["C16",19,"Scott Oakes","","ENG","1972-08-05","LW","CM",68,69,1050],
 ["C16",23,"Junior Agogo","","GHA","1979-08-01","ST","AM",58,73,300],
 ["C16",28,"Alan Quinn","","IRL","1979-06-13","CM","AM",60,75,550],
 ["C16",35,"Steve Haslam","","ENG","1979-09-06","CB","RB",62,75,550],
 ["C16",37,"Graham Hyde","","ENG","1970-11-10","DM","CM",70,70,2200],
 ["C17",24,"Phil Warner","","ENG","1979-02-02","RB","RW",60,69,550],
 ["C17",25,"Garry Monk","","ENG","1979-03-06","CB","RB",61,74,550],
 ["C17",26,"Richard Dryden","","ENG","1969-06-14","CB","DM",69,69,2200],
 ["C17",27,"Kevin Gibbens","","ENG","1979-11-04","CM","AM",58,68,300],
 ["C17",28,"John Beresford","","ENG","1966-09-04","LB","LW",73,73,3450],
 ["C17",29,"Shayne Bradley","","ENG","1979-12-08","ST","AM",57,68,300],
 ["C17",30,"David Hirst","","ENG","1967-12-07","ST","AM",74,74,3450],
 ["C18",16,"Clive Wilson","","ENG","1961-11-13","LB","LW",68,68,1350],
 ["C18",21,"Rory Allen","","ENG","1977-10-17","ST","AM",63,73,700],
 ["C18",26,"Ledley King","","ENG","1980-10-12","CB","DM",57,87,400],
 ["C18",29,"Paul McVeigh","","NIR","1977-12-06","ST","LW",65,73,1350],
 ["C18",30,"Hans Segers","","NED","1961-10-30","GK",null,64,64,700],
 ["C18",32,"Luke Young","","ENG","1979-07-19","RB","CB",63,81,700],
 ["C18",33,"Mark Gower","","ENG","1978-10-05","CM","RW",60,73,700],
 ["C18",35,"Alton Thelwell","","ENG","1980-09-05","CB","RB",56,73,400],
 ["C19",7,"Marc Keller","","FRA","1968-01-14","RW","AM",73,73,3450],
 ["C19",9,"Paul Kitson","","ENG","1971-01-09","ST","AM",73,73,3450],
 ["C19",21,"Les Sealey","","ENG","1957-09-29","GK",null,61,61,550],
 ["C19",23,"Scott Mean","","ENG","1973-12-13","CM","LW",63,67,550],
 ["C19",24,"Samassi Abou","","CIV","1973-04-04","ST","RW",69,73,2200],
 ["C19",27,"Emmanuel Omoyinmi","","ENG","1977-12-28","ST","RW",60,69,550],
 ["C19",28,"Chris Coyne","","AUS","1978-12-20","CB","RB",60,71,550],
 ["C20",5,"Dean Blackwell","","ENG","1969-12-05","CB","LB",72,72,3450],
 ["C20",14,"Jon Goodman","","IRL","1971-06-02","ST","RW",68,68,1050],
 ["C20",22,"Andy Clarke","","ENG","1967-07-22","ST","LW",68,68,1050],
 ["C20",24,"Peter Fear","","ENG","1973-09-10","CM","DM",68,71,1050],
 ["C20",27,"Damien Francis","","JAM","1979-02-27","CM","AM",60,77,550],
 ["C20",30,"Peter Hawkins","","ENG","1978-09-19","LB","CB",57,69,300],
 ["C20",33,"Brendan Murphy","","IRL","1975-08-19","GK",null,59,67,300]
,["C03",14,"Martin Dahlin","","SWE","1968-04-16","ST","AM",73,73,3650],
 ["C03",25,"David Worrell","","IRL","1978-01-12","RB","CB",60,69,500],
 ["C03",35,"Graham Coughlan","","IRL","1974-11-18","CB",null,64,69,800],
 ["C07",30,"Danny Porter","","ENG","1979-01-23","CM","RW",56,66,300],
 ["C19",31,"Lee Boylan","","IRL","1978-09-02","ST","AM",58,68,400]
 );
 // Scottish additions. Hibs retain their base slot IDs, including on reload.
 if(edition>=3)rows.push(
 ["EU051",7,"Craig Hignett","","ENG","1970-01-12","AM","CM",77,77,3500],
 ["EU051",9,"Mike Newell","","ENG","1965-01-27","ST","AM",72,72,2350],
 ["EU051",19,"Darren Young","","SCO","1978-10-13","CM","DM",66,75,650],
 ["EU051",24,"Russell Duncan","","SCO","1980-09-15","DM","CM",56,68,300],
 ["EU051",27,"Baldur Bett","","ISL","1980-04-12","CM","AM",55,67,300],
 ["EU051",29,"Darren Mackie","","SCO","1982-01-05","ST","RW",54,73,200],
 ["EU051",31,"Fergus Tiernan","","SCO","1982-03-01","CM","LW",51,65,150],
 ["EU001",25,"Tommy Johnson","","ENG","1971-01-15","ST","RW",73,73,4250],
 ["EU001",26,"Andy McCondichie","","SCO","1977-08-21","GK",null,59,67,600],
 ["EU001",27,"Colin Healy","","IRL","1980-03-14","CM","DM",60,75,550],
 ["EU001",28,"Barry Elliot","","SCO","1978-10-24","ST","LW",60,69,550],
 ["EU001",29,"Liam Keogh","","SCO","1981-09-06","CM","RW",53,66,300],
 ["EU001",30,"Jamie Smith","","SCO","1980-11-20","RW","AM",60,76,450],
 ["EU001",31,"Malky Mackay","","SCO","1972-02-19","CB",null,72,75,2900],
 ["EU001",32,"Darren Jackson","","SCO","1966-07-25","ST","AM",73,73,3900],
 ["SC01",23,"Gennaro Gattuso","","ITA","1978-01-09","DM","CM",76,88,3250],
 ["SC01",24,"Jonatan Johansson","","FIN","1975-08-16","ST","RW",73,79,2800],
 ["SC01",25,"Theo Snelders","","NED","1963-12-07","GK",null,71,71,2100],
 ["SC01",26,"Barry Nicholson","","SCO","1978-08-24","CM","RB",62,75,650],
 ["SC01",27,"Charlie Miller","","SCO","1976-03-18","AM","CM",73,78,2650],
 ["SC01",28,"Sebastián Rozental","","CHI","1976-09-01","ST","AM",72,79,3200],
 ["SC01",29,"Mark Brown","","SCO","1981-02-28","GK",null,56,73,350],
 ["SC01",30,"Bob Malcolm","","SCO","1980-11-12","CB","DM",58,72,400],
 ["SC02",28,"Michael Dickie","","SCO","1979-05-05","CB","RB",54,63,250],
 ["SC02",30,"Graham Bayne","","SCO","1979-08-22","ST",null,57,68,300],
 ["SC02",32,"Steven Milne","","SCO","1980-05-05","ST","RW",56,70,250],
 ["SC02",27,"Hugh Robertson","","SCO","1975-03-19","LB","LW",62,67,600],
 ["SC03",23,"Robbie Winters","","SCO","1974-11-04","ST","LW",75,78,1950],
 ["SC03",24,"Gary McSwegan","","SCO","1970-09-24","ST",null,71,71,1600],
 ["SC03",25,"Jim Paterson","","SCO","1979-09-25","LB","LW",61,73,450],
 ["SC03",26,"Jamie Dolan","","SCO","1969-02-22","DM","CM",70,70,1300],
 ["SC03",27,"Paul Gallacher","","SCO","1979-08-16","GK",null,60,75,450],
 ["SC03",28,"Stephen McConalogue","","SCO","1981-06-16","ST","AM",54,68,200],
 ["SC03",29,"David McCracken","","SCO","1981-10-16","CB","RB",54,70,200],
 ["SC04",22,"Scott McCulloch","","SCO","1975-11-29","LB","CB",66,69,750],
 ["SC04",23,"Derek Ferguson","","SCO","1967-07-31","CM","DM",67,67,900],
 ["SC04",24,"Ivo den Bieman","","NED","1967-02-04","CB","DM",64,64,650],
 ["SC04",25,"David Hay","","SCO","1980-01-02","GK",null,51,63,150],
 ["SC04",26,"Chris Templeman","","SCO","1980-09-11","ST",null,55,68,200],
 ["SC04",27,"Stevie Welsh","","SCO","1968-04-19","CB",null,62,62,550],
 ["SC04",28,"Steven Boyle","","SCO","1980-12-11","RB","CB",51,62,150],
 ["SC05",22,"David Weir","","SCO","1970-05-10","CB","RB",77,79,2600],
 ["SC05",23,"Jim Hamilton","","SCO","1976-02-09","ST",null,70,74,1450],
 ["SC05",24,"Scott Severin","","SCO","1979-02-15","DM","CB",62,77,550],
 ["SC05",25,"Robbie Horn","","SCO","1977-08-03","CB","LB",60,68,450],
 ["SC05",26,"Kenny Milne","","SCO","1979-08-26","CB","LB",58,69,350],
 ["SC05",27,"Myles Hogarth","","SCO","1975-03-30","GK",null,61,66,550],
 ["SC06",22,"Owen Coyle","","IRL","1966-07-14","ST","AM",71,71,1650],
 ["SC06",23,"Kevin Christie","","SCO","1976-04-01","CB","RB",64,68,650],
 ["SC06",24,"Stevie Hammell","","SCO","1982-02-18","LB","LW",53,75,150],
 ["SC06",25,"Daniel Kemp","","SCO","1980-01-20","ST",null,53,63,200],
 ["SC06",26,"David White","","SCO","1979-08-09","CB","DM",55,65,250],
 ["SC06",27,"Phil Bannister","","SCO","1980-08-06","GK",null,51,64,200],
 ["SC06",28,"Billy Davies","","SCO","1964-05-31","CM","DM",61,61,650],
 ["SC06",29,"Sandy Hodge","","SCO","1980-10-04","LB","LW",53,64,200],
 ["EU052",22,"Pat Nevin","","SCO","1963-09-06","RW","LW",70,70,1350],
 ["EU052",23,"Jim Lauchlan","","SCO","1977-02-02","CB",null,67,76,750],
 ["EU052",24,"Chris Innes","","SCO","1976-07-13","CB","RB",63,70,550],
 ["EU052",25,"Gary McCutcheon","","SCO","1978-10-08","ST",null,58,68,350],
 ["EU052",26,"Stuart Davidson","","SCO","1979-08-03","CM","DM",57,69,300],
 ["EU052",27,"Adam Strain","","SCO","1980-12-19","GK",null,53,65,200],
 ["EU053",22,"Allan Ferguson","","SCO","1969-03-21","GK",null,68,68,850],
 ["EU053",24,"Darren Dods","","SCO","1975-06-07","CB",null,67,71,750],
 ["EU053",25,"Charlie King","","SCO","1979-11-15","ST","AM",56,66,250],
 ["EU053",26,"Stuart Malcolm","","SCO","1979-08-20","CB","RB",57,68,300],
 ["EU053",27,"Mark McCulloch","","SCO","1980-03-14","RB","CM",55,68,250],
 ["EU053",31,"Keigan Parker","","SCO","1982-06-08","ST","LW",53,72,150],
 ["EU053",20,"Davide Xausa","","CAN","1976-03-10","AM","ST",63,68,550],
 ["SC11",1,"Bryan Gunn","","SCO","1963-12-22","GK",null,70,70,1250],
 ["SC11",2,"Ólafur Gottskálksson","","ISL","1968-03-12","GK",null,69,69,1150],
 ["SC11",4,"John Hughes","","SCO","1964-09-09","CB",null,70,70,1450],
 ["SC11",5,"Shaun Dennis","","SCO","1969-12-20","CB","DM",67,67,950],
 ["SC11",6,"Rab Shannon","","SCO","1966-04-20","RB","CB",65,65,800],
 ["SC11",8,"Stuart Lovell","","AUS","1972-01-09","CM","DM",68,69,1100],
 ["SC11",10,"Pat McGinlay","","SCO","1967-05-30","AM","CM",71,71,1350],
 ["SC11",11,"David Elliot","","SCO","1969-11-13","LW","LB",64,64,700],
 ["SC11",12,"Tony Rougier","","TRI","1971-07-17","RW","ST",70,70,1200],
 ["SC11",13,"Stevie Crawford","","SCO","1974-01-09","ST","AM",71,75,1400],
 ["SC11",14,"Barry Lavety","","SCO","1974-08-21","ST",null,68,70,1050],
 ["SC11",15,"Mark Dempsie","","SCO","1980-10-19","CB",null,55,67,250],
 ["SC11",17,"Michael Renwick","","SCO","1976-02-29","RB","LB",63,69,550],
 ["SC11",18,"Scott Bannerman","","SCO","1979-03-21","CM","DM",58,68,300],
 ["SC11",21,"Kenny Miller","","SCO","1979-12-23","ST","RW",61,81,400],
 ["SC11",23,"Tam McManus","","SCO","1981-02-28","ST","AM",54,71,200],
 ["SC11",24,"Alan Reid","","SCO","1980-10-21","RB","CM",55,67,200],
 ["SC11",25,"Paul Tosh","","SCO","1973-10-18","ST","LW",65,68,700]
 );
 // First Division season appearances. Estimated ages are not dates of birth.
 if(edition>=4)rows.push(
 ["SC12",1,"Paul Mathers","","SCO",28,"GK",null,68,68,650],
 ["SC12",3,"Jamie McQuilken","","SCO",23,"LB","RB",67,70,650],
 ["SC12",6,"Martyn Corrigan","","SCO",20,"RB","LB",67,73,650],
 ["SC12",7,"Scott McKenzie","","SCO",27,"DM","CM",68,68,650],
 ["SC12",10,"David Moss","","ENG",29,"AM","CM",68,68,650],
 ["SC12",11,"David Hagen","","SCO",25,"LW","RW",69,70,650],
 ["SC12",12,"Kevin McAllister","","SCO",35,"RW","LW",67,67,650],
 ["SC12",13,"Scott Crabbe","","SCO",29,"ST","AM",68,68,650],
 ["SC12",14,"Marino Keith","","SCO",23,"ST","AM",69,72,650],
 ["SC12",17,"Andy Lawrie","","SCO",19,"RB","LB",64,71,420],
 ["SC12",18,"Mark Kerr","","SCO",16,"CM","AM",61,76,290],
 ["SC12",20,"Peter Duffield","","ENG",29,"RW","LW",64,64,420],
 ["SC12",24,"Neil Oliver","","SCO",31,"CB","DM",62,62,420],
 ["SC13",1,"Craig Nelson","","SCO",27,"GK",null,66,66,570],
 ["SC13",3,"David Winnie","","SCO",31,"LB","RB",65,65,570],
 ["SC13",5,"David Craig","","SCO",29,"CB","DM",67,67,570],
 ["SC13",6,"John Robertson","","SCO",22,"RB","LB",65,69,570],
 ["SC13",7,"Andy Millen","","SCO",33,"DM","CM",66,66,570],
 ["SC13",8,"John Davies","","SCO",25,"CM","AM",67,68,570],
 ["SC13",10,"Billy Findlay","","SCO",27,"AM","CM",66,66,570],
 ["SC13",11,"Andy Lyons","","ENG",31,"LW","RW",67,67,570],
 ["SC13",13,"Glynn Hurst","","ENG",22,"ST","AM",66,70,570],
 ["SC13",14,"Andy Walker","","SCO",33,"ST","AM",67,67,570],
 ["SC13",17,"Gordon Burns","","SCO",19,"RB","LB",62,69,370],
 ["SC13",25,"Russell Kelly","","SCO",22,"CM","AM",61,65,370],
 ["SC14",1,"John Martin","","SCO",39,"GK",null,65,65,490],
 ["SC14",3,"Austin McCann","","SCO",18,"LB","RB",59,67,220],
 ["SC14",5,"Jimmy Sandison","","SCO",33,"CB","DM",66,66,490],
 ["SC14",6,"Sandy Stewart","","SCO",32,"RB","LB",64,64,490],
 ["SC14",7,"Kenny Black","","SCO",34,"DM","CM",65,65,490],
 ["SC14",9,"Marvyn Wilson","","SCO",24,"CM","AM",64,66,490],
 ["SC14",11,"Allan Moore","","SCO",33,"LW","RW",66,66,490],
 ["SC14",13,"Steve Cooper","","ENG",34,"ST","AM",65,65,490],
 ["SC14",14,"Gareth Evans","","ENG",31,"ST","AM",66,66,490],
 ["SC14",16,"David Farrell","","SCO",28,"LB","RB",60,60,320],
 ["SC14",18,"Stephen McKeown","","SCO",17,"CM","AM",54,63,220],
 ["SC14",24,"Paul Jack","","SCO",32,"CB","DM",59,59,320],
 ["SC14",25,"Gary Mackay","","SCO",34,"CM","AM",60,60,320],
 ["SC14",4,"Forbes Johnston","","SCO",26,"CB","DM",65,65,490],
 ["SC15",1,"Derek Scrimgeour","","SCO",19,"GK",null,64,71,470],
 ["SC15",3,"Chris Kerr","","SCO",22,"LB","RB",63,67,470],
 ["SC15",5,"Norrie McWhirter","","SCO",28,"CB","DM",65,65,470],
 ["SC15",6,"David McNamee","","SCO",17,"RB","LB",57,76,210],
 ["SC15",7,"Tommy Turner","","SCO",35,"DM","CM",64,64,470],
 ["SC15",8,"Hugh Murray","","SCO",19,"CM","AM",65,72,470],
 ["SC15",10,"Iain Nicolson","","SCO",21,"AM","CM",64,69,470],
 ["SC15",11,"Burton O'Brien","","SCO",17,"LW","RW",57,66,210],
 ["SC15",13,"Mark Yardley","","SCO",28,"ST","AM",64,64,470],
 ["SC15",14,"Steve McGarry","","SCO",18,"ST","AM",60,68,210],
 ["SC15",15,"Ronnie McQuilter","","SCO",27,"CB","DM",58,58,300],
 ["SC15",24,"Barry McLaughlin","","SCO",25,"CB","DM",58,59,300],
 ["SC15",25,"Paul Rudden","","SCO",22,"CM","AM",59,63,300],
 ["SC16",1,"David Wylie","","SCO",32,"GK",null,64,64,450],
 ["SC16",3,"Owen Archdeacon","","SCO",32,"LB","RB",63,63,450],
 ["SC16",5,"Paul Fenwick","","CAN",28,"CB","DM",65,65,450],
 ["SC16",6,"Derek Collins","","SCO",29,"RB","LB",63,63,450],
 ["SC16",7,"Harry Curran","","SCO",25,"DM","CM",64,65,450],
 ["SC16",8,"Martin Foster","","ENG",20,"CM","AM",65,71,450],
 ["SC16",10,"Craig McPherson","","SCO",26,"AM","CM",64,64,450],
 ["SC16",12,"John Morrow","","SCO",25,"RW","LW",63,64,450],
 ["SC16",13,"Warren Hawke","","ENG",27,"ST","AM",64,64,450],
 ["SC16",14,"Kevin Twaddle","","SCO",26,"ST","AM",65,65,450],
 ["SC16",18,"Stephen Aitken","","SCO",21,"CM","AM",58,63,290],
 ["SC16",24,"John Anderson","","SCO",25,"CB","DM",58,59,290],
 ["SC16",25,"Paul Blair","","SCO",22,"CM","AM",59,63,290],
 ["SC17",1,"Colin Scott","","SCO",28,"GK",null,63,63,400],
 ["SC17",2,"Roy Naylor","","SCO",26,"GK",null,59,59,400],
 ["SC17",3,"Paul Lovering","","SCO",22,"LB","RB",62,66,400],
 ["SC17",4,"Joe McLaughlin","","SCO",38,"CB","DM",63,63,400],
 ["SC17",5,"Kenny Brannigan","","SCO",33,"CB","DM",64,64,400],
 ["SC17",6,"Fraser Wishart","","SCO",33,"RB","LB",62,62,400],
 ["SC17",7,"Davie Nicholls","","SCO",26,"DM","CM",63,63,400],
 ["SC17",9,"Sandy Robertson","","SCO",27,"CM","AM",62,62,400],
 ["SC17",10,"Derek McWilliams","","SCO",32,"AM","CM",63,63,400],
 ["SC17",13,"Scott Miller","","SCO",26,"ST","AM",63,63,400],
 ["SC17",15,"Lee Gardner","","SCO",22,"CB","DM",57,61,260],
 ["SC17",17,"James McKinstry","","SCO",19,"RB","LB",59,66,260],
 ["SC17",20,"Colin McDonald","","SCO",24,"RW","LW",59,61,260],
 ["SC17",24,"Graeme Love","","SCO",21,"CB","DM",57,62,260],
 ["SC17",25,"Danny McKelvie","","SCO",22,"CM","AM",58,62,260],
 ["SC18",1,"Guido van de Kamp","","NED",34,"GK",null,62,62,390],
 ["SC18",5,"Marvin Andrews","","TRI",22,"CB","DM",63,76,390],
 ["SC18",6,"Craig McEwan","","SCO",20,"RB","LB",61,67,390],
 ["SC18",7,"Dave Bowman","","SCO",34,"DM","CM",62,62,390],
 ["SC18",8,"Danny Lennon","","SCO",29,"CM","AM",63,63,390],
 ["SC18",10,"Ian Cameron","","SCO",31,"AM","CM",62,62,390],
 ["SC18",12,"Paul Hartley","","SCO",21,"RW","LW",61,76,390],
 ["SC18",13,"Craig Dargo","","SCO",20,"ST","AM",62,76,390],
 ["SC18",14,"Keith Wright","","SCO",33,"ST","AM",63,63,390],
 ["SC18",15,"Kevin Fotheringham","","SCO",22,"CB","DM",56,60,260],
 ["SC18",24,"Paul Browne","","SCO",23,"CB","DM",56,59,260],
 ["SC18",25,"Stevie Tosh","","SCO",25,"CM","AM",57,58,260],
 ["SC19",1,"Ian MacFarlane","","SCO",27,"GK",null,61,61,360],
 ["SC19",3,"Eddie Cunnington","","SCO",26,"LB","RB",60,60,360],
 ["SC19",5,"Tommy Tait","","SCO",28,"CB","DM",62,62,360],
 ["SC19",6,"Steven Renicks","","SCO",22,"RB","LB",60,64,360],
 ["SC19",7,"Chris Hillcoat","","SCO",28,"DM","CM",61,61,360],
 ["SC19",8,"Steven Thomson","","SCO",23,"CM","AM",62,65,360],
 ["SC19",10,"Nicky Henderson","","SCO",25,"AM","CM",61,62,360],
 ["SC19",11,"Darren Henderson","","SCO",31,"LW","RW",62,62,360],
 ["SC19",12,"Ian McAulay","","SCO",24,"RW","LW",60,62,360],
 ["SC19",13,"Gary Wales","","SCO",19,"ST","AM",61,76,360],
 ["SC19",14,"Steve McCormick","","SCO",29,"ST","AM",62,62,360],
 ["SC19",18,"Gary Clark","","SCO",27,"CM","AM",55,55,240],
 ["SC19",25,"Paul McKenzie","","SCO",23,"CM","AM",56,59,240],
 ["SC20",1,"Gary Matthews","","SCO",27,"GK",null,61,61,350],
 ["SC20",3,"Tom Black","","SCO",35,"LB","RB",60,60,350],
 ["SC20",5,"Mark Campbell","","SCO",20,"CB","DM",62,68,350],
 ["SC20",6,"Paul McIntyre","","SCO",30,"RB","LB",60,60,350],
 ["SC20",7,"Paul Watson","","SCO",25,"DM","CM",61,62,350],
 ["SC20",8,"Allan Jenkins","","SCO",18,"CM","AM",54,62,160],
 ["SC20",10,"Jason Young","","SCO",24,"AM","CM",61,63,350],
 ["SC20",11,"Paul Brownlie","","SCO",23,"LW","RW",62,65,350],
 ["SC20",12,"Mark Skilling","","SCO",24,"RW","LW",60,62,350],
 ["SC20",13,"Ian Harty","","SCO",20,"ST","AM",61,67,350],
 ["SC20",14,"Paul Ronald","","SCO",27,"ST","AM",62,62,350],
 ["SC20",18,"Gavin Galloway","","SCO",23,"CM","AM",55,58,230],
 ["SC20",25,"Paul Archdeacon","","SCO",23,"CM","AM",56,59,230]
 );
 // English First Division. Squad slots retain their original aliases.
 if(edition>=5)rows.push(
 ["C21",1,"Thomas Sørensen","","DEN",22,"GK",null,77,84,6450],
 ["C21",2,"Andy Marriott","","WAL",27,"GK",null,70,71,2350],
 ["C21",3,"Paul Heckingbottom","","ENG",21,"LB","RB",66,73,2950],
 ["C21",4,"Michael Gray","","ENG",24,"LB","LW",76,80,4100],
 ["C21",5,"Paul Butler","","ENG",25,"CB","DM",74,77,4250],
 ["C21",6,"Jody Craddock","","ENG",23,"CB","DM",72,78,3800],
 ["C21",7,"Andy Melville","","WAL",29,"CB","DM",75,75,5900],
 ["C21",9,"Chris Makin","","ENG",25,"RB","LB",74,76,4750],
 ["C21",10,"Darren Holloway","","ENG",20,"RB","LB",67,75,3050],
 ["C21",11,"Kevin Ball","","ENG",33,"DM","CM",75,75,4750],
 ["C21",12,"Chris Lumsdon","","ENG",18,"CM","DM",61,70,2150],
 ["C21",13,"John Mullin","","ENG",22,"CM","DM",69,74,4250],
 ["C21",15,"Allan Johnston","","SCO",24,"LW","RW",77,80,5800],
 ["C21",16,"Nicky Summerbee","","ENG",26,"RW","LW",76,77,8200],
 ["C21",17,"Lee Clark","","ENG",25,"CM","DM",77,79,5800],
 ["C21",18,"Kevin Phillips","","ENG",25,"ST","AM",82,87,10050],
 ["C21",19,"Niall Quinn","","IRL",31,"ST","AM",79,79,9200],
 ["C21",20,"Danny Dichio","","ENG",23,"ST","AM",72,77,3350],
 ["C21",21,"Michael Bridges","","ENG",20,"ST","AM",72,83,2650],
 ["C21",22,"Sam Aiston","","ENG",21,"RW","LW",64,70,850],
 ["C21",23,"Luke Weaver","","ENG",19,"GK",null,55,67,500],
 ["C21",24,"Martin Scott","","ENG",30,"LB","LW",71,71,3300],
 ["C21",25,"George McCartney","","NIR",17,"LB","CB",54,78,850],
 ["C22",1,"Gary Walsh","","ENG",30,"GK",null,71,71,2400],
 ["C22",2,"Mark Prudhoe","","ENG",34,"GK",null,60,60,900],
 ["C22",3,"Wayne Jacobs","","ENG",29,"LB","RB",68,68,1700],
 ["C22",4,"Lee Todd","","ENG",26,"LB","RB",65,67,1100],
 ["C22",5,"Darren Moore","","ENG",24,"CB","DM",72,77,1550],
 ["C22",6,"Andy O'Brien","","IRL",19,"CB","DM",66,79,1400],
 ["C22",7,"John Dreyer","","ENG",35,"CB","DM",68,68,1950],
 ["C22",8,"Mark Bower","","ENG",18,"CB","DM",58,73,600],
 ["C22",9,"Ashley Westwood","","ENG",21,"RB","LB",63,71,1100],
 ["C22",10,"Stephen Wright","","SCO",26,"RB","LB",70,72,3800],
 ["C22",12,"Stuart McCall","","SCO",34,"CM","DM",77,77,7350],
 ["C22",13,"Paul Bolland","","ENG",18,"CM","DM",58,70,1400],
 ["C22",14,"Craig Ramage","","ENG",28,"AM","CM",70,70,3350],
 ["C22",15,"Peter Beagrie","","ENG",32,"LW","RW",74,74,5300],
 ["C22",16,"Jamie Lawrence","","JAM",28,"RW","LW",69,70,1550],
 ["C22",17,"Gareth Whalley","","IRL",24,"CM","AM",70,74,1400],
 ["C22",18,"Lee Mills","","ENG",28,"ST","AM",74,75,5150],
 ["C22",19,"Gordon Watson","","ENG",27,"ST","AM",71,71,3350],
 ["C22",20,"Robbie Blake","","ENG",22,"ST","AM",72,79,5300],
 ["C22",21,"Edinho","","BRA",31,"ST","AM",70,74,4100],
 ["C22",22,"Gareth Grant","","ENG",17,"ST","RW",55,68,850],
 ["C22",23,"Daniel Verity","","ENG",18,"CB","RB",54,65,850],
 ["C25",1,"Alec Chamberlain","","ENG",34,"GK",null,73,73,4250],
 ["C25",2,"Chris Day","","ENG",23,"GK",null,66,73,2700],
 ["C25",3,"Clint Easton","","ENG",20,"LB","RB",63,73,2700],
 ["C25",4,"Paul Robinson","","ENG",19,"LB","RB",69,78,3300],
 ["C25",5,"Keith Millen","","ENG",31,"CB","DM",68,68,1100],
 ["C25",6,"Steve Palmer","","ENG",30,"CB","DM",71,71,1100],
 ["C25",7,"Darren Ward","","ENG",19,"CB","DM",61,74,750],
 ["C25",8,"Robert Page","","WAL",23,"CB","DM",72,78,1000],
 ["C25",9,"Nigel Gibbs","","ENG",32,"RB","LB",70,70,4250],
 ["C25",10,"Darren Bazeley","","ENG",25,"RB","LB",71,73,1700],
 ["C25",11,"Richard Johnson","","AUS",24,"DM","CM",71,75,4250],
 ["C25",12,"Micah Hyde","","JAM",23,"CM","AM",70,76,3050],
 ["C25",13,"Alexandre Bonnot","","FRA",25,"CM","DM",64,67,3300],
 ["C25",14,"Alon Hazan","","ISR",30,"AM","CM",71,71,3300],
 ["C25",15,"Peter Kennedy","","NIR",24,"LW","RW",70,73,1400],
 ["C25",16,"Tony Daley","","ENG",30,"RW","LW",69,69,1000],
 ["C25",18,"Tommy Mooney","","ENG",26,"ST","LB",72,74,3350],
 ["C25",19,"Allan Smart","","SCO",24,"ST","AM",67,71,1400],
 ["C25",20,"Jason Lee","","ENG",27,"ST","AM",68,69,3800],
 ["C25",21,"Gifton Noel-Williams","","ENG",18,"ST","AM",67,79,950],
 ["C25",22,"Tommy Smith","","ENG",18,"ST","RW",61,78,850],
 ["C25",23,"David Perpetuini","","ENG",18,"LB","CM",55,70,850],
 ["C25",24,"Nick Wright","","ENG",22,"RW","ST",66,71,850],
 ["C25",25,"Ronny Rosenthal","","ISR",34,"ST","LW",69,69,2100]
 );
 // First Division 1998-99 season records. Ages, ability and earnings are estimates.
 if(edition>=6)rows.push(
 ["C23",1,"Richard Wright","","ENG",20,"GK",null,75,83,3320],
 ["C23",2,"Lee Bracey","","ENG",30,"GK",null,68,68,1550],
 ["C23",3,"Jamie Clapham","","ENG",22,"LB","RB",72,75,3320],
 ["C23",5,"Tony Mowbray","","ENG",34,"CB","DM",70,70,4100],
 ["C23",6,"Mark Venus","","ENG",31,"CB","DM",72,72,3320],
 ["C23",7,"Jason Cundy","","ENG",28,"CB","DM",69,69,5150],
 ["C23",8,"Titus Bramble","","ENG",17,"CB","DM",60,78,1310],
 ["C23",9,"Mauricio Taricco","","ARG",25,"RB","LB",72,72,5150],
 ["C23",11,"Mick Stockwell","","ENG",33,"DM","CM",72,72,3320],
 ["C23",12,"Adam Tanner","","ENG",24,"CM","DM",69,70,5150],
 ["C23",13,"Matt Holland","","ENG",24,"CM","DM",74,79,5900],
 ["C23",14,"Kieron Dyer","","ENG",19,"AM","CM",75,86,3320],
 ["C23",15,"Bobby Petta","","NED",22,"LW","RW",71,74,2150],
 ["C23",17,"Paul Mason","","ENG",31,"CM","DM",67,67,1200],
 ["C23",18,"David Johnson","","JAM",22,"ST","AM",74,79,3320],
 ["C23",19,"James Scowcroft","","ENG",22,"ST","AM",73,76,3320],
 ["C23",20,"Richard Naylor","","ENG",21,"ST","AM",68,72,2150],
 ["C23",21,"Richard Logan","","ENG",18,"ST","AM",61,68,1310],
 ["C23",22,"Wayne Brown","","ENG",20,"CB","DM",67,72,1310],
 ["C24",1,"Kevin Poole","","ENG",35,"GK",null,69,69,4250],
 ["C24",2,"Ian Bennett","","ENG",26,"GK",null,66,66,2150],
 ["C24",3,"Martin Grainger","","ENG",25,"LB","RB",70,70,2150],
 ["C24",4,"Simon Charlton","","ENG",26,"LB","RB",67,67,2700],
 ["C24",5,"Gary Ablett","","ENG",32,"CB","DM",72,72,2980],
 ["C24",6,"Darren Purse","","ENG",21,"CB","DM",71,75,2980],
 ["C24",7,"Darren Wassall","","ENG",30,"CB","DM",67,67,2950],
 ["C24",8,"Simon Marsh","","ENG",25,"CB","DM",66,66,1400],
 ["C24",9,"Gary Rowett","","ENG",24,"RB","LB",70,71,2950],
 ["C24",10,"Jerry Gill","","ENG",27,"RB","LB",68,68,1950],
 ["C24",11,"Martyn O'Connor","","CAY",30,"DM","CM",72,72,4750],
 ["C24",12,"Bryan Hughes","","ENG",22,"CM","DM",67,70,2150],
 ["C24",13,"Chris Marsden","","ENG",29,"CM","AM",70,70,2950],
 ["C24",14,"Jon McCarthy","","NIR",28,"AM","CM",67,67,2350],
 ["C24",15,"Tony Hey","","GER",23,"LW","RW",72,74,2980],
 ["C24",16,"Peter Ndlovu","","ZIM",25,"RW","LW",71,71,2980],
 ["C24",17,"Steve Robinson","","ENG",23,"CM","DM",66,68,4750],
 ["C24",18,"Paul Furlong","","ENG",29,"ST","AM",72,72,2980],
 ["C24",19,"Dele Adebola","","NGA",23,"ST","AM",71,73,3050],
 ["C24",20,"Nicky Forster","","ENG",24,"ST","AM",67,68,5300],
 ["C24",21,"Andrew Johnson","","ENG",17,"ST","AM",58,66,1180],
 ["C24",22,"Michael Johnson","","JAM",25,"CB","DM",68,68,1700],
 ["C24",23,"Chris Holland","","ENG",22,"CM","AM",66,69,1700],
 ["C24",24,"Howard Forinton","","ENG",22,"ST","AM",66,69,1700],
 ["C26",1,"Jussi Jääskeläinen","","FIN",23,"GK",null,73,82,5150],
 ["C26",2,"Keith Branagan","","IRL",32,"GK",null,67,67,2950],
 ["C26",3,"Robbie Elliott","","ENG",24,"LB","RB",73,74,3300],
 ["C26",4,"Jimmy Phillips","","ENG",32,"LB","RB",67,67,3300],
 ["C26",5,"Mark Fish","","RSA",24,"CB","DM",72,73,3700],
 ["C26",6,"Guðni Bergsson","","ISL",33,"CB","DM",72,72,3270],
 ["C26",7,"Andy Todd","","ENG",23,"CB","DM",67,69,1700],
 ["C26",8,"Mike Whitlow","","ENG",30,"CB","DM",68,68,2650],
 ["C26",9,"Neil Cox","","ENG",26,"RB","LB",71,73,4600],
 ["C26",11,"Per Frandsen","","DEN",28,"DM","CM",72,72,5900],
 ["C26",12,"Jamie Fullarton","","SCO",24,"CM","AM",69,70,2650],
 ["C26",13,"Claus Jensen","","DEN",21,"CM","DM",71,75,1950],
 ["C26",14,"Michael Johansen","","DEN",26,"AM","CM",67,67,3300],
 ["C26",15,"Ricardo Gardner","","JAM",19,"LW","RW",69,75,2150],
 ["C26",17,"Scott Sellars","","ENG",32,"CM","DM",68,68,1950],
 ["C26",18,"Dean Holdsworth","","ENG",29,"ST","AM",71,71,4100],
 ["C26",19,"Nathan Blake","","WAL",26,"ST","AM",72,72,3270],
 ["C26",20,"Eiður Guðjohnsen","","ISL",19,"ST","AM",69,85,1400],
 ["C26",21,"Arnar Gunnlaugsson","","ISL",25,"ST","AM",69,69,2150],
 ["C26",22,"Greg Strong","","ENG",22,"CB","DM",68,71,1860],
 ["C27",1,"Mike Stowell","","ENG",33,"GK",null,72,72,1700],
 ["C27",2,"Matt Murray","","ENG",17,"GK",null,55,78,1440],
 ["C27",3,"Lee Naylor","","ENG",18,"LB","RB",67,74,1440],
 ["C27",5,"Keith Curle","","ENG",34,"CB","DM",72,72,2400],
 ["C27",6,"Dean Richards","","ENG",24,"CB","DM",75,80,3660],
 ["C27",7,"Ady Williams","","WAL",26,"CB","DM",69,69,1550],
 ["C27",8,"Steve Sedgley","","ENG",29,"CB","DM",69,69,5300],
 ["C27",9,"Kevin Muscat","","AUS",24,"RB","LB",72,73,2350],
 ["C27",10,"Gordon Simms","","NIR",17,"RB","LB",60,68,1440],
 ["C27",11,"Neil Emblen","","ENG",27,"DM","CM",73,73,3660],
 ["C27",12,"Mark Atkins","","ENG",29,"CM","AM",70,70,3700],
 ["C27",13,"Simon Osborn","","ENG",26,"CM","DM",74,74,3660],
 ["C27",14,"Steve Corica","","AUS",25,"AM","CM",68,68,3350],
 ["C27",15,"Michael Gilkes","","BRB",33,"LW","RW",73,73,6600],
 ["C27",16,"Andy Turner","","ENG",23,"RW","LW",72,74,2350],
 ["C27",17,"Darren Ferguson","","SCO",26,"CM","AM",70,70,3700],
 ["C27",18,"Robbie Keane","","IRL",18,"ST","AM",76,88,3660],
 ["C27",19,"Steve Bull","","ENG",33,"ST","AM",73,73,6600],
 ["C27",20,"Steve Claridge","","ENG",32,"ST","AM",70,70,3700],
 ["C27",21,"Dominic Foley","","IRL",22,"ST","AM",68,71,1700],
 ["C27",22,"Ryan Green","","WAL",18,"CB","DM",64,71,1440],
 ["C27",23,"Carl Robinson","","WAL",21,"CM","AM",68,72,2090],
 ["C28",1,"Simon Tracey","","ENG",30,"GK",null,70,70,2150],
 ["C28",2,"Alan Kelly","","IRL",29,"GK",null,66,66,2150],
 ["C28",3,"Roger Nilsen","","NOR",29,"LB","RB",70,70,3300],
 ["C28",5,"David Holdsworth","","ENG",29,"CB","DM",72,72,4750],
 ["C28",6,"Traianos Dellas","","GRE",22,"CB","DM",71,74,4750],
 ["C28",7,"Steve Bruce","","ENG",37,"CB","DM",63,63,3050],
 ["C28",8,"Nicky Marker","","ENG",33,"CB","DM",67,67,4100],
 ["C28",9,"Vasilios Borbokis","","GRE",29,"RB","LB",70,70,2400],
 ["C28",10,"Chris Wilder","","ENG",30,"RB","LB",68,68,1550],
 ["C28",11,"Nick Henry","","ENG",29,"DM","CM",71,71,3260],
 ["C28",12,"Curtis Woodhouse","","ENG",18,"CM","AM",61,68,1290],
 ["C28",13,"Ian Hamilton","","ENG",30,"CM","DM",70,70,1750],
 ["C28",14,"Graham Stuart","","ENG",27,"AM","CM",66,66,1550],
 ["C28",15,"Bobby Ford","","ENG",23,"LW","RW",72,74,3260],
 ["C28",16,"Paul Devlin","","ENG",26,"RW","LW",72,72,4250],
 ["C28",17,"Jon Cullen","","ENG",29,"CM","AM",68,68,4100],
 ["C28",18,"Dean Saunders","","WAL",34,"ST","AM",70,70,3800],
 ["C28",19,"Pyotr Kachura","","BLR",26,"ST","AM",70,70,1950],
 ["C28",20,"Marcelo","","BRA",28,"ST","AM",67,67,5300],
 ["C28",21,"Lee Morris","","ENG",18,"ST","AM",60,67,1290],
 ["C28",22,"Wayne Quinn","","ENG",21,"CB","DM",66,70,1860],
 ["C29",1,"Andy Marshall","","ENG",23,"GK",null,69,71,1550],
 ["C29",2,"Robert Green","","ENG",18,"GK",null,58,80,750],
 ["C29",3,"Erik Fuglestad","","NOR",23,"LB","RB",70,72,2810],
 ["C29",5,"Matt Jackson","","ENG",26,"CB","DM",69,69,3050],
 ["C29",6,"Craig Fleming","","ENG",26,"CB","DM",71,71,2810],
 ["C29",8,"Darren Kenton","","ENG",19,"CB","DM",61,67,1110],
 ["C29",9,"Daryl Sutch","","ENG",26,"RB","LB",70,70,4100],
 ["C29",10,"Che Wilson","","ENG",19,"RB","LB",62,68,1110],
 ["C29",11,"Peter Grant","","SCO",32,"DM","CM",69,69,3050],
 ["C29",12,"Darel Russell","","ENG",17,"CM","DM",57,65,1110],
 ["C29",13,"Keith O'Neill","","IRL",22,"CM","AM",69,72,2350],
 ["C29",14,"Chris Llewellyn","","WAL",18,"AM","CM",59,66,1110],
 ["C29",15,"Darren Eadie","","ENG",23,"LW","RW",70,72,2810],
 ["C29",16,"Adrian Forbes","","ENG",19,"RW","LW",66,72,1110],
 ["C29",17,"Neil Adams","","ENG",32,"CM","DM",67,67,900],
 ["C29",18,"Iwan Roberts","","WAL",29,"ST","AM",70,70,6600],
 ["C29",19,"Craig Bellamy","","WAL",19,"ST","AM",73,86,2810],
 ["C29",20,"Adrian Coote","","NIR",19,"ST","AM",63,69,1110],
 ["C29",23,"Mike Milligan","","IRL",31,"CM","AM",66,66,1600],
 ["C30",1,"Nico Vaesen","","BEL",28,"GK",null,68,68,2280],
 ["C30",2,"Steve Francis","","ENG",34,"GK",null,62,62,700],
 ["C30",3,"Tom Cowan","","SCO",28,"LB","RB",67,67,1950],
 ["C30",4,"Kevin Gray","","ENG",26,"LB","RB",64,64,3300],
 ["C30",5,"Jon Dyson","","ENG",26,"CB","DM",68,68,2280],
 ["C30",6,"Darren Edmondson","","ENG",26,"CB","DM",69,69,2350],
 ["C30",7,"Andy Morrison","","SCO",27,"CB","DM",65,65,3800],
 ["C30",8,"Sam Collins","","ENG",21,"CB","DM",65,69,1400],
 ["C30",9,"Steve Jenkins","","WAL",26,"RB","LB",68,68,2350],
 ["C30",10,"Thomas Heary","","IRL",21,"RB","LB",65,69,1950],
 ["C30",11,"Barry Horne","","WAL",36,"DM","CM",65,65,2650],
 ["C30",12,"Marcus Browning","","WAL",27,"CM","DM",65,65,1400],
 ["C30",13,"Lee Richardson","","ENG",29,"CM","AM",68,68,2280],
 ["C30",15,"Paul Dalton","","ENG",27,"LW","RW",67,67,1750],
 ["C30",16,"Ben Thornley","","ENG",23,"RW","LW",69,71,2280],
 ["C30",17,"David Phillips","","WAL",34,"CM","DM",62,62,2700],
 ["C30",18,"Marcus Stewart","","ENG",25,"ST","AM",74,77,5800],
 ["C30",19,"Wayne Allison","","ENG",29,"ST","AM",67,67,1200],
 ["C30",20,"Delroy Facey","","GRN",18,"ST","AM",59,66,900],
 ["C30",21,"Paul Barnes","","ENG",30,"ST","AM",64,64,2400],
 ["C30",23,"Grant Johnson","","SCO",26,"CM","AM",65,65,1300],
 ["C31",1,"Aidan Davison","","NIR",30,"GK",null,62,62,900],
 ["C31",2,"Steve Croudson","","ENG",17,"GK",null,52,60,400],
 ["C31",3,"Tony Gallimore","","ENG",26,"LB","RB",63,63,1300],
 ["C31",4,"David Smith","","ENG",29,"LB","RB",59,59,700],
 ["C31",5,"Peter Handyside","","SCO",23,"CB","DM",64,66,1300],
 ["C31",6,"Richard Smith","","ENG",27,"CB","DM",62,62,700],
 ["C31",7,"Mark Lever","","ENG",28,"CB","DM",59,59,1400],
 ["C31",8,"Matthew Bloomer","","ENG",19,"CB","DM",55,61,510],
 ["C31",9,"John McDermott","","ENG",29,"RB","LB",63,63,3050],
 ["C31",10,"Danny Butterfield","","ENG",18,"RB","LB",52,59,510],
 ["C31",11,"Stacy Coldicott","","ENG",24,"DM","CM",62,63,500],
 ["C31",12,"Wayne Burnett","","ENG",26,"CM","DM",60,60,1550],
 ["C31",13,"Paul Groves","","ENG",32,"CM","DM",64,64,2150],
 ["C31",15,"Kingsley Black","","NIR",30,"LW","RW",62,62,600],
 ["C31",16,"Kevin Donovan","","ENG",26,"RW","LW",64,64,1400],
 ["C31",17,"Tommy Widdrington","","ENG",26,"CM","DM",59,59,1000],
 ["C31",18,"Jack Lester","","ENG",22,"ST","AM",64,67,1300],
 ["C31",19,"Lee Nogan","","WAL",29,"ST","AM",63,63,1300],
 ["C31",20,"Lee Ashcroft","","ENG",25,"ST","AM",58,58,2350],
 ["C31",21,"Steve Livingstone","","ENG",28,"ST","AM",58,58,1200],
 ["C31",22,"Ben Chapman","","ENG",18,"CB","DM",52,59,510],
 ["C31",23,"Jim Dobbin","","SCO",34,"CM","AM",57,57,740],
 ["C31",24,"Daryl Clare","","IRL",20,"ST","AM",57,62,510],
 ["C32",1,"Alan Miller","","ENG",28,"GK",null,68,68,2090],
 ["C32",2,"Chris Adamson","","ENG",19,"GK",null,59,65,750],
 ["C32",3,"Jason van Blerk","","AUS",30,"LB","RB",69,69,2090],
 ["C32",4,"Paul Holmes","","ENG",29,"LB","RB",64,64,2400],
 ["C32",5,"Paul Mardon","","WAL",28,"CB","DM",69,69,2090],
 ["C32",6,"Shaun Murphy","","AUS",27,"CB","DM",68,68,4750],
 ["C32",7,"Matt Carbon","","ENG",23,"CB","DM",63,65,1100],
 ["C32",8,"Paul Raven","","ENG",28,"CB","DM",63,63,1250],
 ["C32",9,"Andy McDermott","","AUS",21,"RB","LB",67,71,2400],
 ["C32",10,"Danny Gabbidon","","WAL",18,"RB","LB",58,78,820],
 ["C32",11,"Sean Flynn","","ENG",30,"DM","CM",67,67,1400],
 ["C32",12,"Enzo Maresca","","ITA",18,"CM","DM",64,82,820],
 ["C32",13,"Richard Sneekes","","NED",29,"CM","DM",68,68,2700],
 ["C32",15,"Kevin Kilbane","","IRL",21,"LW","RW",68,72,2090],
 ["C32",17,"Mario Bortolazzi","","ITA",33,"CM","AM",65,65,1400],
 ["C32",18,"Lee Hughes","","ENG",22,"ST","AM",74,78,2150],
 ["C32",19,"Mark Angel","","ENG",22,"ST","AM",69,72,2650],
 ["C32",20,"Brian Quailey","","ENG",19,"ST","AM",61,67,820],
 ["C32",21,"Fabian de Freitas","","SUR",25,"ST","AM",63,63,1550],
 ["C32",22,"Daryl Burgess","","ENG",23,"CB","DM",65,67,1190],
 ["C33",1,"David Watson","","ENG",24,"GK",null,70,71,5300],
 ["C33",2,"Tony Bullock","","ENG",26,"GK",null,65,65,1000],
 ["C33",3,"Darren Barnard","","WAL",26,"LB","RB",71,71,2600],
 ["C33",5,"Arjan de Zeeuw","","NED",28,"CB","DM",71,71,3300],
 ["C33",6,"Adie Moses","","ENG",30,"CB","DM",69,69,4250],
 ["C33",7,"Chris Morgan","","ENG",20,"CB","DM",65,70,1030],
 ["C33",8,"Peter Markstedt","","SWE",26,"CB","DM",66,66,1550],
 ["C33",9,"Nicky Eaden","","ENG",25,"RB","LB",70,70,2650],
 ["C33",10,"Scott Jones","","ENG",23,"RB","LB",66,68,1950],
 ["C33",11,"Eric Tinkler","","RSA",28,"DM","CM",69,69,4100],
 ["C33",12,"Darren Sheridan","","ENG",30,"CM","AM",65,65,2400],
 ["C33",13,"Robin van der Laan","","NED",30,"CM","DM",71,71,2600],
 ["C33",14,"Martin Bullock","","ENG",23,"AM","CM",65,67,1700],
 ["C33",16,"Clint Marcelle","","TRI",29,"RW","LW",70,70,2600],
 ["C33",17,"Sean McClare","","ENG",20,"CM","AM",65,70,1030],
 ["C33",18,"Georgi Hristov","","MKD",22,"ST","AM",69,72,1950],
 ["C33",19,"John Hendrie","","SCO",34,"ST","AM",69,69,3300],
 ["C33",20,"Jan Åge Fjørtoft","","NOR",31,"ST","AM",65,65,2150],
 ["C33",21,"Andy Liddell","","SCO",25,"ST","AM",67,67,1100],
 ["C33",23,"Kevin Richardson","","ENG",35,"CM","AM",64,64,1480],
 ["C34",1,"Kevin Miller","","ENG",29,"GK",null,72,72,3570],
 ["C34",2,"Fraser Digby","","ENG",31,"GK",null,67,67,1400],
 ["C34",3,"Hermann Hreiðarsson","","ISL",24,"LB","RB",73,74,4750],
 ["C34",4,"Andy Frampton","","ENG",18,"LB","RB",61,68,1410],
 ["C34",5,"Andy Linighan","","ENG",36,"CB","DM",70,70,1400],
 ["C34",6,"Dave Tuttle","","ENG",25,"CB","DM",72,72,3570],
 ["C34",7,"Craig Moore","","AUS",22,"CB","DM",67,70,2150],
 ["C34",8,"Gordan Petrić","","YUG",29,"CB","DM",68,68,2950],
 ["C34",9,"Dean Austin","","ENG",28,"RB","LB",71,71,5300],
 ["C34",11,"Hayden Mullins","","ENG",19,"DM","CM",68,74,1410],
 ["C34",12,"Simon Rodger","","ENG",27,"CM","DM",69,69,2650],
 ["C34",14,"Saša Ćurčić","","YUG",26,"AM","CM",68,68,3700],
 ["C34",16,"Attilio Lombardo","","ITA",32,"RW","LW",80,80,12800],
 ["C34",17,"Stephen Evans","","WAL",25,"CM","DM",68,68,1200],
 ["C34",18,"Matt Jansen","","ENG",20,"ST","AM",74,81,3570],
 ["C34",19,"Clinton Morrison","","ENG",19,"ST","AM",65,80,1400],
 ["C34",20,"Leon McKenzie","","ENG",20,"ST","AM",65,70,1410],
 ["C34",21,"Mathias Svensson","","SWE",23,"ST","AM",69,71,5900],
 ["C34",22,"David Woozley","","ENG",18,"CB","DM",61,68,1410],
 ["C35",1,"Steve Simonsen","","ENG",19,"GK",null,65,71,900],
 ["C35",2,"Danny Coyne","","WAL",24,"GK",null,63,64,750],
 ["C35",3,"Graham Allen","","ENG",21,"LB","RB",68,72,2230],
 ["C35",5,"John McGreal","","ENG",26,"CB","DM",67,67,2950],
 ["C35",6,"Clint Hill","","ENG",19,"CB","DM",64,70,880],
 ["C35",7,"Dave Challinor","","ENG",22,"CB","DM",65,68,1100],
 ["C35",8,"Georges Santos","","FRA",27,"CB","DM",63,63,1700],
 ["C35",9,"Andy Thompson","","ENG",24,"RB","LB",69,70,2230],
 ["C35",10,"Stephen Frail","","SCO",29,"RB","LB",64,64,3800],
 ["C35",11,"Kenny Irons","","ENG",31,"DM","CM",69,69,3800],
 ["C35",12,"Micky Mellon","","SCO",26,"CM","AM",65,65,2150],
 ["C35",13,"Gary Jones","","ENG",28,"CM","AM",68,68,3050],
 ["C35",14,"Jason Koumas","","WAL",18,"AM","CM",60,79,880],
 ["C35",15,"Alan Mahon","","IRL",20,"LW","RW",66,71,1760],
 ["C35",16,"John Morrissey","","ENG",33,"RW","LW",67,67,2150],
 ["C35",17,"Alan Morgan","","WAL",22,"CM","DM",63,66,3350],
 ["C35",18,"David Kelly","","ENG",32,"ST","AM",67,67,2950],
 ["C35",20,"Andy Parkinson","","ENG",19,"ST","AM",60,66,880],
 ["C35",21,"Lee Jones","","WAL",25,"ST","AM",64,64,600],
 ["C35",22,"Richard Hinds","","ENG",18,"CB","DM",57,64,880],
 ["C35",23,"Liam O'Brien","","IRL",21,"CM","AM",65,69,1270],
 ["C36",1,"Carlo Nash","","ENG",24,"GK",null,66,67,1820],
 ["C36",2,"Ian Gray","","ENG",23,"GK",null,61,63,600],
 ["C36",3,"Colin Woodthorpe","","ENG",27,"LB","RB",66,66,2150],
 ["C36",4,"Des Byrne","","IRL",28,"LB","RB",63,63,2650],
 ["C36",5,"Mike Flynn","","ENG",29,"CB","DM",66,66,3350],
 ["C36",6,"Jim Gannon","","ENG",29,"CB","DM",67,67,2150],
 ["C36",7,"Martin McIntosh","","SCO",27,"CB","DM",61,61,900],
 ["C36",9,"Sean Connelly","","ENG",27,"RB","LB",65,65,1550],
 ["C36",11,"Tom Bennett","","SCO",28,"DM","CM",65,65,3050],
 ["C36",12,"Tony Dinning","","ENG",23,"CM","DM",63,65,1000],
 ["C36",13,"Paul Cook","","ENG",31,"CM","AM",65,65,1000],
 ["C36",14,"Kevin Cooper","","ENG",21,"AM","CM",62,66,2650],
 ["C36",15,"Rob Matthews","","ENG",23,"LW","RW",67,69,1820],
 ["C36",16,"Simon Travis","","ENG",21,"RW","LW",65,69,1950],
 ["C36",17,"Chris Byrne","","ENG",23,"CM","AM",63,65,2650],
 ["C36",18,"Brett Angell","","ENG",29,"ST","AM",66,66,1820],
 ["C36",19,"Ian Thomas-Moore","","ENG",21,"ST","AM",66,70,2650],
 ["C36",20,"Aaron Wilbraham","","ENG",18,"ST","AM",57,64,720],
 ["C36",21,"Jon Daly","","IRL",21,"ST","AM",63,67,1700],
 ["C36",23,"Paul Hughes","","ENG",22,"CM","AM",61,64,1040],
 ["C37",1,"Frank Talia","","AUS",26,"GK",null,64,64,2350],
 ["C37",2,"Steve Mildenhall","","ENG",19,"GK",null,58,64,590],
 ["C37",3,"Mark Robinson","","ENG",29,"LB","RB",64,64,600],
 ["C37",4,"Sol Davis","","ENG",18,"LB","RB",54,61,590],
 ["C37",5,"Gareth Hall","","ENG",29,"CB","DM",66,66,1500],
 ["C37",6,"Craig Taylor","","ENG",25,"CB","DM",64,64,750],
 ["C37",7,"Adam Willis","","ENG",19,"CB","DM",58,64,590],
 ["C37",8,"Alan Reeves","","ENG",30,"CB","DM",61,61,1000],
 ["C37",9,"Brian Borrows","","ENG",37,"RB","LB",61,61,2350],
 ["C37",10,"David Kerslake","","ENG",32,"RB","LB",61,61,1550],
 ["C37",11,"Scott Leitch","","SCO",28,"DM","CM",65,65,1500],
 ["C37",12,"Bobby Howe","","ENG",24,"CM","DM",62,63,750],
 ["C37",13,"Kevin Watson","","ENG",27,"CM","DM",64,64,1250],
 ["C37",15,"Mark Walters","","ENG",34,"LW","RW",63,63,1550],
 ["C37",16,"Ty Gooden","","ENG",25,"RW","LW",66,66,2150],
 ["C37",17,"Robin Hulbert","","ENG",18,"CM","AM",55,62,590],
 ["C37",18,"Iffy Onoura","","SCO",31,"ST","AM",64,64,1200],
 ["C37",19,"George Ndah","","ENG",23,"ST","AM",65,67,1500],
 ["C37",20,"Chris Hay","","SCO",23,"ST","AM",62,64,1550],
 ["C37",21,"Steve Cowe","","ENG",21,"ST","AM",61,65,1700],
 ["C37",23,"Darren Bullock","","ENG",21,"CM","AM",61,65,860],
 ["C38",1,"Jason Kearton","","AUS",29,"GK",null,66,66,3350],
 ["C38",2,"Kevin Welsby","","ENG",24,"GK",null,62,63,750],
 ["C38",3,"Shaun Smith","","ENG",27,"LB","RB",67,67,2150],
 ["C38",4,"Lee Unsworth","","ENG",25,"LB","RB",63,63,900],
 ["C38",5,"Dave Walton","","ENG",25,"CB","DM",68,68,1910],
 ["C38",6,"Chris Lightfoot","","ENG",28,"CB","DM",68,68,2150],
 ["C38",7,"Stephen Foster","","ENG",17,"CB","DM",54,62,750],
 ["C38",8,"Steve Macauley","","ENG",24,"CB","DM",64,65,1550],
 ["C38",9,"Marcus Bignot","","ENG",24,"RB","LB",66,67,2350],
 ["C38",10,"David Wright","","ENG",18,"RB","LB",57,64,750],
 ["C38",11,"Phil Charnock","","ENG",24,"DM","CM",66,67,550],
 ["C38",12,"Kenny Lunt","","ENG",18,"CM","DM",56,63,750],
 ["C38",13,"Jermaine Wright","","ENG",22,"CM","AM",68,71,2650],
 ["C38",15,"Colin Little","","ENG",25,"LW","RW",66,66,600],
 ["C38",16,"Mark Rivers","","ENG",22,"RW","LW",67,70,1910],
 ["C38",17,"Kevin Street","","ENG",20,"CM","DM",61,66,750],
 ["C38",18,"Rodney Jack","","VIN",25,"ST","AM",68,68,2700],
 ["C38",19,"Steve Anthrobus","","ENG",29,"ST","AM",67,67,1910],
 ["C38",20,"Rob Hulse","","ENG",18,"ST","AM",56,75,750],
 ["C38",21,"Peter Smith","","WAL",20,"ST","AM",62,67,750],
 ["C38",22,"Mark Foran","","ENG",20,"CB","DM",60,65,750],
 ["C38",23,"Jamie Collins","","ENG",19,"CM","AM",60,66,750],
 ["C39",1,"Alan Knight","","ENG",37,"GK",null,64,64,1000],
 ["C39",2,"Aaron Flahavan","","ENG",22,"GK",null,63,66,1100],
 ["C39",3,"Lee Russell","","ENG",26,"LB","RB",68,68,1960],
 ["C39",5,"Andy Awford","","ENG",26,"CB","DM",68,68,1960],
 ["C39",6,"Russell Perrett","","ENG",24,"CB","DM",69,70,2350],
 ["C39",7,"Adrian Whitbread","","ENG",26,"CB","DM",65,65,2350],
 ["C39",9,"Robbie Pethick","","ENG",27,"RB","LB",67,67,1100],
 ["C39",11,"David Hillier","","ENG",28,"DM","CM",69,69,1960],
 ["C39",12,"Alan McLoughlin","","IRL",31,"CM","AM",65,65,1000],
 ["C39",13,"Fitzroy Simpson","","JAM",28,"CM","DM",69,69,1960],
 ["C39",14,"Jeff Péron","","FRA",32,"AM","CM",63,63,1000],
 ["C39",15,"Martin Phillips","","ENG",22,"LW","RW",68,71,1960],
 ["C39",16,"Sammy Igoe","","ENG",22,"RW","LW",67,70,2150],
 ["C39",17,"Dave Waterman","","NIR",24,"CM","DM",64,65,2650],
 ["C39",18,"John Durnin","","ENG",32,"ST","AM",68,68,1960],
 ["C39",19,"Luke Nightingale","","ENG",19,"ST","AM",65,71,1550],
 ["C39",22,"Andy Thomson","","ENG",23,"CB","DM",64,66,1120],
 ["C39",23,"Steve Soley","","ENG",19,"CM","AM",59,65,770],
 ["C40",1,"Lee Harper","","ENG",26,"GK",null,67,67,2040],
 ["C40",3,"Ian Baraclough","","ENG",27,"LB","RB",68,68,2650],
 ["C40",4,"Keith Rowland","","ENG",24,"LB","RB",63,64,1950],
 ["C40",5,"Danny Maddix","","ENG",30,"CB","DM",68,68,2040],
 ["C40",6,"Karl Ready","","WAL",25,"CB","DM",66,66,1000],
 ["C40",7,"Steve Morrow","","NIR",28,"CB","DM",62,62,1700],
 ["C40",8,"Matthew Rose","","ENG",23,"CB","DM",64,66,3800],
 ["C40",10,"Antti Heinola","","FIN",25,"RB","LB",63,63,1550],
 ["C40",11,"Vinnie Jones","","WAL",33,"DM","CM",66,66,750],
 ["C40",12,"Paul Murray","","ENG",21,"CM","AM",62,66,3800],
 ["C40",13,"Gavin Peacock","","ENG",30,"CM","DM",66,66,2700],
 ["C40",14,"Richard Langley","","ENG",18,"AM","CM",60,77,810],
 ["C40",16,"Tony Scully","","IRL",22,"RW","LW",67,70,2040],
 ["C40",17,"Richard Graham","","NIR",23,"CM","AM",64,66,900],
 ["C40",18,"Kevin Gallen","","ENG",22,"ST","AM",68,71,2040],
 ["C40",19,"Mike Sheron","","ENG",26,"ST","AM",67,67,2040],
 ["C40",20,"Ian Dowie","","NIR",33,"ST","AM",64,64,1550],
 ["C40",22,"Steve Yates","","ENG",28,"CB","DM",63,63,1170],
 ["C41",1,"Paul Musselwhite","","ENG",29,"GK",null,63,63,1300],
 ["C41",2,"Matthew Boswell","","ENG",19,"GK",null,54,60,450],
 ["C41",3,"Allen Tankard","","ENG",28,"LB","RB",63,63,1400],
 ["C41",4,"Alex Smith","","ENG",21,"LB","RB",60,64,1100],
 ["C41",5,"Neil Aspin","","ENG",33,"CB","DM",62,62,1100],
 ["C41",6,"Paul Beesley","","ENG",33,"CB","DM",64,64,1300],
 ["C41",7,"Anthony Gardner","","ENG",17,"CB","DM",57,77,510],
 ["C41",8,"Matt Carragher","","ENG",22,"CB","DM",60,63,1750],
 ["C41",9,"Michael Walsh","","ENG",21,"RB","LB",64,68,1300],
 ["C41",10,"Liam Burns","","NIR",19,"RB","LB",55,61,510],
 ["C41",11,"Dave Brammer","","ENG",23,"DM","CM",63,65,1300],
 ["C41",12,"Ian Bogie","","ENG",30,"CM","DM",58,58,2700],
 ["C41",13,"Simon Barker","","ENG",33,"CM","DM",64,64,2150],
 ["C41",15,"Wayne Corden","","ENG",22,"LW","RW",62,65,1950],
 ["C41",16,"Gareth Ainsworth","","ENG",25,"RW","LW",62,62,2400],
 ["C41",17,"Stewart Talbot","","ENG",25,"CM","AM",58,58,750],
 ["C41",18,"Martin Foyle","","ENG",35,"ST","AM",60,60,700],
 ["C41",19,"Marcus Bent","","ENG",20,"ST","AM",62,67,600],
 ["C41",21,"Peter Beadle","","ENG",26,"ST","AM",60,60,600],
 ["C41",22,"Dave Barnett","","ENG",27,"CB","DM",59,59,740],
 ["C41",23,"Tony McShane","","NIR",21,"CM","AM",58,62,740],
 ["C42",1,"Dean Kiely","","IRL",27,"GK",null,73,77,1190],
 ["C42",2,"Paddy Kenny","","ENG",20,"GK",null,55,60,400],
 ["C42",3,"Gordon Armstrong","","ENG",27,"LB","RB",61,61,2150],
 ["C42",5,"Chris Lucketti","","ENG",26,"CB","DM",62,62,1190],
 ["C42",6,"Steve Redmond","","ENG",30,"CB","DM",63,63,1400],
 ["C42",7,"Chris Swailes","","ENG",27,"CB","DM",58,58,500],
 ["C42",8,"John Foster","","ENG",24,"CB","DM",59,60,600],
 ["C42",9,"Dean West","","ENG",25,"RB","LB",63,63,1190],
 ["C42",10,"Dean Barrick","","ENG",23,"RB","LB",58,60,1550],
 ["C42",11,"Nick Daws","","ENG",28,"DM","CM",62,62,1190],
 ["C42",12,"Lenny Johnrose","","ENG",28,"CM","AM",57,57,1200],
 ["C42",13,"Mark Patterson","","ENG",32,"CM","DM",62,62,1750],
 ["C42",14,"Andy Preece","","ENG",28,"AM","CM",59,59,1750],
 ["C42",15,"Chris Billy","","ENG",24,"LW","RW",63,64,1550],
 ["C42",16,"Tony Rigby","","ENG",27,"RW","LW",62,62,1200],
 ["C42",17,"Martyn Forrest","","ENG",27,"CM","DM",59,59,700],
 ["C42",18,"Tony Ellis","","ENG",33,"ST","AM",63,63,1400],
 ["C42",19,"Adrian Littlejohn","","ENG",27,"ST","AM",62,62,1700],
 ["C42",21,"Laurent D'Jaffo","","BEN",28,"ST","AM",57,57,650],
 ["C42",22,"Andy Woodward","","ENG",29,"CB","DM",58,58,680],
 ["C42",23,"John Reed","","ENG",26,"CM","AM",57,57,680],
 ["C43",1,"Phil Whitehead","","ENG",28,"GK",null,63,63,1280],
 ["C43",5,"Phil Gilchrist","","ENG",25,"CB","DM",63,63,2400],
 ["C43",6,"Mark Watson","","CAN",27,"CB","DM",64,64,1280],
 ["C43",7,"Steve Davis","","ENG",25,"CB","DM",60,60,1250],
 ["C43",9,"Les Robinson","","ENG",31,"RB","LB",62,62,1550],
 ["C43",11,"Martin Gray","","ENG",27,"DM","CM",63,63,1280],
 ["C43",14,"Paul Powell","","ENG",22,"AM","CM",58,61,550],
 ["C43",15,"Joey Beauchamp","","ENG",27,"LW","RW",64,64,1280],
 ["C43",16,"Matt Murphy","","ENG",26,"RW","LW",62,62,2700],
 ["C43",17,"Paul Tait","","ENG",26,"CM","DM",58,58,1400],
 ["C43",18,"Dean Windass","","ENG",29,"ST","AM",63,63,1280],
 ["C43",19,"Kevin Francis","","SKN",31,"ST","AM",62,62,1400],
 ["C43",20,"Nicky Banger","","ENG",27,"ST","AM",60,60,1550],
 ["C43",21,"Jamie Cook","","ENG",18,"ST","AM",53,60,510],
 ["C43",22,"Phil Whelan","","ENG",24,"CB","DM",60,61,730],
 ["C43",23,"Simon Weatherstone","","ENG",18,"CM","AM",54,61,510],
 ["C44",1,"Keith Welch","","ENG",29,"GK",null,65,65,2150],
 ["C44",2,"Steve Phillips","","ENG",20,"GK",null,59,64,710],
 ["C44",3,"Michael Bell","","ENG",26,"LB","RB",65,65,1000],
 ["C44",4,"Jim Brennan","","CAN",21,"LB","RB",62,66,2150],
 ["C44",5,"Mark Shail","","SWE",28,"CB","DM",67,67,1950],
 ["C44",6,"Sean Dyche","","ENG",27,"CB","DM",65,65,1950],
 ["C44",7,"Shaun Taylor","","ENG",29,"CB","DM",62,62,2700],
 ["C44",8,"Matt Hill","","ENG",17,"CB","DM",53,61,710],
 ["C44",9,"Louis Carey","","ENG",21,"RB","LB",67,71,1950],
 ["C44",10,"Adam Locke","","ENG",27,"RB","LB",62,62,900],
 ["C44",11,"Tommy Doherty","","NIR",19,"DM","CM",61,67,710],
 ["C44",12,"Matthew Hewlett","","ENG",21,"CM","DM",63,67,1400],
 ["C44",13,"Brian Tinnion","","ENG",30,"CM","DM",67,67,1800],
 ["C44",15,"Aaron Brown","","ENG",18,"LW","RW",61,68,710],
 ["C44",16,"Scott Murray","","SCO",24,"RW","LW",65,66,1000],
 ["C44",18,"Ade Akinbiyi","","NGA",23,"ST","AM",66,68,1800],
 ["C44",19,"Tony Thorpe","","ENG",24,"ST","AM",66,67,2150],
 ["C44",20,"Steve Torpey","","ENG",27,"ST","AM",63,63,500],
 ["C44",21,"Colin Cramb","","SCO",24,"ST","AM",63,64,2650],
 ["C44",22,"Julian Watts","","ENG",27,"CB","DM",62,62,1030],
 ["C44",23,"Carl Hutchings","","ENG",23,"CM","AM",61,63,1030]
 );
 // Second Division season appearances. Integer ages and financial terms are estimates.
 if(edition===7)rows.push(
 ["C45",1,"Maik Taylor","","NIR","1971-09-04","GK",null,71,76,2170],
 ["C45",3,"Rufus Brevett","","ENG","1969-09-24","LB","RB",68,68,1680],
 ["C45",4,"Steve McAnespie","","SCO","1972-02-01","RB","LB",63,63,1090],
 ["C45",5,"Chris Coleman","","WAL","1970-06-10","CB","DM",75,76,3070],
 ["C45",6,"Kit Symons","","WAL","1971-03-08","CB","DM",67,67,1540],
 ["C45",7,"Simon Morgan","","ENG","1966-09-05","CB","DM",64,64,1190],
 ["C45",8,"Matt Lawrence","","ENG","1974-06-19","CB","DM",64,65,1190],
 ["C45",9,"Gus Uhlenbeek","","NED","1970-08-20","RB","LB",67,67,1540],
 ["C45",10,"Alan Neilson","","WAL",25,"RB","LB",62,62,1000],
 ["C45",11,"Paul Bracewell","","ENG",31,"DM","CM",66,66,1410],
 ["C45",12,"Wayne Collins","","ENG","1969-03-04","CM","DM",67,67,1540],
 ["C45",13,"Paul Trollope","","WAL","1972-06-03","CM","DM",66,66,1410],
 ["C45",14,"Sean Davis","","ENG","1979-09-20","CM","DM",59,80,510],
 ["C45",15,"John Salako","","ENG","1969-02-11","LW","RW",68,68,1680],
 ["C45",16,"Neil Smith","","ENG","1971-09-30","RW","LW",66,66,1410],
 ["C45",17,"Steve Hayward","","ENG","1971-09-08","CM","DM",62,62,1000],
 ["C45",18,"Geoff Horsfield","","ENG","1973-11-01","ST","AM",69,75,1830],
 ["C45",19,"Paul Peschisolido","","CAN",27,"ST","AM",67,67,1540],
 ["C45",20,"Paul Moody","","ENG","1967-06-13","ST","AM",63,63,1090],
 ["C45",21,"Luke Cornwall","","ENG","1980-07-23","ST","AM",58,65,470],
 ["C45",22,"Zat Knight","","ENG",18,"CB","DM",58,65,470],
 ["C45",23,"Andy Arnott","","ENG","1973-10-18","CM","AM",63,64,1090],
 ["C45",24,"Kevin Betsy","","SEY","1978-03-20","RW","ST",62,67,660],
 ["C46",1,"Jimmy Walker","","ENG",25,"GK",null,61,61,820],
 ["C46",2,"Stuart Naylor","","ENG",20,"GK",null,56,61,350],
 ["C46",3,"Neil Pointon","","ENG","1964-11-28","LB","RB",61,61,820],
 ["C46",4,"Wayne Evans","","WAL",22,"LB","RB",58,61,630],
 ["C46",5,"Adrian Viveash","","ENG","1969-09-30","CB","DM",63,63,970],
 ["C46",6,"Ian Roper","","ENG","1977-06-20","CB","DM",62,66,890],
 ["C46",7,"Richard Green","","ENG","1967-11-22","CB","DM",59,59,690],
 ["C46",8,"Matt Gadsby","","ENG",17,"CB","DM",51,59,230],
 ["C46",9,"Chris Marsh","","ENG","1970-01-14","RB","LB",63,63,970],
 ["C46",11,"John Keister","","SLE","1970-11-11","DM","CM",62,62,890],
 ["C46",12,"Dean Keates","","ENG","1978-06-30","CM","DM",59,64,460],
 ["C46",13,"Andy Watson","","ENG",25,"CM","AM",62,62,890],
 ["C46",15,"Wayne Thomas","","ENG","1978-08-28","LW","RW",58,64,420],
 ["C46",16,"Darren Wrack","","ENG","1976-05-05","RW","LW",63,66,970],
 ["C46",17,"Wayne Dyer","","MON",20,"CM","DM",56,61,350],
 ["C46",18,"Andy Rammell","","ENG","1967-02-10","ST","AM",63,63,970],
 ["C46",19,"Michael Ricketts","","ENG","1978-12-04","ST","AM",57,63,380],
 ["C46",20,"Jason Brissett","","ENG","1974-09-07","ST","AM",57,59,580],
 ["C46",21,"Clive Platt","","ENG","1977-10-27","ST","AM",56,61,350],
 ["C46",23,"Darko Mavrak","","BIH","1969-01-19","CM","AM",59,59,690],
 ["C46",24,"Walter Otta","","ARG",24,"ST","RW",59,60,690],
 ["C47",1,"Nicky Weaver","","ENG",19,"GK",null,68,80,1170],
 ["C47",2,"Tommy Wright","","NIR","1963-08-29","GK",null,63,63,1150],
 ["C47",3,"Danny Tiatto","","AUS","1973-05-22","LB","RB",69,69,1930],
 ["C47",4,"Stephen Jordan","","ENG",16,"LB","RB",55,64,380],
 ["C47",5,"Gerard Wiekens","","NED","1973-02-25","CB","DM",69,69,1930],
 ["C47",6,"Murtaz Shelia","","GEO","1968-09-07","CB","DM",69,69,1930],
 ["C47",7,"Richard Jobson","","ENG","1963-05-09","CB","DM",63,63,1150],
 ["C47",8,"Nick Fenton","","ENG","1979-11-23","CB","DM",57,64,450],
 ["C47",9,"Richard Edghill","","ENG","1974-09-23","RB","LB",69,71,1930],
 ["C47",10,"Lee Crooks","","ENG","1978-01-14","RB","LB",63,68,760],
 ["C47",11,"Jamie Pollock","","ENG","1974-02-16","DM","CM",69,70,1930],
 ["C47",12,"Michael Brown","","ENG","1977-01-25","CM","AM",68,77,1770],
 ["C47",13,"Ian Bishop","","ENG","1965-05-29","CM","DM",68,68,1770],
 ["C47",14,"Jim Whitley","","NIR","1975-04-14","AM","CM",64,66,1260],
 ["C47",15,"Kevin Horlock","","NIR","1972-11-01","LW","RW",69,69,1930],
 ["C47",16,"Shaun Wright-Phillips","","ENG","1981-10-25","RW","LW",52,85,310],
 ["C47",17,"Jeff Whitley","","NIR","1979-01-28","CM","AM",59,65,540],
 ["C47",18,"Shaun Goater","","BMD","1970-02-25","ST","AM",72,74,2500],
 ["C47",19,"Paul Dickov","","SCO","1972-11-01","ST","AM",70,74,2110],
 ["C47",20,"Lee Bradbury","","ENG",22,"ST","AM",64,67,1260],
 ["C47",21,"Danny Allsopp","","AUS","1978-08-10","ST","AM",59,65,540],
 ["C47",22,"Tony Vaughan","","ENG","1975-10-11","CB","DM",64,67,1260],
 ["C47",23,"Gary Mason","","SCO","1979-10-15","CM","AM",57,64,450],
 ["C47",24,"Barry Conlon","","IRL",20,"ST","RW",61,66,640],
 ["C48",1,"Vince Bartram","","ENG",30,"GK",null,64,64,1090],
 ["C48",2,"Jim Stannard","","ENG",35,"GK",null,58,58,650],
 ["C48",3,"Roland Edge","","ENG",19,"LB","RB",59,65,470],
 ["C48",4,"Brian Statham","","ENG",28,"LB","RB",60,60,770],
 ["C48",5,"Barry Ashby","","ENG",27,"CB","DM",63,63,1000],
 ["C48",6,"Adrian Pennock","","ENG",27,"CB","DM",63,63,1000],
 ["C48",7,"Guy Butters","","ENG",28,"CB","DM",59,59,710],
 ["C48",8,"Kenny Brown","","ENG",27,"CB","DM",58,58,650],
 ["C48",9,"Tony Dobson","","ENG",27,"RB","LB",62,62,910],
 ["C48",10,"Nyron Nosworthy","","ENG",17,"RB","LB",51,59,230],
 ["C48",11,"Andy Hessenthaler","","ENG",32,"DM","CM",66,66,1290],
 ["C48",12,"Mark Saunders","","ENG",24,"CM","DM",63,64,1000],
 ["C48",15,"Mick Galloway","","ENG","1974-10-13","LW","RW",62,64,910],
 ["C48",16,"Nicky Southall","","ENG",26,"RW","LW",62,62,910],
 ["C48",17,"Paul Smith","","ENG","1976-01-25","CM","AM",60,63,770],
 ["C48",18,"Carl Asaba","","ENG",25,"ST","AM",66,69,1290],
 ["C48",19,"Rob Taylor","","ENG",25,"ST","AM",62,62,910],
 ["C48",20,"John Hodge","","ENG",21,"ST","AM",60,64,770],
 ["C48",21,"James Pinnock","","ENG",17,"ST","AM",52,60,250],
 ["C49",1,"Tepi Moilanen","","FIN","1973-12-12","GK",null,65,66,1260],
 ["C49",2,"David Lucas","","ENG","1977-11-23","GK",null,59,64,490],
 ["C49",3,"Dominic Ludden","","ENG","1974-03-30","LB","RB",66,67,1370],
 ["C49",5,"Sean Gregan","","ENG","1974-03-29","CB","DM",64,65,1150],
 ["C49",6,"Michael Jackson","","ENG","1973-12-04","CB","DM",66,67,1370],
 ["C49",7,"Colin Murdock","","NIR","1975-07-02","CB","DM",61,63,890],
 ["C49",8,"Ryan Kidd","","ENG","1971-10-16","CB","DM",60,60,820],
 ["C49",9,"Gary Parkinson","","ENG","1968-01-10","RB","LB",64,64,1150],
 ["C49",10,"Paul Morgan","","NIR","1978-10-23","RB","LB",58,64,450],
 ["C49",11,"Michael Appleton","","ENG","1975-12-04","DM","CM",64,67,1150],
 ["C49",12,"Mark Rankine","","ENG","1969-09-30","CM","DM",65,65,1260],
 ["C49",13,"Paul McKenna","","ENG","1977-10-20","CM","DM",62,67,640],
 ["C49",15,"David Eyres","","ENG","1964-02-26","LW","RW",66,66,1370],
 ["C49",16,"Lee Cartwright","","ENG","1972-09-19","RW","LW",65,65,1260],
 ["C49",17,"Julian Darby","","ENG","1967-10-03","CM","DM",60,60,820],
 ["C49",18,"Jon Macken","","IRL",20,"ST","AM",65,74,830],
 ["C49",19,"Kurt Nogan","","WAL","1970-09-09","ST","AM",66,66,1370],
 ["C49",20,"Jason Harris","","ENG",25,"ST","AM",61,61,890],
 ["C49",21,"Mark Wright","","ENG","1981-09-04","ST","AM",51,60,250],
 ["C49",23,"Stuart King","","NIR","1981-03-20","CM","AM",53,61,290],
 ["C50",1,"Roy Carroll","","NIR",20,"GK",null,65,79,740],
 ["C50",2,"Eric Nixon","","ENG",35,"GK",null,61,61,790],
 ["C50",3,"Gareth Griffiths","","WAL",24,"LB","RB",64,65,1030],
 ["C50",4,"Scott Green","","ENG",24,"LB","RB",61,62,790],
 ["C50",5,"Colin Greenall","","ENG",33,"CB","DM",66,66,1220],
 ["C50",6,"Pat McGibbon","","NIR",24,"CB","DM",65,66,1120],
 ["C50",7,"Stuart Balmer","","SCO",26,"CB","DM",60,60,730],
 ["C50",9,"Carl Bradshaw","","ENG",29,"RB","LB",66,66,1220],
 ["C50",10,"Kevin Sharp","","ENG",22,"RB","LB",62,65,870],
 ["C50",11,"Ian Kilford","","ENG",25,"DM","CM",64,64,1030],
 ["C50",12,"Roberto Martinez","","ESP",25,"CM","DM",64,64,1030],
 ["C50",13,"Michael O'Neill","","NIR",28,"CM","DM",66,66,1220],
 ["C50",14,"Andy Porter","","ENG",23,"AM","CM",60,62,730],
 ["C50",15,"Paul Rogers","","ENG",23,"LW","RW",65,67,1120],
 ["C50",17,"Jorg Smeets","","NED",25,"CM","AM",60,60,730],
 ["C50",18,"Stuart Barlow","","ENG",30,"ST","AM",65,65,1120],
 ["C50",19,"David Lowe","","ENG","1965-08-30","ST","AM",66,66,1220],
 ["C50",20,"David Lee","","ENG","1967-11-05","ST","AM",61,61,790],
 ["C50",21,"Graeme Jones","","ENG",24,"ST","AM",62,63,870],
 ["C50",22,"Neil Fitzhenry","","ENG",20,"CB","DM",60,65,480],
 ["C50",24,"Paul Warne","","ENG",25,"ST","RW",61,61,790],
 ["C51",1,"Mark Ovendale","","ENG","1973-11-22","GK",null,64,65,1080],
 ["C51",3,"Jamie Vincent","","ENG",25,"LB","RB",63,63,990],
 ["C51",4,"Jamie Day","","ENG","1979-09-13","LB","RB",53,60,280],
 ["C51",5,"Eddie Howe","","ENG","1977-11-29","CB","DM",64,73,710],
 ["C51",6,"Neil Young","","ENG","1973-08-31","CB","DM",62,63,910],
 ["C51",7,"Ian Cox","","TRI","1971-03-25","CB","DM",58,58,640],
 ["C51",8,"Karl Broadhurst","","ENG","1980-03-18","CB","DM",54,61,300],
 ["C51",12,"Richard Hughes","","SCO","1979-06-25","CM","DM",58,64,420],
 ["C51",13,"Jason Tindall","","ENG","1977-11-15","CM","DM",62,67,600],
 ["C51",14,"James Hayter","","ENG","1979-04-09","AM","CM",55,61,330],
 ["C51",15,"John Bailey","","ENG","1969-05-06","LW","RW",63,63,990],
 ["C51",16,"Carl Fletcher","","WAL","1980-04-07","RW","LW",58,65,420],
 ["C51",17,"Mark Rawlinson","","ENG","1975-06-09","CM","AM",58,60,640],
 ["C51",18,"Steve Fletcher","","ENG","1972-02-26","ST","AM",63,63,990],
 ["C51",19,"Mark Stein","","ENG","1966-01-29","ST","AM",63,63,990],
 ["C51",20,"John O'Neill","","SCO","1974-01-02","ST","AM",59,60,700],
 ["C51",21,"Christer Warren","","ENG","1974-10-10","ST","AM",60,62,760],
 ["C52",1,"Carl Muggleton","","ENG","1968-09-13","GK",null,62,62,910],
 ["C52",2,"Stuart Fraser","","ENG",23,"GK",null,59,61,710],
 ["C52",3,"Ally Pickering","","ENG",31,"LB","RB",61,61,840],
 ["C52",4,"Bryan Small","","ENG",26,"LB","RB",58,58,650],
 ["C52",5,"Chris Short","","ENG",30,"CB","DM",63,63,1000],
 ["C52",7,"Ray Wallace","","ENG",28,"CB","DM",59,59,710],
 ["C52",8,"Lárus Sigurdsson","","ISL",24,"CB","DM",57,58,590],
 ["C52",9,"Steve Woods","","ENG","1976-12-15","RB","LB",62,66,910],
 ["C52",11,"Graham Kavanagh","","IRL",24,"DM","CM",68,73,1530],
 ["C52",12,"David Oldfield","","ENG",29,"CM","AM",63,63,1000],
 ["C52",13,"Phil Robinson","","ENG","1980-09-28","CM","AM",54,62,300],
 ["C52",14,"Kevin Keen","","ENG",31,"AM","CM",59,59,710],
 ["C52",15,"Richard Forsyth","","ENG","1970-10-03","LW","RW",62,62,910],
 ["C52",16,"Matthew Bullock","","ENG",24,"RW","LW",63,64,1000],
 ["C52",17,"Neil MacKenzie","","ENG",25,"CM","AM",57,57,590],
 ["C52",18,"Peter Thorne","","ENG",25,"ST","AM",61,61,840],
 ["C52",19,"Kyle Lightbourne","","BMD",29,"ST","AM",61,61,840],
 ["C52",20,"Simon Sturridge","","ENG",24,"ST","AM",59,60,710],
 ["C52",21,"Richard Burgess","","ENG",17,"ST","AM",49,57,200],
 ["C52",22,"Ashley Woolliscroft","","ENG",18,"CB","DM",53,60,280],
 ["C52",23,"James O'Connor","","IRL",19,"CM","AM",53,59,280],
 ["C53",1,"Andy Leaning","","ENG","1963-05-18","GK",null,60,60,770],
 ["C53",2,"Joel Armstrong","","ENG","1981-09-25","GK",null,47,56,170],
 ["C53",3,"Chris Perkins","","ENG","1974-01-09","LB","RB",60,61,770],
 ["C53",4,"Michael Simpkins","","ENG","1978-11-28","LB","RB",53,59,280],
 ["C53",5,"Ian Breckin","","ENG","1975-02-24","CB","DM",60,62,770],
 ["C53",6,"Mark Jules","","ENG",34,"CB","DM",60,60,770],
 ["C53",7,"Greg Pearce","","ENG","1980-05-26","CB","DM",50,57,210],
 ["C53",8,"Steve Blatherwick","","ENG","1973-09-20","CB","DM",55,56,500],
 ["C53",9,"Scott Eustace","","ENG",28,"RB","LB",59,59,710],
 ["C53",10,"Mark Williams","","NIR",26,"RB","LB",55,55,500],
 ["C53",11,"Marcus Ebdon","","WAL","1970-10-17","DM","CM",61,61,840],
 ["C53",12,"Jamie Hewitt","","ENG","1968-05-17","CM","AM",60,60,770],
 ["C53",13,"Chris Beaumont","","ENG","1965-12-05","CM","AM",59,59,710],
 ["C53",15,"Paul Holland","","ENG","1973-07-08","LW","RW",61,61,840],
 ["C53",16,"Tom Curtis","","ENG","1973-03-01","RW","LW",61,61,840],
 ["C53",17,"Jamie Lomas","","ENG",25,"CM","DM",55,55,500],
 ["C53",18,"David Reeves","","ENG","1967-11-19","ST","AM",61,61,840],
 ["C53",19,"Jon Howard","","ENG","1971-10-07","ST","AM",59,59,710],
 ["C53",20,"Roger Willis","","ENG","1967-06-17","ST","AM",56,56,540],
 ["C53",24,"Steve Wilkinson","","ENG","1968-09-01","ST","RW",55,55,500],
 ["C54",1,"Nigel Spink","","ENG","1958-08-08","GK",null,60,60,740],
 ["C54",2,"Phil Smith","","ENG","1979-12-14","GK",null,54,61,290],
 ["C54",3,"Robbie Ryan","","IRL","1977-05-16","LB","RB",63,67,960],
 ["C54",4,"Steven Reid","","IRL","1981-03-10","LB","RB",53,61,270],
 ["C54",5,"Stuart Nethercott","","ENG","1973-03-21","CB","DM",65,65,1140],
 ["C54",6,"Alan McLeary","","ENG",35,"CB","DM",64,64,1050],
 ["C54",7,"Leon Cort","","GUY","1979-07-11","CB","DM",55,61,320],
 ["C54",8,"Scott B Fitzgerald","","IRL",26,"CB","DM",61,61,810],
 ["C54",9,"Lucas Neill","","AUS","1978-03-09","RB","LB",63,80,640],
 ["C54",10,"Gerard Lavin","","SCO",24,"RB","LB",61,62,810],
 ["C54",11,"Marc Bircham","","CAN","1978-05-11","DM","CM",61,66,540],
 ["C54",12,"Bobby Bowry","","ENG","1971-05-19","CM","DM",64,64,1050],
 ["C54",13,"Tim Cahill","","AUS","1979-12-06","CM","AM",58,84,410],
 ["C54",15,"Jimmy Carter","","ENG","1965-11-09","LW","RW",64,64,1050],
 ["C54",16,"Paul Ifill","","BRB","1979-10-20","RW","LW",58,65,410],
 ["C54",17,"Mark Hicks","","NIR","1981-07-24","CM","DM",53,61,270],
 ["C54",18,"Neil Harris","","ENG","1977-07-12","ST","AM",63,74,960],
 ["C54",19,"Paul Shaw","","ENG","1973-09-04","ST","AM",63,64,960],
 ["C54",20,"Kim Grant","","GHA","1972-09-25","ST","AM",59,59,680],
 ["C54",21,"Danny Hockton","","ENG","1979-02-07","ST","AM",55,61,320],
 ["C54",22,"Andy Cook","","ENG","1969-08-10","CB","DM",61,61,810],
 ["C54",23,"Leke Odunsi","","ENG","1980-12-05","CM","AM",52,60,250],
 ["C54",24,"Billy Mead","","ENG","1981-01-07","ST","RW",51,59,230],
 ["C55",1,"Scott Howie","","SCO",26,"GK",null,60,60,760],
 ["C55",3,"Martyn Booty","","ENG",27,"LB","RB",62,62,910],
 ["C55",4,"Andy Legg","","WAL",32,"LB","RB",57,57,590],
 ["C55",5,"Linvoy Primus","","ENG",24,"CB","DM",60,61,760],
 ["C55",6,"Barry Hunter","","NIR",30,"CB","DM",61,61,830],
 ["C55",7,"John Polston","","ENG",27,"CB","DM",58,58,640],
 ["C55",8,"Elroy Kromheer","","NED",27,"CB","DM",58,58,640],
 ["C55",9,"Andy Bernal","","AUS",32,"RB","LB",61,61,830],
 ["C55",10,"Graeme Murty","","SCO",23,"RB","LB",56,58,540],
 ["C55",11,"Phil Parkinson","","ENG",30,"DM","CM",61,61,830],
 ["C55",12,"Grant Brebner","","SCO",20,"CM","DM",60,65,500],
 ["C55",13,"Darren Caskey","","ENG",24,"CM","AM",60,61,760],
 ["C55",14,"Jamie Lambert","","ENG",23,"AM","CM",56,58,540],
 ["C55",15,"Lee Hodges","","ENG",24,"LW","RW",61,62,830],
 ["C55",16,"Ray Houghton","","IRL",36,"RW","LW",60,60,760],
 ["C55",17,"Jim McIntyre","","SCO",25,"CM","DM",56,56,540],
 ["C55",18,"Maas Sarr","","LBR",26,"ST","AM",60,60,760],
 ["C55",19,"Paul Brayson","","ENG",20,"ST","AM",59,64,460],
 ["C55",20,"Robert Fleck","","SCO",32,"ST","AM",56,56,540],
 ["C55",21,"Neville Roach","","ENG",24,"ST","AM",58,59,640],
 ["C55",22,"Keith McPherson","","ENG",28,"CB","DM",58,58,640],
 ["C55",23,"Mark McKeever","","IRL",20,"CM","AM",55,60,330],
 ["C56",1,"Kelvin Davis","","ENG",21,"GK",null,64,76,1030],
 ["C56",2,"Nathan Abbey","","ENG",20,"GK",null,56,61,340],
 ["C56",3,"Matt Taylor","","ENG",16,"LB","LW",50,78,200],
 ["C56",6,"Marvin Johnson","","ENG",23,"CB","DM",62,64,860],
 ["C56",7,"Gary Doherty","","IRL",18,"CB","ST",58,76,400],
 ["C56",8,"Alan White","","ENG","1976-03-22","CB","DM",57,60,560],
 ["C56",9,"Graham Alexander","","SCO","1971-10-10","RB","LB",60,60,730],
 ["C56",10,"Emmerson Boyce","","BRB",18,"RB","LB",52,59,240],
 ["C56",11,"Paul McLaren","","ENG",22,"DM","CM",60,63,730],
 ["C56",12,"Matthew Spring","","ENG",18,"CM","DM",56,63,340],
 ["C56",13,"Ray McKinnon","","SCO",25,"CM","DM",62,62,860],
 ["C56",14,"Michael McIndoe","","SCO",18,"AM","CM",51,58,220],
 ["C56",15,"Paul Showler","","ENG",31,"LW","RW",62,62,860],
 ["C56",16,"Andre Scarlett","","ENG",25,"RW","LW",61,61,790],
 ["C56",17,"Simon Davies","","WAL","1974-04-23","CM","AM",56,57,510],
 ["C56",18,"Stuart Douglas","","ENG",24,"ST","AM",61,62,790],
 ["C56",19,"Phil Gray","","NIR",24,"ST","AM",61,62,790],
 ["C56",20,"Andrew Fotiadis","","ENG",24,"ST","AM",56,57,510],
 ["C56",21,"Dwight Marshall","","JAM",21,"ST","AM",56,60,510],
 ["C56",22,"Gavin McGowan","","ENG",27,"CB","DM",56,56,510],
 ["C56",23,"Gerry Harrison","","ENG","1972-04-15","CM","AM",57,57,560],
 ["C57",2,"Michel Kuipers","","NED","1974-06-26","GK",null,59,60,670],
 ["C57",3,"Trevor Challis","","ENG","1975-10-23","LB","RB",65,68,1130],
 ["C57",5,"Andy Tillson","","ENG","1966-06-30","CB","DM",63,63,950],
 ["C57",6,"Marcus Andreasson","","LBR","1978-07-13","CB","DM",61,66,530],
 ["C57",8,"Steve Foster","","ENG","1974-12-03","CB","DM",59,61,670],
 ["C57",10,"Mark Smith","","ENG","1979-09-13","RB","LB",54,61,290],
 ["C57",11,"Ian Holloway","","ENG","1963-03-12","DM","CM",62,62,870],
 ["C57",13,"Jamie Shore","","ENG","1977-09-01","CM","DM",61,66,530],
 ["C57",15,"Josh Low","","WAL",19,"LW","RW",60,66,480],
 ["C57",16,"Michael Meaker","","WAL",26,"RW","LW",63,63,950],
 ["C57",17,"Robert Trees","","ENG","1977-12-18","CM","AM",58,63,410],
 ["C57",18,"Barry Hayles","","JAM","1972-04-17","ST","AM",64,64,1030],
 ["C57",19,"Jamie Cureton","","ENG","1975-08-28","ST","AM",67,72,1340],
 ["C57",20,"Jason Roberts","","GRN","1978-01-25","ST","AM",63,78,630],
 ["C57",21,"Nathan Ellington","","ENG","1981-07-02","ST","AM",53,76,260],
 ["C57",22,"Tom White","","ENG","1976-01-26","CB","DM",59,62,670],
 ["C57",24,"Gary Penrice","","ENG","1964-03-23","ST","RW",60,60,730],
 ["C58",1,"Steve Banks","","ENG",26,"GK",null,61,61,740],
 ["C58",2,"Tony Caig","","ENG","1974-04-11","GK",null,57,58,530],
 ["C58",3,"John Hills","","ENG","1978-04-21","LB","RB",60,65,450],
 ["C58",4,"Anton Rogan","","NIR",32,"LB","RB",58,58,570],
 ["C58",5,"Clarke Carlisle","","ENG",18,"CB","DM",57,76,350],
 ["C58",7,"Phil Thompson","","ENG","1981-04-01","CB","DM",50,58,190],
 ["C58",8,"Marvin Bryan","","ENG","1975-08-12","CB","DM",57,60,530],
 ["C58",9,"David Bardsley","","ENG","1964-09-11","RB","LB",62,62,810],
 ["C58",10,"Barry Shuttleworth","","ENG","1977-07-09","RB","LB",56,60,480],
 ["C58",11,"Gary Brabin","","ENG",27,"DM","CM",60,60,680],
 ["C58",12,"Andy Couzens","","ENG","1975-06-04","CM","AM",60,62,680],
 ["C58",13,"Steve Bushell","","ENG","1972-12-28","CM","DM",62,62,810],
 ["C58",14,"Adam Nowland","","ENG","1981-07-06","AM","CM",49,57,170],
 ["C58",15,"Steve Garvey","","ENG","1973-11-22","LW","RW",61,62,740],
 ["C58",16,"Phil Clarkson","","ENG","1968-11-13","RW","LW",60,60,680],
 ["C58",17,"Jason Jarrett","","ENG","1979-09-14","CM","DM",51,58,210],
 ["C58",18,"Brett Ormerod","","ENG","1976-10-18","ST","AM",60,73,680],
 ["C58",19,"Junior Bent","","ENG","1970-03-01","ST","AM",61,61,740],
 ["C58",20,"Darren Connell","","ENG","1982-02-03","ST","AM",47,56,150],
 ["C58",21,"Martin Aldridge","","ENG","1974-12-04","ST","AM",56,58,480],
 ["C58",23,"Ian Hughes","","WAL","1974-08-02","CM","AM",56,57,480],
 ["C59",1,"Tony Parks","","ENG",35,"GK",null,58,58,650],
 ["C59",2,"Gavin Ward","","ENG",24,"GK",null,55,56,500],
 ["C59",3,"Graham Branch","","ENG","1972-02-12","LB","RB",59,59,710],
 ["C59",4,"Michael Devenney","","ENG","1980-02-08","LB","RB",49,56,200],
 ["C59",6,"Chris Brass","","ENG","1975-07-24","CB","DM",60,62,770],
 ["C59",7,"Neil Moore","","ENG","1972-09-21","CB","DM",55,55,500],
 ["C59",8,"Peter Swan","","ENG","1966-09-28","CB","DM",57,57,600],
 ["C59",9,"John Williamson","","ENG","1981-03-03","RB","LB",51,59,230],
 ["C59",10,"Chris Scott","","ENG","1980-02-12","RB","LB",51,58,230],
 ["C59",12,"Paul Weller","","ENG","1975-03-06","CM","AM",60,62,770],
 ["C59",16,"Glen Little","","ENG",22,"RW","LW",63,74,1000],
 ["C59",17,"Mark Robertson","","AUS","1977-04-06","CM","AM",56,60,550],
 ["C59",18,"Andy Payton","","ENG","1967-10-23","ST","AM",60,60,770],
 ["C59",19,"Andy Cooke","","ENG","1974-01-20","ST","AM",59,60,710],
 ["C59",20,"Ronnie Jepson","","ENG",29,"ST","AM",56,56,550],
 ["C59",21,"Phil Eastwood","","ENG",20,"ST","AM",54,59,300],
 ["C59",22,"Matt Heywood","","ENG",18,"CB","DM",51,58,230],
 ["C59",23,"Mark Ford","","ENG",21,"CM","AM",57,61,600],
 ["C60",2,"Paul Gibson","","ENG",25,"GK",null,58,58,580],
 ["C60",3,"Alex Dyer","","ENG",27,"LB","RB",62,62,820],
 ["C60",5,"Chris Fairclough","","ENG",34,"CB","DM",60,60,690],
 ["C60",6,"Gary Strodder","","ENG",33,"CB","DM",60,60,690],
 ["C60",7,"Matt Redmile","","ENG",22,"CB","DM",57,60,530],
 ["C60",8,"Dennis Pearce","","ENG",28,"CB","DM",56,56,490],
 ["C60",9,"Steve Finnan","","IRL","1976-04-20","RB","RW",68,82,1380],
 ["C60",10,"Richard Liburd","","ENG",25,"RB","LB",56,56,490],
 ["C60",11,"Gary Owers","","ENG",29,"DM","CM",62,62,820],
 ["C60",12,"Andy Hughes","","ENG",28,"CM","AM",61,61,750],
 ["C60",13,"Shaun Murray","","ENG",25,"CM","DM",61,61,750],
 ["C60",15,"Mark Robson","","ENG",25,"LW","RW",62,62,820],
 ["C60",16,"Terry Henshaw","","ENG",23,"RW","LW",60,62,690],
 ["C60",17,"Jermaine Pennant","","ENG",15,"RW","CM",48,81,160],
 ["C60",18,"Craig Dudley","","ENG","1979-09-12","ST","AM",55,62,300],
 ["C60",19,"Sean Farrell","","ENG",25,"ST","AM",61,61,750],
 ["C60",22,"Mark Warren","","ENG",22,"CB","DM",56,59,490],
 ["C61",1,"Mark Cartwright","","ENG","1973-01-13","GK",null,60,60,730],
 ["C61",3,"Phil Hardy","","IRL","1973-04-09","LB","RB",59,59,670],
 ["C61",4,"Mike Ryan","","ENG","1979-10-03","LB","RB",51,58,220],
 ["C61",5,"Brian Carey","","IRL","1968-05-31","CB","DM",59,59,670],
 ["C61",6,"Tony Humes","","ENG",32,"CB","DM",60,60,730],
 ["C61",7,"Dave Ridler","","ENG","1976-03-12","CB","DM",57,60,560],
 ["C61",8,"Deryn Brace","","WAL","1975-03-15","CB","DM",56,58,510],
 ["C61",9,"Mark McGregor","","ENG","1977-02-16","RB","LB",61,65,790],
 ["C61",10,"Steve Roberts","","WAL",26,"RB","LB",56,56,510],
 ["C61",12,"Gareth Owen","","WAL","1971-10-21","CM","AM",60,60,730],
 ["C61",13,"Kevin Russell","","ENG","1966-12-06","CM","DM",60,60,730],
 ["C61",14,"Paul Barrett","","ENG","1978-04-13","AM","CM",53,58,260],
 ["C61",15,"Martyn Chalk","","ENG","1969-08-30","LW","RW",61,61,790],
 ["C61",16,"Robin Gibson","","ENG","1979-11-15","RW","LW",54,61,290],
 ["C61",17,"Steve Thomas","","WAL","1979-06-23","CM","DM",52,58,240],
 ["C61",18,"Jake Edwards","","ENG","1976-05-11","ST","AM",61,64,790],
 ["C61",19,"Neil Roberts","","WAL","1978-04-07","ST","AM",57,62,370],
 ["C61",20,"Ian Rush","","WAL",36,"ST","AM",53,53,400],
 ["C61",21,"Andy Morrell","","ENG","1974-09-28","ST","AM",55,57,470],
 ["C61",23,"Danny Williams","","WAL","1979-07-12","CM","AM",52,58,240],
 ["C61",24,"Terry Cooke","","ENG","1976-08-05","ST","RW",56,60,510],
 ["C62",2,"Carl Emberson","","ENG","1973-07-13","GK",null,56,56,500],
 ["C62",3,"Aaron Skelton","","ENG","1974-11-22","LB","RB",60,62,710],
 ["C62",5,"Fabrice Richard","","FRA","1973-08-16","CB","DM",58,59,600],
 ["C62",6,"Keith Dublin","","ENG",29,"CB","DM",60,60,710],
 ["C62",7,"David Greene","","IRL","1973-10-26","CB","DM",54,55,420],
 ["C62",9,"Joe Dunne","","IRL","1973-05-25","RB","LB",59,59,650],
 ["C62",10,"Simon Betts","","ENG",22,"RB","LB",55,58,460],
 ["C62",11,"Paul Buckle","","ENG",27,"DM","CM",58,58,600],
 ["C62",12,"Jason Dozzell","","ENG","1967-12-09","CM","AM",59,59,650],
 ["C62",13,"Karl Duguid","","ENG","1978-03-21","CM","DM",56,61,330],
 ["C62",14,"Warren Aspinall","","ENG","1967-09-13","AM","CM",54,54,420],
 ["C62",15,"Steve Forbes","","ENG","1975-12-24","LW","RW",59,62,650],
 ["C62",16,"Ian Wiles","","ENG","1980-04-28","RW","LW",54,61,280],
 ["C62",17,"David Gregory","","ENG","1970-01-23","CM","DM",55,55,460],
 ["C62",19,"Tony Adcock","","ENG",35,"ST","AM",58,58,600],
 ["C62",20,"Neil Gregory","","ZAM","1972-10-07","ST","AM",56,56,500],
 ["C62",21,"Sam Okafor","","NGA","1982-03-17","ST","AM",46,55,140],
 ["C62",23,"Richard Wilkins","","ENG","1965-05-25","CM","AM",54,54,420],
 ["C62",24,"Paul Abrahams","","ENG",24,"ST","RW",54,55,420],
 ["C63",2,"Mark Westhead","","ENG","1975-07-19","GK",null,54,56,440],
 ["C63",3,"Chris Vinnicombe","","ENG","1970-10-20","LB","RB",60,60,750],
 ["C63",4,"Lee Holsgrove","","ENG","1979-12-13","LB","RB",50,57,210],
 ["C63",5,"Paul McCarthy","","IRL","1971-08-04","CB","DM",58,58,630],
 ["C63",6,"Jason Cousins","","ENG","1970-10-04","CB","DM",58,58,630],
 ["C63",8,"Nicky Mohan","","ENG",27,"CB","DM",56,56,530],
 ["C63",9,"Mark Rogers","","CAN","1978-11-03","RB","LB",56,62,350],
 ["C63",12,"Dannie Bulman","","ENG","1979-01-24","CM","DM",54,60,290],
 ["C63",13,"John Cornforth","","WAL",31,"CM","DM",60,60,750],
 ["C63",14,"Paul Emblen","","ENG","1976-04-03","AM","CM",55,58,490],
 ["C63",15,"Martyn Lee","","ENG","1980-08-10","LW","RW",52,60,250],
 ["C63",16,"Dave Carroll","","SCO","1966-09-20","RW","LW",59,59,680],
 ["C63",17,"Michael Simpson","","ENG","1974-07-28","CM","DM",54,55,440],
 ["C63",18,"Mark Stallard","","ENG",23,"ST","AM",58,60,630],
 ["C63",19,"Steve McGavin","","ENG","1969-01-24","ST","AM",59,59,680],
 ["C63",20,"Andrew Baird","","SCO","1979-01-18","ST","AM",50,56,210],
 ["C63",21,"Alan Beeton","","ENG","1978-10-04","ST","AM",51,57,230],
 ["C63",22,"Jamie Bates","","ENG","1968-02-24","CB","DM",55,55,490],
 ["C63",23,"Keith Ryan","","ENG","1970-06-25","CM","AM",54,54,440],
 ["C63",24,"Jermaine McSporran","","ENG","1977-01-01","ST","RW",54,58,440],
 ["C64",1,"Gareth Kelly","","IRL",29,"GK",null,61,61,820],
 ["C64",2,"David Miskelly","","NIR","1979-09-03","GK",null,51,58,230],
 ["C64",3,"Andy Holt","","ENG","1978-05-21","LB","RB",58,63,420],
 ["C64",4,"Mark Hotte","","ENG","1978-09-27","LB","RB",53,59,270],
 ["C64",5,"Shaun Garnett","","ENG","1969-11-22","CB","DM",62,62,890],
 ["C64",6,"Stuart Thom","","ENG","1976-12-27","CB","DM",61,65,820],
 ["C64",7,"Iain Swan","","SCO","1980-07-04","CB","DM",50,57,210],
 ["C64",8,"Mark Innes","","SCO","1978-09-27","CB","DM",54,60,300],
 ["C64",9,"Scott McNiven","","SCO","1978-05-27","RB","LB",60,65,500],
 ["C64",11,"Lee Duxbury","","ENG","1969-10-07","DM","CM",61,61,820],
 ["C64",12,"Paul Rickers","","ENG","1975-05-09","CM","DM",61,63,820],
 ["C64",13,"John Sheridan","","IRL","1964-10-01","CM","DM",62,62,890],
 ["C64",14,"Mark Allott","","ENG","1978-03-16","AM","CM",54,59,300],
 ["C64",15,"Lee Clitheroe","","ENG","1978-11-18","LW","RW",58,64,420],
 ["C64",16,"Phil Salt","","ENG","1979-03-02","RW","LW",58,64,420],
 ["C64",17,"Toddy Örlygsson","","ISL",31,"CM","AM",58,58,630],
 ["C64",18,"Steve Whitehall","","ENG","1966-12-08","ST","AM",60,60,750],
 ["C64",19,"Matthew Tipton","","WAL","1980-06-29","ST","AM",56,63,350],
 ["C64",20,"David McNiven","","ENG","1978-05-27","ST","AM",54,59,300],
 ["C64",21,"Andy Ritchie","","ENG","1960-11-28","ST","AM",54,54,450],
 ["C64",23,"Danny Boshell","","ENG",17,"CM","AM",50,58,210],
 ["C64",24,"Danny Walsh","","ENG","1978-09-16","ST","RW",54,60,300],
 ["C65",1,"Bobby Mimms","","ENG",34,"GK",null,58,58,560],
 ["C65",2,"Andy Warrington","","ENG",22,"GK",null,55,58,440],
 ["C65",3,"Lyndon McMillan","","RSA",25,"LB","RB",57,57,520],
 ["C65",5,"Tony Barras","","ENG","1971-03-29","CB","DM",58,58,560],
 ["C65",6,"Neil Thompson","","ENG",28,"CB","DM",59,59,610],
 ["C65",7,"Wayne Hall","","ENG",28,"CB","DM",54,54,400],
 ["C65",9,"Barry Jones","","ENG",26,"RB","LB",59,59,610],
 ["C65",10,"Martin Reed","","ENG",19,"RB","LB",50,56,190],
 ["C65",11,"Mark Tinkler","","ENG",24,"DM","CM",57,58,520],
 ["C65",12,"Alan Pouton","","ENG",21,"CM","AM",59,63,610],
 ["C65",13,"Steve Agnew","","ENG",32,"CM","AM",57,57,520],
 ["C65",14,"Martin Garratt","","ENG",24,"AM","CM",53,54,370],
 ["C65",15,"Gordon Connelly","","SCO",24,"LW","RW",58,59,560],
 ["C65",16,"Rory Prendergast","","ENG",20,"RW","LW",55,60,290],
 ["C65",17,"Gary Himsworth","","ENG",21,"CM","DM",55,59,440],
 ["C65",18,"Neil Tolson","","ENG",24,"ST","AM",58,59,560],
 ["C65",19,"Rodney Rowe","","ENG",25,"ST","AM",58,58,560],
 ["C65",20,"Neil Woods","","ENG",31,"ST","AM",53,53,370],
 ["C65",21,"Marc Lloyd-Williams","","WAL",25,"ST","AM",55,55,440],
 ["C65",22,"Graham Rennison","","ENG",18,"CB","DM",49,56,170],
 ["C65",23,"Craig Skinner","","ENG",28,"CM","AM",53,53,370],
 ["C66",1,"Andy Woodman","","ENG",26,"GK",null,56,56,510],
 ["C66",2,"Billy Turley","","ENG",25,"GK",null,52,52,360],
 ["C66",3,"John Frain","","ENG",29,"LB","RB",58,58,600],
 ["C66",5,"Ian Sampson","","ENG",29,"CB","DM",56,56,510],
 ["C66",6,"Ray Warburton","","ENG",31,"CB","DM",58,58,600],
 ["C66",7,"Doug Hodgson","","AUS",27,"CB","DM",53,53,390],
 ["C66",8,"Tony Witter","","ENG",27,"CB","DM",54,54,430],
 ["C66",9,"Colin Hill","","NIR",27,"RB","LB",56,56,510],
 ["C66",10,"Michael Warner","","ENG",26,"RB","LB",52,52,360],
 ["C66",11,"James Hunt","","ENG",26,"DM","CM",58,58,600],
 ["C66",12,"Sean Parrish","","WAL",26,"CM","DM",57,57,550],
 ["C66",13,"Roy Hunter","","ENG",29,"CM","AM",56,56,510],
 ["C66",15,"Dean Peer","","ENG",24,"LW","RW",58,59,600],
 ["C66",16,"Ally Gibb","","ENG",22,"RW","LW",57,60,550],
 ["C66",17,"Damian Matthew","","ENG",27,"CM","DM",54,54,430],
 ["C66",18,"Carlo Corazzin","","CAN",26,"ST","AM",56,56,510],
 ["C66",19,"Chris Freestone","","ENG",26,"ST","AM",56,56,510],
 ["C66",20,"Carl Heggs","","ENG",27,"ST","AM",54,54,430],
 ["C66",21,"Paul Wilkinson","","ENG",29,"ST","AM",53,53,390],
 ["C66",22,"Duncan Spedding","","ENG",22,"CB","DM",53,56,390],
 ["C66",24,"Steve Howard","","ENG",22,"ST","RW",53,56,390],
 ["C67",1,"Barry Richardson","","ENG","1969-08-05","GK",null,57,57,540],
 ["C67",2,"John Vaughan","","ENG","1964-06-26","GK",null,54,54,420],
 ["C67",3,"Stuart Bimson","","ENG","1969-09-29","LB","RB",58,58,590],
 ["C67",4,"Jon Whitney","","ENG",27,"LB","RB",54,54,420],
 ["C67",5,"Kevin Austin","","TRI",27,"CB","DM",58,58,590],
 ["C67",6,"Dean Walling","","ENG",29,"CB","DM",59,59,640],
 ["C67",7,"Steve Holmes","","ENG","1971-01-13","CB","DM",53,53,380],
 ["C67",8,"Grant Brown","","ENG","1969-11-19","CB","DM",53,53,380],
 ["C67",9,"Jason Barnett","","ENG","1976-04-21","RB","LB",59,62,640],
 ["C67",12,"Terry Fleming","","ENG","1973-01-05","CM","AM",57,57,540],
 ["C67",13,"Paul Miller","","ENG","1968-01-31","CM","DM",58,58,590],
 ["C67",14,"John Finnigan","","ENG","1976-03-29","AM","CM",55,58,450],
 ["C67",15,"Lee Philpott","","ENG","1970-02-21","LW","RW",59,59,640],
 ["C67",16,"Richard Peacock","","ENG","1972-10-29","RW","LW",57,57,540],
 ["C67",17,"Charlie Oatway","","ENG",24,"CM","DM",55,56,450],
 ["C67",18,"Tony Battersby","","ENG","1975-08-30","ST","AM",57,60,540],
 ["C67",19,"Colin Alcide","","ENG",26,"ST","AM",57,57,540],
 ["C67",20,"Gavin Gordon","","ENG","1979-06-24","ST","AM",49,55,180],
 ["C67",21,"Phil Stant","","ENG","1962-10-13","ST","AM",54,54,420],
 ["C67",22,"Peter Gain","","IRL","1976-11-02","CB","DM",55,59,450],
 ["C67",24,"Lee Thorpe","","ENG","1975-12-14","ST","RW",53,56,380],
 ["C68",1,"Ryan Price","","ENG","1970-03-13","GK",null,57,57,550],
 ["C68",2,"Tony Williams","","WAL",25,"GK",null,54,54,420],
 ["C68",3,"Steve Payne","","ENG","1975-08-01","LB","RB",56,58,500],
 ["C68",5,"Efe Sodje","","NGA",26,"CB","DM",56,56,500],
 ["C68",6,"Darren Tinson","","ENG","1969-11-15","CB","DM",58,58,600],
 ["C68",7,"Rae Ingram","","ENG","1974-12-06","CB","DM",52,54,360],
 ["C68",8,"Neil Howarth","","ENG",29,"CB","DM",54,54,420],
 ["C68",9,"Steve Hitchen","","ENG","1976-11-28","RB","LB",57,61,550],
 ["C68",11,"Neil Sorvel","","ENG",26,"DM","CM",57,57,550],
 ["C68",13,"Ben Sedgemore","","ENG","1975-08-05","CM","DM",58,61,600],
 ["C68",14,"Stuart Whittaker","","ENG","1975-01-02","AM","CM",53,55,390],
 ["C68",15,"Pedro Matias","","ESP","1973-10-11","LW","RW",57,58,550],
 ["C68",16,"John Askey","","ENG","1964-11-04","RW","LW",56,56,500],
 ["C68",17,"Kieron Durkan","","IRL","1973-12-01","CM","DM",52,53,360],
 ["C68",18,"Graeme Tomlinson","","ENG","1975-12-10","ST","AM",56,59,500],
 ["C68",20,"Peter Davenport","","ENG","1961-03-24","ST","AM",51,51,330],
 ["C68",21,"Dominic Barclay","","ENG",24,"ST","AM",53,54,390],
 ["C68",23,"Steve Wood","","ENG","1963-06-23","CM","AM",53,53,390]
 );
 const usedNames=new Set([...league.players.flatMap(p=>[p.name,p.realName,p.parodyName]),...rows.flatMap(row=>row.slice(2,4))]);
 const added=[];
 for(const [clubId,no,realName,alias,nationality,birthDate,primary,secondary,overall,potential,wage] of rows){
  const english=(edition===7&&/^C(4[5-9]|5[0-9]|6[0-8])$/.test(clubId))||(edition>=6&&/^C(2[1-9]|3[0-9]|4[0-4])$/.test(clubId))||edition>=5&&/^C(21|22|25)$/.test(clubId);
  const slot=english&&no<=21?ids.get('P98-E'+clubId.slice(1)+'-'+String(no).padStart(2,'0')):(clubId==='SC11'||(edition>=4&&/^SC(1[2-9]|20)$/.test(clubId)))&&no<=21?ids.get('SCGEN-'+clubId+'-'+String(no).padStart(2,'0')):null;
  if(!create&&!slot)continue;
  const id=slot?.id||'H98-'+clubId+'-'+no;
  if(!slot&&ids.has(id))continue;
  const parodyName=slot?.parodyName||slot?.name||alias||generatedIdentity(league.clubs.find(t=>t.id===clubId),id,usedNames,true).name;
  const age=typeof birthDate==="number"?birthDate:1998-Number(birthDate.slice(0,4))-(birthDate.slice(5)>(edition>=3&&/^(SC|EU)/.test(clubId)?'07-27':'08-03')?1:0);
  const positions=Object.fromEntries(['GK','LB','CB','RB','DM','CM','AM','LW','RW','ST'].map(k=>[k,k===primary?overall:Math.round(overall*(k===secondary?.87:k==='GK'||primary==='GK'?.2:.54))]));
  const p={id,clubId,realName,parodyName,name:parodyName,nationality,birthDate,age,primary,secondary,positions,overall,potential,wage,fitness:96,risk:3+no%4,contract:age<21?3:2,number:numberFor(clubId,no,id),ratingBasis:'Editorial estimate'};
  if(typeof birthDate==='number')delete p.birthDate;
  if(slot){if(english)delete slot.birthDate;Object.assign(slot,p,{generated:false,nationalitySource:'Period squad nationality'});continue}
  league.players.push(p);added.push(p);
 }
 // Reserve placeholders should not inherit the pay or ability of departed stars.
 if(edition>=6){
  for(const team of league.clubs.filter(t=>(edition===7&&/^C(4[5-9]|5[0-9]|6[0-8])$/.test(t.id))||/^C(23|24|2[6-9]|3[0-9]|4[0-4])$/.test(t.id))){
   const pool=league.players.filter(p=>p.clubId===team.id),real=pool.filter(p=>p.realName);
   if(!real.length)continue;
   const mean=Math.round(real.reduce((n,p)=>n+p.overall,0)/real.length);
   const pay=real.reduce((n,p)=>n+p.wage,0)/real.length;
   for(const p of pool){
    if(p.realName||!p.id.startsWith('P98-E'))continue;
    const old=p.overall;
    p.overall=Math.min(old,mean-3);
    for(const role of Object.keys(p.positions))p.positions[role]=Math.round(p.positions[role]*p.overall/old);
    p.potential=Math.max(p.overall,Math.min(p.potential,mean+(p.age<22?5:0)));
    p.wage=Math.min(p.wage,Math.round(pay*.7/10)*10);
   }
  }
 }
 return added;
}

function newCareer(){calendarAdvanceTarget=null;calendarRunTarget=null;calendarStopRequested=false;stadiumVisual='preview';seasonStoryScope='club';leagueNewsView={category:'all',scope:'all',days:30,query:'',limit:40};mediaOpen=null;renewalDraft=null;loanReportPlayer=null;sceneNodeCache.clear();boardReviewOpen=null;loanReviewPlayer=null;comparisonPlayer=null;streamDecisionOpen=null;streamBudgetOpen=false;playerReturnRoute=null;swapFeedback=null;outcomeCard=null;drawFlowOpen=false;selectionPreview=null;fundingReview=null;renewalPlayer=null;calendarMonth=null;calendarDay=null;
 try{
 source=structuredClone(originalLeague);applyRealNames(source,realNamesEnabled());
 navOpen=false;focusMode=false;headerOpen=false;noticesOpen=false;postMatchTable=false;archivedReport=null;careerPanelOpen=false;notificationsExpanded=false;matchExitOpen=false;careerPanelStates.clear();careerPanelNodes.clear();careerSceneKey=null;benchExpanded=true;reservesExpanded=false;tickerIndex=0;career=null;match=null;browsedClub=null;scoutedPlayer=null;clubReturnFixture=false;opponentScoutExpanded=false;editing=null;selectedPlayer=null;selectedSlot=null;instructionPlayer=null;opponentOpen=false;selectedStand='N4';selectedStands=new Set(['N4']);
 const period=openingHistory(source,7,true);
 const extras=openingReserves(source,7);
 source.players.push(...extras);
 applyRealNames(source,realNamesEnabled());
 const c=club(setup.clubId),choice=bestLineup(c.id,c.formation);
 career={managerProfile:{firstName:setup.firstName?.trim()||'',surname:setup.surname?.trim()||'',nationality:setup.nationality||''},version:1,managementMode:setup.managementMode==='in-depth'?'in-depth':'streamlined',economyRevision:136,clubId:c.id,names:{...setup.names},colour:fixedSurroundings(c.id)?.seatColour||c.colour,site:setup.site,construction:[],date:scottishClub(c.id)?'1998-07-27':'1998-08-03',seasonStart:scottishClub(c.id)?'1998-07-27':'1998-08-03',rosterEdition:source.rosterEdition,time:'09:00',balance:c.budget,formation:c.formation,style:c.style,order:'Standard',lineup:choice.lineup,bench:choice.bench,players:Object.fromEntries(source.players.map(p=>[p.id,{fitness:p.fitness,form:[],happiness:64+(p.number*7)%25,ambitious:ambitiousIds.has(p.id),instruction:'Standard',reason:'Content with their squad role.'}])),stats:{},loans:{},owners:{},transferList:[],hotList:[],offers:[],stadium:defaultLayout(c),schedule:[],reports:[],news:[],medical:{prevention:0,recovery:0},scoutingFunding:0,scoutingReportDates:[],ui:{benchExpanded:true,reservesExpanded:false},kit:{home:'solid',away:'stripes'}};
 career.openingEdition=7;
 career.players['P98-0505']={fitness:100,form:[],retired:true,unregistered:true};
 translateNameText=nameTranslator(source);career.generatedPlayers=structuredClone([...period,...extras]);initialiseDivisions(career,source);initialiseDevelopment(career,source);initialiseFreeAgents(career,source);initialiseCup(career,source,clubName);initialiseFA(career,source);initialiseCL(career,source);initialiseUC(career,source);initialiseMatchdays(career);if(!validMatchdays(career))throw Error('Invalid matchday save');if(!career.friendlyInvitations)offerFriendlies(career,source);if(extendSeason(career,source.clubs.map(c=>c.id))){career.news.push({date:career.date,text:'The league season now includes 33 fixtures. Eleven additional rounds have been added; existing dates and results are unchanged.'});}calendarMonth=null;calendarDay=null;initialiseContracts(career,source);initialiseTraining(career,source);updateExpectations(career,ownLeague(),standings());developmentDay(career,source,nextFixture());prepareScoutingReport();clubWageOutlook(career,source);career.ui.ownerWelcome={open:true,visited:[]};initialiseClubLife(career);initialiseNationalities(career,source);applyRealNames(source,realNamesEnabled());translateNameText=nameTranslator(source);initialiseManagers(career,source);applyHistoricalManagers(career,realNamesEnabled());initialiseAIFunding(career);initialiseMedia(career);browsedDivision=null;view='career';section='hub';sub='lineup';if(isStreamlined())initialiseStreamlined();const saved=save();render();
 if(!saved)toast('The season is open, but this device could not save it. Free storage before reloading.');
 }catch(error){
  console.error('Could not start the season',error);
  career=null;match=null;view='setup';
  render();toast('Could not start the season. Use Check for updates on the main menu and try again.');
 }
}
function awardLeaguePrize(){if(!career||!regularComplete(career,divisionOf(career))||(career.prizePaidSeasons||[]).includes(career.season))return;const rank=standings().findIndex(r=>r.id===career.clubId)+1,prize=seasonPrize(divisionOf(career),rank);career.balance+=prize;career.prizePaidSeasons=[...(career.prizePaidSeasons||[]),career.season];career.news.push({date:career.date,kind:'prize',amount:prize,text:`Season league prize: ${fmtMoney(prize)} for finishing ${rank}.`});}
function save(){
 if(!career||calendarBatch)return true;
 if(!career.employment?.dismissal){
 initialisePlayerProgress(career,source);
 awardLeaguePrize();
 if(career.managerWorld&&match?.phase!=='live')recordManagerResults(career,source);
 if(fixedSurroundings(career.clubId))career.site=fixedSurroundings(career.clubId).id;
 if(match?.phase!=='live'){prepareManagementReminders();updateExpectations(career,ownLeague(),standings());}
 clubWageOutlook(career,source);initialiseClubLife(career);updateChecklist(career,managerItems());
 ensureSeasonReview(career,source);
 observeClubHistory(career,source);
 }
 const data=encodeCareer({career,match});
 try{localStorage.setItem(SAVE_KEY,data);saveWarning='';return true}
 catch(error){
  // An old GROUNDS career shares this origin. It is no longer needed for Clubline.
  if(error?.name==='QuotaExceededError'||error?.code===22||error?.code===1014){
   try{localStorage.removeItem('grounds-career-v2');localStorage.setItem(SAVE_KEY,encodeCareer({career,match},true));saveWarning='';return true}catch{}
  }
  saveWarning='Device storage is unavailable. This career may be lost if you close or reload the game.';
  return false;
 }
}
function migrateEconomy(){if(career.economyRevision>=136)return;for(const collection of [career.generatedPlayers||[],career.prospects||[]])for(const p of collection)if(Number.isFinite(p.wage))p.wage*=8;for(const changes of Object.values(career.playerChanges||{}))if(Number.isFinite(changes.wage))changes.wage*=8;for(const p of source.players){const saved=career.generatedPlayers?.find(x=>x.id===p.id);if(saved)p.wage=saved.wage;else if(career.playerChanges?.[p.id]?.wage!==undefined)p.wage=career.playerChanges[p.id].wage}if(career.balance>0)career.balance=Math.round(career.balance*2.5);career.economyRevision=136;career.news??=[];career.news.push({date:career.date,text:'League finance rebalance: weekly wages now use the new scale; positive cash reserves have been rebased once. Existing transfer offers and past reports keep their agreed amounts.'});}
function load(){calendarAdvanceTarget=null;calendarRunTarget=null;calendarStopRequested=false;stadiumVisual='preview';seasonStoryScope='club';leagueNewsView={category:'all',scope:'all',days:30,query:'',limit:40};mediaOpen=null;renewalDraft=null;loanReportPlayer=null;sceneNodeCache.clear();boardReviewOpen=null;loanReviewPlayer=null;comparisonPlayer=null;streamDecisionOpen=null;streamBudgetOpen=false;playerReturnRoute=null;swapFeedback=null;outcomeCard=null;drawFlowOpen=false;stopCLDraw();selectionPreview=null;fundingReview=null;try{const saved=decodeCareer(localStorage.getItem(SAVE_KEY));if(saved?.career?.version===1&&saved.career.rosterEdition===source.rosterEdition){postMatchTable=false;renewalPlayer=null;career=saved.career;if(!validEmployment(career,source)||career.employment?.dismissal&&saved.match)return false;if(career.ui?.calendarJourney?.reason==='Paused by you.')career.ui.calendarJourney=null;if(!validStadiumHistory(career)||!validStadiumBlueprint(career))return false;career.managementMode=career.managementMode==='streamlined'?'streamlined':'in-depth';career.construction??=[];advanceConstruction(career);source=structuredClone(originalLeague);openingHistory(source,career.openingEdition);applyRealNames(source,realNamesEnabled());migrateEconomy();initialiseDivisions(career,source);initialiseDevelopment(career,source);initialiseFreeAgents(career,source);initialiseCup(career,source,clubName);initialiseFA(career,source);initialiseCL(career,source);initialiseUC(career,source);initialiseMatchdays(career);if(!validMatchdays(career))throw Error('Invalid matchday save');if(!career.friendlyInvitations)offerFriendlies(career,source);if(extendSeason(career,source.clubs.map(c=>c.id))){career.news.push({date:career.date,text:'The league season now includes 33 fixtures. Eleven additional rounds have been added; existing dates and results are unchanged.'});}calendarMonth=null;calendarDay=null;initialiseContracts(career,source);initialiseTraining(career,source);career.ui??={benchExpanded:true,reservesExpanded:false};benchExpanded=career.ui.benchExpanded;reservesExpanded=career.ui.reservesExpanded;career.owners??={};career.transferList??=[];career.hotList=Array.isArray(career.hotList)?career.hotList:[];career.offers??=[];career.stats??={};career.loans??={};career.medical??={prevention:0,recovery:0};career.medical.prevention??=0;career.medical.recovery??=0;for(const p of source.players){const state=career.players[p.id]??(career.players[p.id]={fitness:p.fitness,form:[]});state.happiness??=70;state.ambitious??=ambitiousIds.has(p.id);state.instruction??='Standard';state.reason??='Content with their squad role.';if(state.injuryDays&&!state.injuryType)state.injuryType='Knock'}career.stadium=normaliseLayout(career.stadium,club(career.clubId));if(career.clubId==='C10'&&!career.cornerRevision){for(const id of ['NW','NE','SW','SE']){const x=career.stadium.sections[id];if(x.stand==='d1'&&x.roof==='continuous'&&x.rear==='compact'&&x.finish==='metal')x.stand='s1'}career.cornerRevision=124;}if(fixedSurroundings(career.clubId))career.site=fixedSurroundings(career.clubId).id;else if(!SITES.some(([id])=>id===career.site))career.site='aberdeen';initialiseExpectations(career,ownLeague());updateExpectations(career,ownLeague(),standings(),{announce:false});match=restoreMatchControl(saved.match||null);clearInterval(timer);timer=null;clearTimeout(autoResumeTimer);if(!validLiveMatch(match,new Set(source.players.map(p=>p.id))))return false;if(match){match.kickoff??='15:00';if(match.neutral&&!match.venueId&&match.phase!=='report')delete match.attendance;match.venueId=inferredVenueId(match);}careerPanelOpen=false;notificationsExpanded=false;matchExitOpen=false;browsedClub=null;scoutedPlayer=null;careerPanelStates.clear();careerPanelNodes.clear();careerSceneKey=null;section='hub';sub='lineup';clubWageOutlook(career,source);career.ui.ownerWelcome??={open:false,visited:[]};if(career.clubLife&&!validClubLife(career.clubLife,new Set(source.players.map(p=>p.id))))return false;initialiseClubLife(career);if(!validSeasonReviews(career,source)||!validCL(career,source)||!validUC(career,source)||career.schedule.some(r=>r.fixtures.some(f=>!validVenue(f,source)))||match&&!validVenue(match,source))return false;initialiseNationalities(career,source);applyRealNames(source,realNamesEnabled());translateNameText=nameTranslator(source);initialiseManagers(career,source);applyHistoricalManagers(career,realNamesEnabled());initialiseAIFunding(career);updateManagerMarket(career,source);if(!validMedia(career,source))return false;refreshMedia(career,source);if(!validPlayerProgress(career,new Set([...source.players,...(career.prospects||[])].map(p=>p.id)),new Set(source.clubs.map(c=>c.id))))return false;if(!validClubHistory(career,new Set(source.players.map(p=>p.id)),new Set(source.clubs.map(c=>c.id))))return false;initialisePlayerProgress(career,source);observeClubHistory(career,source);return true}}catch{}return false}
const hasSave=()=>{try{return decodeCareer(localStorage.getItem(SAVE_KEY))?.career?.rosterEdition===source.rosterEdition}catch{return false}};
function nextFixture(){if(!career)return null;for(const round of career.schedule){const f=round.fixtures.find(x=>(x.home===career.clubId||x.away===career.clubId)&&x.homeGoals===null);if(f)return {...f,date:round.date,round}}return null}
function allResults(){return career.schedule.flatMap(r=>r.fixtures.filter(f=>!f.friendly&&f.homeGoals!==null).map(f=>({...f,date:r.date})))}
function standings(id=divisionOf(career)){if(!renderTables)return divisionTable(career,source,id,clubName);if(!renderTables.has(id))renderTables.set(id,divisionTable(career,source,id,clubName));return [...renderTables.get(id)];}
function recordStats(id,{start=false,minutes=0,goals=0,assists=0,conceded=0,cleanSheet=false,rating=null}={}){
 if(!id||minutes<=0)return;recordLoanMinutes(career,id,minutes,rating);
 if(isCup(statsCompetition)){const key=statsCompetition===UC_ID?'ucPlayedFor':statsCompetition===CL_ID?'clPlayedFor':statsCompetition===FA_ID?'faPlayedFor':'cupPlayedFor';career[key]??={};career[key][id]??=owner(id);}
 const store=statsCompetition===UC_ID?(career.ucStats??={}):statsCompetition===CL_ID?(career.clStats??={}):statsCompetition===FA_ID?(career.faStats??={}):statsCompetition===CUP_ID?(career.cupStats??={}):career.stats;
 const s=store[id]??(store[id]={appearances:0,starts:0,minutes:0,goals:0,assists:0,conceded:0,cleanSheets:0,ratingTotal:0,ratedMinutes:0});
 s.appearances++;s.starts+=Number(start);s.minutes+=minutes;s.goals+=goals;s.assists+=assists;
 if(player(id)?.primary==='GK'){s.conceded+=conceded;s.cleanSheets+=Number(cleanSheet)}
 if(rating!==null){s.ratingTotal+=rating*minutes;s.ratedMinutes+=minutes}
}
function recordSimulatedTeam(clubId,goals,conceded,picks=bestLineup(clubId,club(clubId).formation)){
 const lineup=picks.lineup.filter(Boolean),subs=[],slots=slotsFor(club(clubId).formation);
 const attackers=lineup.filter(id=>['ST','LW','RW','AM','CM'].includes(player(id).primary));
 const scorers=attackers.length?attackers:lineup.filter(id=>player(id).primary!=='GK');
 const goalsBy={},assistsBy={};
 for(let g=0;g<goals;g++){const scorer=rand(scorers);if(!scorer)break;goalsBy[scorer]=(goalsBy[scorer]||0)+1;const creator=rand(attackers.filter(id=>id!==scorer));if(creator&&Math.random()<.74)assistsBy[creator]=(assistsBy[creator]||0)+1}
 const cards=simulatedCards(lineup);if(Math.random()<.08){const hurt=rand(lineup.filter(id=>eligible(id)));if(hurt)applyInjury(hurt,'Match injury')}const dismissed=new Map(cards.filter(e=>e.type==='red').map(e=>[e.playerId,e.minute]));
 const replaced=[];
 for(const id of picks.bench){
  if(!id||player(id).primary==='GK')continue;
  const options=lineup.filter(pid=>!replaced.includes(pid)&&!dismissed.has(pid)&&player(pid).primary!=='GK'&&positionRatio(player(id),slots[picks.lineup.indexOf(pid)])>=.75);
  if(!options.length)continue;
  options.sort((a,b)=>playerFitness(a)-playerFitness(b));
  replaced.push(options[0]);subs.push(id);
  if(subs.length===3)break;
 }
 for(const id of lineup)recordStats(id,{start:true,minutes:dismissed.get(id)??(replaced.includes(id)?75:90),goals:goalsBy[id]||0,assists:assistsBy[id]||0,conceded,cleanSheet:conceded===0,rating:Math.max(5.2,Math.min(9.4,6.3+(goalsBy[id]||0)*.75+(assistsBy[id]||0)*.4+(Math.random()-.5)*1.2))});
 for(const id of subs)recordStats(id,{minutes:15,conceded:0,rating:6.1+Math.random()*.8});
 completeDisciplineFixture(career,squadPlayers(clubId).map(p=>p.id),cards,`${career.date}:${clubId}`);
}
function updateHappiness(){
 const minutes=Object.fromEntries(Object.entries(match.participants).map(([id,p])=>[id,Math.max(1,(p.end??90)-p.start)]));
 if(match.friendly)return;
 const squad=squadPlayers(career.clubId);
 const available=p=>!match.roleUnavailable?.includes(p.id)&&!match.injured.includes(p.id);
 const seniors=squad.filter(p=>available(p)&&p.age>=29&&minutes[p.id]>=60&&
  career.players[p.id]?.happiness>=75&&!career.players[p.id].request)
  .sort((a,b)=>b.age-a.age||b.overall-a.overall);
 const leader=seniors[0];
 let youthAsked=false;
 const supported=squad.filter(p=>available(p)&&p.age<=22&&!minutes[p.id]&&
  career.players[p.id]?.happiness<60&&seniors.some(q=>q.primary===p.primary))
  .sort((a,b)=>career.players[a.id].happiness-career.players[b.id].happiness)[0];
 for(const p of squad){
  if(!available(p))continue;
  const state=career.players[p.id],promise=career.squadRoles?.[p.id],role=promise?promise.role==='starter'?'Starter':promise.role==='rotation'?'Rotation':'Fringe':ratingRole(p),played=minutes[p.id]||0;
  const key=career.clubId+'-'+career.season;
  const starts=match.participants[p.id]?.start===0;
  const history=state.selectionKey===key?state.recentSelection||'':'';
  state.selectionKey=key;
  state.recentSelection=(history+(starts?'S':played?'B':'-')).slice(-5);
  const overlooked=role==='Starter'&&state.recentSelection.length>=4&&!state.recentSelection.includes('S');
  let delta=0,reason=promise?'Content with the agreed '+SQUAD_ROLES[promise.role].label.toLowerCase()+' role.':'Content with their squad role.';
  if(starts||played>=45){
   delta=starts?(role==='Starter'?3:6):2;
   reason=starts&&history.endsWith('---')?'Pleased to be back in the starting XI.':'Pleased with recent playing time.';
   state.unusedMatches=0;
  }else if(played>0){
   delta=role==='Starter'?(overlooked?(state.ambitious?-3:-2):0):played>=20?3:1;
   reason=overlooked?'Wants a start after a run out of the XI.':role==='Starter'?'Still expects regular starts.':played>=20?'Glad to get time off the bench.':'Appreciates the brief appearance.';
   state.unusedMatches=0;
  }
  else{state.unusedMatches=(state.unusedMatches||0)+1;delta=role==='Starter'?-4:role==='Rotation'?-1:state.ambitious?-3:0;
   reason=promise&&promise.role==='starter'?'Disappointed to miss an agreed starting role.':role==='Fringe'&&!state.ambitious?'Accepts a fringe role.':role==='Starter'?'Disappointed to miss a start.':state.ambitious?'Wants more playing time.':'Would like more minutes.'}
  delta=selectionResponse(career,p,role,delta,starts,played,history);
  if(p===supported&&delta<0&&role!=='Starter'){
   const mentor=seniors.find(q=>q.primary===p.primary);
   delta++;
   reason='Encouraged by '+mentor.name+' despite missing out.';
  }
  const rival=!starts&&role!=='Fringe'&&squad.find(q=>q.primary===p.primary&&match.participants[q.id]?.start===0&&career.players[q.id]?.joinedHere&&Date.parse(career.date)-Date.parse(career.players[q.id].joinedHere)<42*86400000);
  if(rival&&history.length>=2&&!history.slice(-2).includes('S')){
   delta=Math.min(delta,0)-1;reason='Worried about losing his place to '+rival.name+'.';
  }
  if(leader&&delta<0&&role==='Starter'&&!rival&&history.endsWith('S')){
   delta++;reason=leader.name+' has reassured him after missing out.';
  }
  if(state.trustClub!==career.clubId){state.trustClub=career.clubId;state.trust=0;}
  state.trust=Math.max(0,Math.min(20,(state.trust||0)+(starts?1:played?0:-1)));
  if(state.trust>=10&&delta<0&&history.endsWith('S'))delta++;
  state.happiness=Math.max(5,Math.min(96,(state.happiness??70)+delta));state.reason=reason;
  if(!youthAsked&&p.age<=21&&p.primary!=='GK'&&role!=='Starter'&&!state.request&&!career.loans[p.id]&&state.unusedMatches>=7&&state.loanAsked!==key&&playerCharacter(career,p).motive==='minutes'&&squad.some(q=>q.primary===p.primary&&minutes[q.id]>=45)){
   youthAsked=true;state.loanAsked=key;state.request='loan';state.reason='Wants a loan for regular football.';
   career.news.push({date:career.date,kind:'player-role',clubId:career.clubId,playerId:p.id,text:p.name+' wants a loan after '+state.unusedMatches+' games without playing.'});
  }
  if(state.happiness<25&&(state.unusedMatches>=3||(overlooked&&played<45))&&!state.request){state.request=state.happiness<15?'transfer':'loan';state.reason=state.request==='loan'?'Requests a loan for playing time.':'Requests a transfer after limited playing time.';career.news.push({date:career.date,kind:'player-role',clubId:career.clubId,playerId:p.id,text:`${p.name} has asked to ${state.request==='loan'?'go out on loan':'be transfer listed'}. Review their happiness in Starting XI.`})}
  if(state.happiness<15&&state.request==='loan'&&state.unusedMatches>=6){state.request='transfer';state.reason='Requests a transfer after a long spell without playing.';career.news.push({date:career.date,kind:'player-role',clubId:career.clubId,playerId:p.id,text:`${p.name} now asks to be transfer listed.`})}
  if(state.happiness>=45&&!(state.loanAsked===key&&state.request==='loan'&&!starts&&played<30)){
   if(state.request&&played){
    state.reason='Settled again after more playing time.';
    career.news.push({date:career.date,kind:'player-role',clubId:career.clubId,playerId:p.id,text:p.name+' has withdrawn the '+state.request+' request after getting more minutes.'});
   }
   state.request=null;
  }
 }
}
function managerItems(){
 const pool=squadPlayers(career.clubId),offers=(career.offers||[]).filter(o=>['new','counter'].includes(o.status)),contracts=pool.filter(p=>contractStatus(career,p).expiring),friendlies=(career.friendlyInvitations||[]).filter(f=>f.status==='offered'&&f.date>=career.date),stories=(career.clubLife?.stories||[]).filter(s=>s.status==='pending'),bookings=(career.clubLife?.bookings||[]).filter(b=>b.status==='offered');
 const item=(id,label,section,sub,values,active=values.length>0)=>({id,label,section,sub,active,signature:JSON.stringify(values)});
 return [item('lineup',validLineup()?'Review starting XI':'Starting XI needs attention','squad','lineup',[career.seasonStart,career.formation,career.lineup,career.bench,[...career.lineup,...career.bench].filter(Boolean).map(id=>[id,eligible(id)])],true),item('offers',`${offers.length} transfer proposal${offers.length===1?'':'s'}`,'squad','transfers',offers.map(o=>[o.id,o.clubId,o.status,o.fee,o.wage,o.counterFee])),item('contracts',`${contracts.length} expiring contract${contracts.length===1?'':'s'}`,'finances','contracts',contracts.map(p=>[p.id,contractEnd(career,p)])),item('friendlies',`${friendlies.length} friendly invitation${friendlies.length===1?'':'s'}`,'organiser','calendar',friendlies.map(f=>[f.id,f.date,f.home])),item('events',`${stories.length+bookings.length} club event decision${stories.length+bookings.length===1?'':'s'}`,'organiser','events',[...stories,...bookings].map(x=>[x.id,x.status]))];
}
function trackManagerVisits(){
 if(view!=='career'||!career||match)return false;
 career.ui??={};career.ui.ownerWelcome??={open:false,visited:[]};
 const welcome=career.ui.ownerWelcome,before=JSON.stringify(welcome.visited);
 if(careerPanelOpen&&!welcome.open){const ids=WELCOME_STOPS.filter(x=>x.section===section&&x.sub===sub).map(x=>x.id);welcome.visited=[...new Set([...(Array.isArray(welcome.visited)?welcome.visited:[]),...ids])];}
 return updateChecklist(career,managerItems(),careerPanelOpen&&!welcome.open?{section,sub}:null)||before!==JSON.stringify(welcome.visited);
}
function managerChecklist(){
 if(!checklistVisible())return '';
 updateChecklist(career,managerItems());const rows=checklistRows(career,managerItems()),outstanding=rows.filter(x=>x.status!=='checked').length;
 return `<details class="manager-checklist" ${career.ui.checklistExpanded?'open':''}><summary>Manager checklist · ${outstanding} to review</summary><p>Empty · Unseen &nbsp; Orange · Visited &nbsp; Green · Checked</p>${rows.map(x=>`<div class="checklist-row ${x.status}"><input type="checkbox" data-checklist-tick="${x.id}" aria-label="Mark ${html(x.label)} reviewed" ${x.status==='checked'?'checked':''} ${!x.active?'disabled':''}><button data-action="checklist-open" data-item="${x.id}">${x.status==='visited'?'<span class="checklist-dot" aria-hidden="true"></span>':''}${html(x.label)}<small>${x.resolved?'Resolved':x.status==='checked'?'Reviewed':x.status==='visited'?'Visited · awaiting confirmation':'Not visited'}</small></button></div>`).join('')}</details>`;
}
function stadiumManagerCard(){if(isStreamlined())return streamlinedStadiumCard();
 if(match||careerPanelOpen)return '';const next=nextFixture(),days=next?Math.round((new Date(next.date+'T12:00:00Z')-new Date(career.date+'T12:00:00Z'))/86400000):0,injured=squadPlayers(career.clubId).filter(p=>playerState(p.id).injuryDays>0);
 return `<aside class="stadium-manager-card next-up-card" aria-label="Next up"><button class="next-fixture-card" data-action="opponent"><small>Next match · ${next?(days===0?'Today':days===1?'Tomorrow':'In '+days+' days'):'Season complete'}</small><b>${next?html(clubName(opposition(next,career.clubId))):'Review your season'}</b><span>${next?fmtDate(next.date)+' · '+(next.kickoff||'15:00')+' · '+(next.neutral?'Neutral':next.home===career.clubId?'Home':'Away'):''}</span><span>${next?(next.competition&&isCup(next.competition)?cupStage(next):next.friendly?'Friendly':ownDivisionName()):''}</span></button>${next?`<button class="btn slim ${validLineup()?'':'needs-urgent'}" data-action="route" data-section="squad" data-sub="lineup">${validLineup()?'Review match preparation':'Fix starting XI'} →</button>`:''}${injured.some(p=>playerState(p.id).injuryDays<=Math.max(1,days))?'<p class="next-up-note">Check fitness again on match day.</p>':''}${calendarJourneyCard(true)}${!career.ui.ownerWelcome?.dismissed?'<button class="btn slim ghost" data-action="owner-welcome">Chairperson’s welcome →</button>':''}</aside>`;
}
function attentionList(){const unhappy=squadPlayers(career.clubId).filter(p=>career.players[p.id]?.request||moodLevel(p.id)<=1||career.players[p.id]?.injuryDays>0),offers=career.offers.filter(o=>o.status==='new'||o.status==='counter');return `<div class="glass panel attention"><span class="eyebrow">Today / Pay attention</span>${offers.length?`<button class="attention-item" data-action="open-offers">${offers.length} transfer proposal${offers.length===1?'':'s'} to review →</button>`:''}${unhappy.slice(0,3).map(p=>`<button class="attention-item" data-action="focus-player" data-player="${p.id}">${html(p.name)} · ${html(career.players[p.id].injuryDays?`Injured ${injuryLength(career.players[p.id].injuryDays)} — ${career.players[p.id].injuryType||'Knock'}`:career.players[p.id].reason)} →</button>`).join('')}${!offers.length&&!unhappy.length?'<span class="muted">No urgent squad matters today.</span>':''}</div>`}
function toast(message){notice=message;document.querySelector('.toast')?.remove();const div=document.createElement('div');div.className='toast';div.textContent=message;document.body.appendChild(div);setTimeout(()=>div.remove(),3500)}
function stadiumPhase(){if(career&&!match&&activeStadiumEvent(career))return activeStadiumEvent(career).type;if(match?.home===career?.clubId)return match.phase==='live'?'live':match.phase==='report'?'postmatch':'prematch';if(career?.reports?.some(r=>r.home&&r.date===career.date))return 'postmatch';const next=career?nextFixture():null;return next?.home===career?.clubId&&next?.date===career?.date?'prematch':'idle';}
function scene(current,site,open=false,crowd=false,evening=false,wide=false){const layout=career?.clubId===current.id?career.stadium:null,active=career?.clubId===current.id,phase=active?stadiumPhase():'idle',motion=active?{ambient:true,phase,event:!match?activeStadiumEvent(career):null}:null;return `<div class="scene ${open?'open':''} ${wide?'menu-scene':''}">${sceneSvg(current,site,crowd,evening,wide?'menu':active?'career':open,layout,null,motion,active?career.construction||[]:[])}${wide?sceneSvg(current,site,crowd,evening,'menu-mobile',layout):''}</div>`;}
function logo(small=false){return `<img class="logo ${small?'small':''}" src="assets/clubline-logo.png?v=${APP_VERSION}" alt="Clubline 99">`}
function previousBackupAvailable(){try{return !!localStorage.getItem('clubline-before-restore')}catch{return false}}
function backupControls(){return `<section class="career-backup"><h3>Career backup</h3><p>Download a backup to keep your career or move it to another device. Restore previews the file before replacing your current career. Music and notification preferences stay on this device.</p><div class="modal-actions"><button class="btn slim" data-action="backup-export" ${!career&&!hasSave()?'disabled':''}>Download backup</button><button class="btn slim" data-action="backup-import">Restore from file</button>${previousBackupAvailable()?'<button class="btn slim ghost" data-action="backup-previous">Download previous career</button>':''}</div><input type="file" accept=".json,application/json" data-career-import hidden></section>`}
function downloadCareer(save,suffix=''){const json=JSON.stringify(createBackup(save,APP_VERSION)),blob=new Blob([json],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Clubline-${save.career.clubId}-${save.career.date}${suffix}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportCareer(previous=false){try{if(!previous&&career&&!save())return toast('Could not save the latest career. Try again after freeing storage.');const raw=localStorage.getItem(previous?'clubline-before-restore':SAVE_KEY);if(!raw)return toast('No saved career to export.');downloadCareer(decodeCareer(raw),previous?'-previous':'');toast('Career backup downloaded.')}catch{toast('Could not download this career backup.')}}
async function readCareerFile(input){const file=input.files?.[0];input.value='';if(!file)return;try{if(file.size>32*1024*1024)throw Error('This backup is too large.');pendingRestore=parseBackup(await file.text(),originalLeague,Object.keys(FORMATIONS),STYLES);render()}catch(error){pendingRestore=null;toast(error.message||'This is not a compatible Clubline backup.')}}
function restorePreview(){if(!pendingRestore)return '';const c=pendingRestore.career;return `<div class="overlay restore-preview" role="dialog" aria-modal="true" aria-label="Restore career"><div class="modal"><h2>Restore this career?</h2><p><b>${html(c.names?.[c.clubId]||club(c.clubId)?.name)}</b> · Season ${c.season||1}</p><p>${fmtDate(c.date)} · Balance ${fmtMoney(c.balance)}</p><p>This replaces the current career on this device. A copy of your previous career will remain available to download in Options. Music, FX and notification settings are retained.</p>${pendingRestore.match?.phase==='live'?'<p>Your live match will be restored paused.</p>':''}<div class="modal-actions"><button class="btn primary" data-action="backup-confirm">Restore career</button><button class="btn" data-action="backup-cancel">Cancel</button></div></div></div>`}
function restoreCareer(){if(!pendingRestore)return;const incoming=structuredClone(pendingRestore),priorCareer=career,priorSource=source,priorMatch=match;let old,previous;restoreMatchControl(incoming.match);try{old=localStorage.getItem(SAVE_KEY);previous=localStorage.getItem('clubline-before-restore');if(old)localStorage.setItem('clubline-before-restore',old);localStorage.setItem(SAVE_KEY,encodeCareer(incoming));if(!load())throw Error('Could not load this career.');pendingRestore=null;navOpen=false;focusMode=false;noticesOpen=false;titleOptionsOpen=false;transferReview=null;instructionPlayer=null;selectedPlayer=null;selectedSlot=null;clearInterval(timer);clearTimeout(autoResumeTimer);rotationScroll.clear();view='career';save();render();toast('Career restored.')}catch{career=priorCareer;source=priorSource;match=priorMatch;try{if(old!==undefined){if(old)localStorage.setItem(SAVE_KEY,old);else localStorage.removeItem(SAVE_KEY);if(previous)localStorage.setItem('clubline-before-restore',previous);else localStorage.removeItem('clubline-before-restore');if(old)load()}}catch{}pendingRestore=null;render();toast('Restore failed. Your previous save has been retained.')}}
function titleView(){const saved=hasSave();return `<div class="app-shell title-screen artwork-title"><div class="cover-haze" aria-hidden="true"></div><div class="cover-frame"><picture class="cover-picture"><source media="(orientation:portrait)" srcset="assets/clubline-99-cover-mobile.webp?v=${APP_VERSION}"><img class="cover-art" src="assets/clubline-99-cover.webp?v=${APP_VERSION}" alt="Clubline 99: retro football club management artwork"></picture><img class="cover-logo" src="assets/clubline-logo.png?v=1.74.0" alt="CLUBLINE 99"><nav class="cover-menu" aria-label="Main menu"><span class="cover-menu-heading">Your club. Your call.</span> ${saved?'<button class="btn primary" data-action="continue">Continue career</button>':''}
  <button class="btn ${saved?'':'primary'}" data-action="new-game">New career</button><button class="btn" data-action="title-options">Options</button><button class="btn" data-action="check-update" ${checkingUpdate?'disabled':''}>${checkingUpdate?'Checking…':'Updates'}</button>${availableVersion?'<button class="btn primary" data-action="load-update">Load update</button>':''}<div class="start-audio" data-audio-controls><label><input type="checkbox" data-audio-setting="musicMuted" ${audioState().musicMuted?'checked':''}> Music off</label><label><input type="checkbox" data-audio-setting="effectsMuted" ${audioState().effectsMuted?'checked':''}> FX off</label></div><span class="cover-build">v${APP_VERSION}</span>${updateMessage?`<p class="cover-update-status" role="status">${html(updateMessage)}</p>`:''}</nav></div>${titleOptionsOpen?`<div class="overlay title-options-overlay" role="dialog" aria-modal="true" aria-label="Options"><div class="modal"><div class="modal-head"><h2>Options</h2><button class="btn slim" data-action="close-title-options">Close ×</button></div>${audioControls()}<club-screen-awake></club-screen-awake>${notificationOptions()}${backupControls()}${gettingStarted()}${leagueRules()}<a class="btn lab-shortcut" href="match-lab.html?v=1.260.0">Developer · Match test</a></div></div>`:''}${restorePreview()}</div>`}
async function checkForUpdates(){
 if(checkingUpdate)return;
 checkingUpdate=true;updateMessage='';availableVersion=null;render();
 try{
  const response=await fetch(`./version.json?check=${Date.now()}`,{cache:'no-store'});
  if(!response.ok)throw new Error('Version unavailable');
  const data=await response.json();
  if(!/^\d+\.\d+\.\d+$/.test(data.version))throw new Error('Invalid version');
  const current=APP_VERSION.split('.').map(Number),remote=data.version.split('.').map(Number);
  const newer=remote.some((n,i)=>n>current[i]&&remote.slice(0,i).every((v,j)=>v===current[j]));
  if(newer){availableVersion=data.version;updateMessage=`Clubline v${data.version} is ready.`}
  else updateMessage=`You're up to date (v${APP_VERSION}).`;
 }catch{updateMessage="Couldn't check for updates. Try again when online."}
 checkingUpdate=false;if(view==='title')render();
}
function countryPicker(){return `<div class="app-shell mode-screen"><header class="topbar">${logo(true)}<button class="btn ghost" data-action="back-title">← Main menu</button></header><main class="mode-options glass"><span class="eyebrow">Choose your country</span><h1>Where will you manage?</h1>${[['england','England','gb-eng','3 divisions · 68 clubs'],['scotland','Scotland','gb-sct','2 divisions · 20 clubs']].map(([id,name,flag,detail])=>`<button class="mode-card country-card" data-action="setup-country" data-country="${id}"><img src="assets/flags/${flag}.svg" alt="${name} flag"><b>${name}</b><span>${detail}</span></button>`).join('')}</main></div>`;}
function setupView(){
 if(!setup.country)return countryPicker();
 const c=club(setup.clubId),name=setup.names[c.id]||c.name,col=fixedSurroundings(c.id)?.seatColour||c.colour;
 return `<div class="app-shell artwork-setup" style="--club:${col}"><div class="setup-cover-art" aria-hidden="true"></div><div class="shell-content"><header class="topbar">${logo(true)}<button class="btn ghost" data-action="back-title">← Back</button></header><div class="setup-layout"><div class="glass setup-card" data-rotation-scroll="setup-clubs"><span class="eyebrow">01 / Choose your club</span><h2>${divisionInfo(setup.division||startingDivision(setup.clubId)).name}</h2><button class="btn slim ghost country-back" data-action="change-country"><img src="assets/flags/${setup.country==='scotland'?'gb-sct':'gb-eng'}.svg" alt=""> ${setup.country==='scotland'?'Scotland':'England'} · Change country</button>${divisionPicker(setup.division||startingDivision(setup.clubId),true)}<p class="compact-note">Swipe left or right to browse clubs.</p>${clubSelectionTable()}</div><div class="glass setup-detail" data-rotation-scroll="setup-details"><span class="eyebrow">02 / Make it yours</span><h2>${html(name)}</h2><div class="period-kit-selection">${[0,1,2].map((k)=>`<figure><img src="assets/kits/kit-${c.kitIndex}-${k}.svg" alt="${['Home','Away','Goalkeeper'][k]} kit"><figcaption>${['Home','Away','GK'][k]}</figcaption></figure>`).join('')}</div><div class="stat-pair"><div class="stat-block"><small>Attack</small><strong>${c.attack}</strong></div><div class="stat-block"><small>Defence</small><strong>${c.defence}</strong></div><div class="stat-block"><small>Seats</small><strong>${(c.capacity/1000).toFixed(0)}k</strong></div></div>${selectionTopPlayers(c.id)}<div class="detail-row"><span>Starting style</span><b>${html(c.style)}</b></div><div class="detail-row"><span>Home ground</span><b>${html(c.ground)}</b></div><div class="detail-row"><span>Opening club cash</span><b>${fmtMoney(c.budget)}</b></div><div class="detail-row"><span>Training facilities</span>${stars(c.facilities,'Training facilities')}</div><div class="detail-row"><span>Youth programme</span>${stars(c.youth,'Youth programme')}</div>${managerSetupFields()}<p class="compact-note"><b>Training:</b> ${html(c.trainingNote||'Period assessment estimated.')}<br><b>Youth:</b> ${html(c.youthNote||'Period assessment estimated.')} Ratings are game assessments for 1998–99.</p><p class="compact-note">1998–99 estimates. Cash also covers wages and running costs.</p><label class="field">Your club name<input id="clubRename" maxlength="32" value="${html(name)}"></label><button class="btn slim" data-action="rename-all">${setup.showNames?'Hide division names':'Rename any club'}</button>${setup.showNames?`<div class="list" style="max-height:150px;overflow:auto;margin-top:9px">${setupClubsAlphabetically().map(x=>`<label class="field" style="margin:3px 0">${html(x.name)}<input data-rename="${x.id}" maxlength="32" value="${html(setup.names[x.id]||x.name)}"></label>`).join('')}</div>`:''}<div class="setup-ground-preview" aria-label="Preview of selected home ground">${sceneSvg({...c,colour:col},setup.site,false,false,true)}<span>${html(c.ground)} · ${c.capacity.toLocaleString('en-GB')} seats</span></div><div class="setup-footer"><button class="btn club arrow" data-action="start-season">Start season</button></div></div></div></div></div>`;
}

function clubFixtures(){return career.schedule.flatMap(r=>r.fixtures.filter(f=>f.home===career.clubId||f.away===career.clubId).map(f=>({...f,date:r.date})))}
function topbar(){const next=nextFixture(),rank=standings().findIndex(t=>t.id===career.clubId)+1;return `<header class="topbar career-topbar"><button class="brand-home" data-action="menu" aria-label="Clubline 99 main menu">${logo(true)}</button><div class="league-rank">${ownDivisionName()} <b>#${rank} / ${divisionClubs(career,source).length}</b></div><button data-action="open-calendar" aria-label="Open calendar and advance time" class="top-pill date-pill ${Date.now()<dateFlashUntil?'date-flash':''}"><small>Calendar / time</small><b><span class="header-full">${fmtDate(career.date)} · ${career.time}</span><span class="header-short">${new Date(career.date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short'})} · ${career.time}</span></b></button><button class="top-pill" data-action="${isStreamlined()?'stream-budget':'route'}" data-section="finances" data-sub="lineup"><small>Club balance</small><b class="money"><span class="header-full">${fmtMoney(career.balance)}</span><span class="header-short">${Math.abs(career.balance)>=1000000?'£'+(career.balance/1000000).toFixed(2)+'m':fmtMoney(career.balance)}</span></b></button><button class="top-pill next-match-pill" data-action="opponent"><small>Fixtures ⓘ</small><b>${next?`${next.home===career.clubId?'H':'A'} ${next.kickoff||'15:00'} · ${html(clubName(opposition(next,career.clubId)))}`:'Season complete'}</b></button><button class="settings-shortcut" data-action="open-settings" aria-label="Options and help">⚙</button><button class="header-toggle" data-action="header-details" aria-expanded="${headerOpen}" aria-label="${headerOpen?'Collapse':'Expand'} club information">${headerOpen?'Less':'Info'} ▾</button></header>`}
function opponentPanel(){if(!opponentOpen)return '';const list=clubFixtures(),nextIndex=list.findIndex(f=>f.homeGoals===null),current=nextIndex<0?list.length-1:nextIndex,at=fixtureCursor??current,f=list[at],id=opposition(f,career.clubId),c=club(id),results=allResults().filter(x=>x.home===id||x.away===id).slice(-5).reverse(),past=f.homeGoals!==null;return `<div class="overlay" role="dialog" aria-modal="true" aria-label="Season fixture"><div class="modal opponent-modal"><button class="panel-close" data-action="close-opponent" aria-label="Close fixture details">×</button><span class="eyebrow">Fixture ${at+1} of ${list.length} · ${past?'Played':f.date===career.date?'Today':'Upcoming'} / ${f.home===career.clubId?'Home':'Away'}</span><h2>${html(clubName(id))}</h2><p>${fmtDate(f.date)} · ${f.kickoff||'15:00'} · ${html(c.ground)}</p><div class="fixture-switch"><button class="btn slim" data-action="fixture-step" data-step="-1" ${at===0?'disabled':''}>← Previous</button><strong>${past?`${html(clubName(f.home))} ${f.homeGoals}–${f.awayGoals} ${html(clubName(f.away))}`:'vs '+html(clubName(id))}</strong><button class="btn slim" data-action="fixture-step" data-step="1" ${at===list.length-1?'disabled':''}>Next →</button></div><button class="btn slim" data-action="browse-club" data-club="${id}">Scout club / squad →</button>${past?`<button class="btn primary" data-action="open-report" data-index="${at}">View match report</button>`:`<div class="opponent-stats"><div><small>Attack</small><b>${c.attack}</b></div><div><small>Defence</small><b>${c.defence}</b></div><div><small>Style</small><b>${html(c.style)}</b></div><div><small>Ground</small><b>${c.capacity.toLocaleString('en-GB')} seats</b></div></div><h3>Recent results</h3><div class="list">${results.map(x=>`<div class="row"><span>${html(clubName(x.home))} ${x.homeGoals}–${x.awayGoals} ${html(clubName(x.away))}</span><small>${fmtDate(x.date)}</small></div>`).join('')||'<p class="muted">No matches played yet.</p>'}</div>`}<button class="btn slim" data-action="close-opponent">Close</button></div></div>`}
function reportHistoryPanel(){if(reportIndex===null&&!archivedReport)return '';const f=clubFixtures()[reportIndex],r=archivedReport||career.reports.find(x=>x.date===f?.date);if(!r)return '';return `<div class="overlay history-overlay" role="dialog" aria-modal="true" aria-label="Previous match report"><div class="modal history-modal"><button class="panel-close" data-action="close-history" aria-label="Close match report">×</button><span class="eyebrow">Match report / ${fmtDate(r.date)}</span><div class="scoreline"><span>${html(clubName(r.homeId||(r.home?career.clubId:r.opponent)))}</span><strong>${r.home?r.us:r.them} – ${r.home?r.them:r.us}</strong><span>${html(clubName(r.awayId||(r.home?r.opponent:career.clubId)))}</span></div>${reportScoreEvents(r)}${reportHeadline(r)}${matchQuickSummary(r,true)}<details class="report-details"><summary>Statistics, finances & player ratings</summary>${reportStatistics(r)}<p>${r.home?'Home · '+html(myClub().ground):'Away'} · Attendance ${r.attendance?r.attendance.toLocaleString('en-GB'):'—'} · Tickets ${fmtMoney(r.tickets)} · Food & drink ${fmtMoney(r.concessions)} · Club shop ${fmtMoney(r.shop)} · Operational costs ${fmtMoney(r.operating||0)} · Net income ${fmtMoney(r.income)}</p><div class="match-columns"><div><h3>Player ratings</h3><div class="report-list list">${r.performances.slice().sort((a,b)=>b.rating-a.rating).map(x=>`<div class="row"><span>${html(player(x.id)?.name)}<small style="display:block">${x.minutes} min · ${x.goals||0} goals · ${x.assists||0} assists · Condition ${x.fitness}%${x.injuryDays?' · Injured':''}</small></span><b>${x.rating}</b></div>`).join('')}</div></div><div><h3>Key moments</h3><div class="commentary paused">${r.events.filter(keyReportMoment).map(e=>`<div class="comment ${e.type}">${clockLabel(e.minute)} ${html(e.text)}</div>`).join('')||'A quiet game.'}</div></div></div></details></div></div>`}
function tickerItems(){const week=addDays(career.date,-7),since=addDays(career.date,-3);const recent=career.news.filter(n=>n.date<=career.date&&n.date>=week&&!['wages','commercial','training'].includes(n.kind)&&(!['club-milestone','former-player'].includes(n.kind)||notifyEnabled('club-history'))).slice(-25).reverse();const f=nextFixture();if(f){const id=opposition(f,career.clubId),missing=squadPlayers(id).filter(p=>playerState(p.id).injuryDays||playerState(p.id).suspensionMatches);if(missing.length)recent.unshift({text:`Opponent watch: ${clubName(id)} · ${missing.slice(0,3).map(p=>p.name+' — '+clubAvailability(p.id)).join('; ')}. Availability may change before kick-off.`,clubId:id});}const rows=allResults().filter(f=>f.date>=since).slice(-8);for(const f of rows){const cup=!['premier','first','second','friendly'].includes(f.competition),upset=cup&&((f.homeGoals>f.awayGoals&&newsClubStrength(f.home)<newsClubStrength(f.away)-8)||(f.awayGoals>f.homeGoals&&newsClubStrength(f.away)<newsClubStrength(f.home)-8));recent.push({text:`${cup&&upset?'Cup upset: ':''}${clubName(f.home)} ${f.homeGoals}–${f.awayGoals} ${clubName(f.away)}`,important:cup&&(upset||f.winner)||lateSeasonRivalResult(f),action:f.competition});}if(!recent.length)recent.push({text:f?`Next fixture: ${clubName(f.home)} v ${clubName(f.away)} · ${fmtDate(f.date)}`:'Season complete · Open Home to begin the next season.'});return recent;}
function resultsTicker(){return `<div class="results-ticker" aria-label="Clubline live news"><span class="ticker-label">CLUBLINE LIVE</span><div class="ticker-window"><span data-ticker-text></span></div></div>`;}
function syncNewsTicker(){const el=document.querySelector('[data-ticker-text]');if(!el)return;const items=tickerItems();if(!tickerState.item)tickerState.item=items[tickerIndex%items.length];const n=tickerState.item;el.innerHTML=(n.important?'<b class="breaking-news">BREAKING NEWS · </b>':'')+html(n.text);const start=el.parentElement.clientWidth,end=-el.scrollWidth,duration=(start-end)/38*1000;const animation=el.animate([{transform:`translateX(${start}px)`},{transform:`translateX(${end}px)`}],{duration,iterations:1,easing:'linear'});animation.currentTime=Math.min(tickerState.elapsed,duration-1);tickerState.animation=animation;animation.onfinish=()=>{tickerIndex++;tickerState={item:null,elapsed:0,animation:null};syncNewsTicker();};}


function selectionTopPlayers(id){return `<section class="selection-top-players" aria-label="Three highest-rated players"><h3>Top 3 players</h3>${topClubPlayers(source,id).map(p=>`<div class="selection-star" data-player="${p.id}"><span><b>${namedPlayer(p)}</b><small>${html(p.primary)}</small></span><strong>${p.overall}<small>OVR</small></strong></div>`).join('')}</section>`}
function ownerWelcomeLinks(){const visited=career.ui.ownerWelcome?.visited||[];return `<div class="welcome-stops">${WELCOME_STOPS.map(stop=>`<button class="welcome-stop ${visited.includes(stop.id)?'viewed':''}" data-action="welcome-stop" data-stop="${stop.id}"><span><b>${html(stop.label)}</b><small>${html(stop.note)}</small></span><em>${visited.includes(stop.id)?'Viewed ✓':'Open →'}</em></button>`).join('')}</div>`}
function ownerWelcomeCard(){if(career.ui.ownerWelcome?.dismissed)return '';return `<section class="owner-welcome-card"><div><h3>A note from the chairperson</h3><p>Your first few days at ${html(clubName(career.clubId))}: ${(career.ui.ownerWelcome?.visited||[]).length}/6 recommendations viewed.</p></div><button class="btn slim" data-action="owner-welcome">Read welcome →</button></section>`}
function ownerWelcomeOverlay(){
 if(!career.ui.ownerWelcome?.open||match)return '';
 return career.ui.ownerWelcome.stage==='briefing'?seasonWelcomeBriefing():ownerWelcomeLetter();
}
function ownerWelcomeLetter(){
 const c=myClub(),name=clubName(career.clubId),o=clubWageOutlook(career,source);
 return `<div class="overlay owner-welcome-overlay" role="dialog" aria-modal="true" aria-labelledby="owner-welcome-heading"><article class="modal owner-letter" style="--letter-club:${html(c.colour)}"><header class="letter-heading"><div><span class="letter-office">Office of the Chairperson</span><h2>${html(name)}</h2><p>${html(c.ground)} · ${html(c.town||'')}</p></div><span class="letter-monogram" aria-hidden="true">${html(name.split(/\s+/).slice(0,3).map(x=>x[0]).join(''))}</span></header><div class="letter-date">${fmtDate(career.seasonStart||career.date)}</div><h3 id="owner-welcome-heading">Dear ${html(career.managerProfile?.firstName||'boss')},</h3><p>Welcome to ${html(name)}. On behalf of the board, I’m delighted to entrust you with the team. There’s a proud club here, and we’re looking forward to seeing what you can achieve.</p><p>Our aim this season is a top ${career.expectations.targetPosition} finish, while keeping the club’s finances healthy. You begin with ${fmtMoney(career.balance)} in the bank and a weekly wage planning allowance of ${fmtMoney(o.weeklyAllowance)}.</p><p>${isStreamlined()?'Your assistant will take care of the routine work, leaving you to shape the team and make the big decisions.':'Take time to meet your players, work with your staff and decide how you want us to play.'} Your season briefing is waiting on the next page.</p><p>Good luck for the season. We’re all behind you.</p><footer class="letter-signoff"><div><span>Yours sincerely,</span><svg class="owner-signature" viewBox="0 0 210 65" role="img" aria-label="Fictional chairperson signature"><path d="M9 45 C43 4 58 7 42 33 C23 61 17 59 37 38 C66 12 77 14 62 40 C54 54 59 56 70 37 C78 22 82 29 79 39 C79 47 92 24 92 35 C88 58 108 16 107 37 C109 47 119 21 121 35 C127 40 136 30 141 32 M103 53 C137 47 167 47 198 46 M151 40 C174 8 193 3 177 22 C160 43 146 54 160 43 C182 25 187 30 181 39 C185 43 194 34 201 35" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><strong>The Chairperson</strong><small>${html(name)}</small></div><figure class="letter-shirt"><span class="period-shirt"><img src="${kitAsset(career.clubId)}" alt="${html(name)} home shirt"><b>1</b></span><figcaption>Your club. Your season.</figcaption></figure></footer><div class="letter-actions"><button class="btn primary" data-action="welcome-briefing">Let’s get started →</button><button class="btn ghost" data-action="close-owner-welcome">Read later</button></div></article></div>`;
}
function seasonWelcomeBriefing(){
 const next=nextFixture(),o=clubWageOutlook(career,source);
 return `<div class="overlay owner-welcome-overlay" role="dialog" aria-modal="true" aria-labelledby="season-briefing-heading"><article class="modal season-welcome-briefing"><span class="eyebrow">${isStreamlined()?'Streamlined':'In-depth'} management · Season ${career.season}</span><h2 id="season-briefing-heading">Your season at ${html(clubName(career.clubId))}</h2>${competitionSummary()}<section class="welcome-season-facts"><h3>Board expectations</h3><p>Finish in the top <b>${career.expectations.targetPosition}</b> and keep a positive club balance.</p><p>Club balance <b>${fmtMoney(career.balance)}</b> · Weekly wage planning allowance <b>${fmtMoney(o.weeklyAllowance)}</b>.</p><h3>First upcoming fixture</h3><p>${next?html(clubName(opposition(next,career.clubId)))+' · '+fmtDate(next.date)+' · '+(next.kickoff||'15:00')+' · '+(next.neutral?'Neutral':next.home===career.clubId?'Home':'Away')+'<br>'+html(calendarCompetitionName(next)):'Your fixture schedule will appear here when available.'}</p></section>${isStreamlined()?'<details class="cl-help"><summary>Assistant duties</summary><p class="compact-note">Your assistant handles training, scouting reports and routine renewals within a 10% wage increase and four-payroll reserve. Bigger renewals, transfers and upgrades come to you. Optional friendly and club event proposals are omitted.</p></details>':'<details class="welcome-guidance"><summary>Recommended first checks · optional</summary>'+ownerWelcomeLinks()+'</details>'}<div class="welcome-briefing-actions"><button class="btn" data-action="welcome-stop" data-stop="squad">Review squad →</button><button class="btn" data-action="welcome-stop" data-stop="lineup">Pick team →</button><button class="btn primary" data-action="close-owner-welcome">Club →</button><button class="btn ghost" data-action="welcome-letter">← Owner’s letter</button></div><p class="compact-note">Reopen this briefing in Options.</p></article></div>`;
}
function openWelcomeStop(id){const stop=WELCOME_STOPS.find(x=>x.id===id);if(!stop||match)return;career.ui.ownerWelcome??={open:false,visited:[]};career.ui.ownerWelcome.open=false;career.ui.ownerWelcome.returnTo=true;career.ui.ownerWelcome.visited=[...new Set([...(career.ui.ownerWelcome.visited||[]),id])];careerPanelOpen=true;navOpen=false;noticesOpen=false;renewalPlayer=null;instructionPlayer=null;section=stop.section;sub=stop.sub;if(id==='preseason'){calendarMonth=career.date.slice(0,7);calendarDay=career.date}save();render();if(id==='expectations'){const card=root.querySelector('.season-expectations');if(card){card.open=true;card.scrollIntoView({block:'nearest'})}}}
function wagePlanningPanel(){const o=clubWageOutlook(career,source);return `<section class="wage-planning" aria-label="Season wage planning"><h3>Season ${career.season} wage planning</h3><div class="wage-plan-grid"><div><small>Current payroll / week</small><b data-weekly-payroll>${fmtMoney(o.weekly)}</b></div><div><small>Allowance / week</small><b data-weekly-allowance>${fmtMoney(o.weeklyAllowance)}</b></div><div><small>${o.headroom>=0?'Headroom / week':'Above allowance / week'}</small><b class="${o.headroom<0?'contract-warning':''}">${fmtMoney(Math.abs(o.headroom))}</b></div><div><small>Remaining-season wages</small><b>${fmtMoney(o.projected)}</b></div></div><p>${o.weeks} future Monday payment${o.weeks===1?'':'s'} through 30 June ${o.end.slice(0,4)}, assuming current wage obligations and loan shares stay unchanged. Remaining allowance: ${fmtMoney(o.remainingAllowance)}.</p><p class="compact-note">Includes your agreed loan wage shares and wages for senior players awaiting registration. This projection holds today’s squad and loan shares fixed; returns, transfers, promotions and renewals can change later payments.</p><details><summary>How the allowance is set</summary><p>Advisory, with no hard limit: 10% above the payroll when this season’s allowance was set, rounded up to £100 per week. It stays fixed until the next season. Full-season planning allowance: ${fmtMoney(o.seasonAllowance)} across ${o.seasonWeeks} Monday payments. ${o.setOn!==o.seasonStart?'This existing career’s allowance was first set on '+fmtDate(o.setOn)+'. ':''}Wages continue in the off-season; this forecast covers payments through 30 June only. This is a spending guide, not extra money in the bank.</p></details></section>`}
function formationComparison(){if(!match)return '';const opponent=opposition(match,career.clubId);const team=(id,shape,lineup)=>({name:clubName(id),shape,rows:FORMATIONS[shape],lineup,kit:kitAsset(id,false,id===match.away),keeperKit:kitAsset(id,true),players:Object.fromEntries(lineup.filter(Boolean).map(pid=>{const p=player(pid);return [pid,{name:p.name,number:p.number,rating:id===career.clubId?String(p.overall):scoutRating(p,id)}]}))});const own=team(career.clubId,career.formation,career.lineup),other=team(opponent,clubShape(opponent),bestLineup(opponent,clubShape(opponent)).lineup);const roster=(t,known)=>`<details class="comparison-roster"><summary>${known?'Your selected':'Their projected'} XI · ${html(t.shape)}</summary><ol>${slotsFor(t.shape).map((role,i)=>{const p=t.players[t.lineup[i]];return `<li><span>${role} · ${html(p?.name||'Vacant')}</span><b>${p?html(p.rating):'—'}${known?'':' est.'}</b></li>`}).join('')}</ol></details>`;return `<section class="formation-comparison"><h3>Formation comparison</h3><p><b>${html(other.name)} · ${other.shape}</b><br>Projected XI · ${SCOUT_LEVELS[career.scoutingFunding||0].name} scouting</p>${formationPitch(own,other)}<p><b>${html(own.name)} · ${own.shape}</b><br>Your selected XI</p><small>Shirt number · match role</small><div class="comparison-rosters">${roster(own,true)}${roster(other,false)}</div></section>`}


function markClubLifeRead(){career.noticeRead=[...new Set([...(career.noticeRead||[]),...career.news.flatMap((n,i)=>['club-story','stadium-booking'].includes(n.kind)?['life-news:'+i]:[])])];}
function clubLifeSummary(){const life=initialiseClubLife(career),today=activeStadiumEvent(career),count=life.stories.filter(s=>s.status==='pending').length+life.bookings.filter(b=>b.status==='offered').length;return `<section class="club-life-summary"><div><h3>Life at the club</h3><p>Club morale ${life.morale}/100 · Community goodwill ${life.supporters}/100</p><small>${today?html(today.title)+' today':count?count+' proposal'+(count===1?'':'s')+' to review':'No club decisions waiting.'}</small></div><button class="btn slim" data-action="open-club-events">Events →</button>${today?'<button class="btn slim ghost" data-action="view-event-stadium">See today’s event →</button>':''}</section>`}
function effectDescription(e,playerName){const parts=[];if(e.cash)parts.push((e.cash>0?'+':'−')+fmtMoney(Math.abs(e.cash)));for(const [key,label]of [['clubMorale','club morale'],['supporters','community goodwill'],['squadHappiness','squad happiness'],['playerHappiness',playerName?playerName+' happiness':'player happiness'],['condition','healthy squad condition']])if(e[key])parts.push(label+' '+(e[key]>0?'+':'')+e[key]);return parts.join(' · ')||'No direct change';}
function actualEffects(e){if(!e)return '';const summary=effectDescription(e),parts=summary==='No direct change'&&e.players?.length?[]:[summary];const mood=e.players?.filter(p=>p.happiness),fitness=e.players?.filter(p=>p.condition);if(mood?.length)parts.push(mood.length===1?mood[0].name+' happiness '+(mood[0].happiness>0?'+':'')+mood[0].happiness:mood.length+' players with happiness changes');if(fitness?.length)parts.push(fitness.length+' player'+(fitness.length===1?'':'s')+' with condition changes');return `<p class="event-effect">${html(parts.join(' · '))}</p>${e.players?.length?`<details><summary>Player effects</summary>${e.players.map(p=>`<p>${html(p.name)}${p.happiness?' · Happiness '+(p.happiness>0?'+':'')+p.happiness:''}${p.condition?' · Condition '+(p.condition>0?'+':'')+p.condition:''}</p>`).join('')}</details>`:''}`}
function storyCard(story){const def=CLUB_STORIES.find(s=>s.id===story.definition);return `<article class="club-event-card story-card" data-story="${story.id}"><span class="eyebrow">${fmtDate(story.date)} / ${story.status==='pending'?'Decision required':'Club story'}</span><h3>${html(story.title)}</h3><p>${html(story.text)}</p>${story.status==='pending'?`<p class="compact-note">Reply by ${fmtDate(story.deadline)}. If unanswered, the matter is deferred without extra spending.</p><div class="story-choices">${def.choices.map(o=>`<button class="event-choice" data-action="story-choice" data-id="${story.id}" data-choice="${o.id}" ${match||((o.effects.cash||0)<0&&career.balance<-(o.effects.cash||0))?'disabled':''}><b>${html(o.label)}</b><small>${html(effectDescription(o.effects,story.playerName))}</small></button>`).join('')}</div>`:`<p><b>${story.expired?'Deferred':'Outcome'}:</b> ${html(story.result)}</p>${actualEffects(story.effects)}`}</article>`}
function bookingCard(b){const window=bookingWindow(b),type=BOOKING_TYPES.find(t=>t.id===b.type),conflict=b.status==='offered'?bookingConflict(career,b):null;return `<article class="club-event-card booking-card" data-booking="${b.id}"><span class="eyebrow">${fmtDate(b.date)} / ${html(b.status)}</span><h3>${html(b.title)}</h3><p>${type.setup} setup day${type.setup===1?'':'s'} · ${type.recovery} recovery day${type.recovery===1?'':'s'}. Ground reserved ${fmtDate(window.start)}–${fmtDate(window.end)}.</p><div class="event-money"><div><small>${b.actual?'Actual':'Expected'} visitors</small><b>${(b.actual||b.estimate).attendance.toLocaleString('en-GB')}</b></div><div><small>Gross income</small><b>${fmtMoney((b.actual||b.estimate).gross)}</b></div><div><small>Operating costs</small><b>${fmtMoney((b.actual||b.estimate).cost)}</b></div><div><small>${b.actual?'Actual':'Estimated'} net</small><b>${fmtMoney((b.actual||b.estimate).net)}</b></div></div>${b.status==='offered'?`<p class="compact-note">Reply by ${fmtDate(b.deadline)}. Estimates can vary; no fee is charged on acceptance. Income and costs settle on the event date. Keep ${fmtMoney(b.estimate.cost)} available for operations.</p><p class="compact-note">${html(conflict||'No home fixtures, other bookings or current construction conflict with these reserved days.')}</p><div class="hero-actions"><button class="btn primary slim" data-action="booking-response" data-id="${b.id}" data-accept="true" ${match||conflict||career.balance<b.estimate.cost?'disabled':''}>Accept booking</button><button class="btn slim" data-action="booking-response" data-id="${b.id}" data-accept="false" ${match?'disabled':''}>Decline</button></div>`:b.status==='accepted'?`<p class="compact-note">Accepted. Setup and recovery days are protected from new home friendlies and construction.</p>${career.date<window.start?`<button class="btn slim ghost" data-action="cancel-booking" data-id="${b.id}">Cancel before setup</button>`:''}`:`<p>${html(b.result||'This proposal was '+b.status+'. No event income or costs charged.')}</p>${b.actual?`<p class="compact-note">Estimated net ${fmtMoney(b.estimate.net)} → actual ${fmtMoney(b.actual.net)}.</p>${actualEffects(b.effects)}`:''}`}${b.date===career.date&&['accepted','completed'].includes(b.status)?'<button class="btn slim" data-action="view-event-stadium">View event at the ground →</button>':''}</article>`}
function clubEventsSection(){const life=initialiseClubLife(career),stories=life.stories.filter(s=>s.status==='pending'),bookings=life.bookings.filter(b=>['offered','accepted'].includes(b.status)),pastBookings=life.bookings.filter(b=>!['offered','accepted'].includes(b.status)),pastStories=life.stories.filter(s=>s.status==='resolved');return `<section class="club-events"><h2>Club life & stadium events</h2><p class="compact-note">Occasional stories and bookings as the season moves on. Club morale: ${life.morale}/100; community goodwill: ${life.supporters}/100. Player happiness and condition effects use the squad’s existing values.</p><details class="event-morale-guide"><summary>How morale and goodwill affect the club</summary><p class="compact-note">Morale affects match performance. Goodwill affects fan confidence.</p></details><h3>Decisions & bookings</h3><div class="club-events-grid">${stories.map(storyCard).join('')}${bookings.map(bookingCard).join('')||(!stories.length?'<p>No proposals pending.</p>':'')}</div><h3>Recent outcomes</h3><div class="club-events-grid">${pastBookings.slice(-3).reverse().map(bookingCard).join('')}${pastStories.slice(-3).reverse().map(storyCard).join('')||(!pastBookings.length?'<p>No event reports yet.</p>':'')}</div>${pastBookings.length>3||pastStories.length>3?`<details><summary>Earlier club stories & bookings</summary><div class="club-events-grid">${pastBookings.slice(0,-3).reverse().map(bookingCard).join('')}${pastStories.slice(0,-3).reverse().map(storyCard).join('')}</div></details>`:''}</section>`}
function settleClubLifeOffSeason(newStart){const original=career.date;for(let date=addDays(original,1);date<newStart;date=addDays(date,1)){career.date=date;advanceClubLife(career,source,{generate:false})}career.date=original;}

function homeHub(){const latest=career.reports.at(-1);return `${ownerWelcomeCard()}${boardHub()}${squadPlanningPanel(true)}${leagueSituationPanel()}${seasonReviewCard()}${routeCard('Match-week planner','organiser','week-plan')}${routeCard('League newsroom','organiser','news')}${routeCard('Season stories','organiser','stories')}${routeCard('Club records & history','organiser','club-history')}${routeCard('Season review archive','organiser','season-review')}<button class="btn slim ghost" data-action="open-league-cup">League Cup · draws and results →</button><button class="btn slim ghost" data-action="open-fa-cup">FA Cup · draws and results →</button><button class="btn slim ghost" data-action="open-champions-league">Champions League · groups and results →</button><button class="btn slim ghost" data-action="open-uefa-cup">UEFA Cup · draws and results →</button>${managerChecklist()}${clubLifeSummary()}${friendlyInvitationsPanel()}<div class="hub-columns"><div class="hub-news" data-rotation-scroll="hub-news"><h3>${latest?`${latest.kind==='cup'&&latest.winner?(latest.winner===career.clubId?'Cup progress':'Cup exit'):latest.us>latest.them?'Victory':latest.us<latest.them?'Defeat':latest.kind==='cup'?'Cup draw':'A point'} against ${html(clubName(latest.opponent))}`:'A new season begins'}</h3>${latest?`<p>${latest.kind==='cup'?cupName(latest.competition)+' · ':latest.friendly?'Friendly · ':''}${latest.us}–${latest.them} · ${latest.home?'Home':'Away'}</p><button class="btn slim ghost" data-action="news-report" data-date="${latest.date}">Full match report →</button>`:''}<h3>Your club</h3><div class="list">${career.news.filter(isClubNews).slice(-8).reverse().map(n=>`<div class="row"><span>${html(n.text)}${newsAction(n)}</span><small>${fmtDate(n.date)}</small></div>`).join('')||'<p>Pick your opening XI.</p>'}</div><details><summary>Around the league</summary><div class="list">${career.news.filter(n=>!isClubNews(n)).slice(-8).reverse().map(n=>`<div class="row"><span>${html(n.text)}</span><small>${fmtDate(n.date)}</small></div>`).join('')||'<p>The season is about to begin.</p>'}</div></details></div><div class="hub-summary" data-rotation-scroll="hub-summary">${managementSummary()}${expectationsCard()}<details><summary>Youth and development</summary>${developmentHub(false)}</details><button class="btn slim ghost" data-action="open-guide">Getting started →</button>${!nextFixture()?(seasonReady(career)?'<button class="btn primary" data-action="new-season">Review season & begin next season</button>':'<p>Other competitions are still running. Advance to finish the season.</p>'):''}</div></div>`}

function leagueTableMarkup(before,id=divisionOf(career)){const table=standings(id),projectedCL=(id==='premier'||id==='scot-premier')?clQualified(career,source):[],projectedUC=(id==='premier'||id==='scot-premier')?ucQualified(career,source,Number(career.seasonStart.slice(0,4))+1,projectedCL):{clubs:[],routes:{}};return `<div class="table-wrap"><table class="league-table"><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>Pts</th></tr></thead><tbody>${table.map((t,i)=>{const old=before?.[t.id],movement=old===undefined?'':old>i+1?'<span class="rank-up" aria-label="Moved up">▲</span>':old<i+1?'<span class="rank-down" aria-label="Moved down">▼</span>':'';return `<tr class="${t.id===career.clubId?'mine':''} zone-${(id==='premier'||id==='scot-premier')&&projectedCL.includes(t.id)?'cl':(id==='premier'||id==='scot-premier')&&projectedUC.clubs.includes(t.id)&&projectedUC.routes[t.id].includes('League')||(id==='premier'||id==='scot-premier')&&projectedUC.clubs.includes(t.id)&&projectedUC.routes[t.id].includes('league')?'uc':tableZone(id,i)}"><td>${i+1} ${movement}</td><td><button class="club-table-link" data-action="browse-club" data-club="${t.id}">${html(clubName(t.id))}</button></td><td>${t.P}</td><td>${t.W}</td><td>${t.D}</td><td>${t.L}</td><td>${t.GF}</td><td>${t.GA}</td><td><b>${t.Pts}</b></td></tr>`}).join('')}</tbody></table></div>`}
function fixtureDayMarkup(date,results=false){
 const fixtures=dayFixtures(career,date),groups=new Map();
 for(const f of fixtures){const label=f.kind==='cup'?cupStage(f):f.friendly?'Friendlies':divisionInfo(f.competition).name+(f.kind==='playoff'?' · Playoffs':'');if(!groups.has(label))groups.set(label,[]);groups.get(label).push(f);}
 return [...groups].map(([label,fs])=>`<section class="matchday-group"><h3>${html(label)}</h3><div class="matchday-fixtures">${fs.sort((a,b)=>([a.home,a.away].includes(career.clubId)?-1:0)-([b.home,b.away].includes(career.clubId)?-1:0)||a.home.localeCompare(b.home)).map(f=>`<div class="day-fixture ${[f.home,f.away].includes(career.clubId)?'mine':''}"><span class="day-home">${html(clubName(f.home))}</span><b class="day-score">${results&&f.homeGoals!==null?f.homeGoals+'–'+f.awayGoals:html(f.kickoff||'15:00')}</b><span class="day-away">${html(clubName(f.away))}</span>${f.replay||f.neutral||results&&(f.winner||f.extraTime||f.penalties||f.replayRequired||f.decision==='away goals')?`<small>${f.replay?'Replay · ':''}${f.neutral?html(fixtureVenue(f,source,career,usableCapacity(career,myClub())).name)+' · ':''}${results&&f.extraTime?'After extra time · ':''}${results&&f.penalties?'Pens '+f.penalties.home+'–'+f.penalties.away+' · ':''}${results&&f.decision==='away goals'?'Away goals · ':''}${results&&f.replayRequired?'Replay '+fmtDate(f.replayDate):''}${results&&f.winner?'Through: '+html(clubName(f.winner)):''}</small>`:''}</div>`).join('')}</div></section>`).join('');
}
function matchdayTableContext(day){
 const fixtures=dayFixtures(career,day.date),own=fixtures.find(f=>[f.home,f.away].includes(career.clubId));
 if(own?.competition===CL_ID){const stage=career.championsLeague.stages[own.clStage];if(stage?.type==='groups')return {competition:CL_ID,stage,title:'Champions League · '+stage.name};return null;}
 if(own&&(own.friendly||own.kind!=='league'))return null;
 if(fixtures.some(f=>f.competition===divisionOf(career)&&f.kind==='league'))return {competition:divisionOf(career),title:ownDivisionName()+' table'};
 return null;
}
function clMatchdayTable(day,stage){
 const groups=[...stage.groups].sort((a,b)=>Number(b.clubs.includes(career.clubId))-Number(a.clubs.includes(career.clubId)));
 return groups.map(g=>`<section class="cl-group"><h3>Group ${html(g.name)}</h3><div class="table-wrap"><table class="league-table"><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${clGroupTable(career,g,stage.index).map((t,i)=>{const old=day.clTableBefore?.[t.id],movement=old===undefined?'':old>i+1?'<span class="rank-up" aria-label="Moved up">▲</span>':old<i+1?'<span class="rank-down" aria-label="Moved down">▼</span>':'';return `<tr class="${t.id===career.clubId?'mine':''}"><td>${i+1} ${movement}</td><td>${html(clubName(t.id))}</td><td>${t.P}</td><td>${t.GF-t.GA}</td><td><b>${t.Pts}</b></td></tr>`}).join('')}</tbody></table></div></section>`).join('');
}
function finishMatchday(){const day=career.matchday;if(!day)return;career.matchdaySeen=[...new Set([...(career.matchdaySeen||[]),day.date])];career.matchday=null;postMatchTable=false;careerPanelOpen=!isStreamlined();section='hub';if(isStreamlined())streamCollectDecisions();}
function applyPostMatchPreferences(){const day=career?.matchday;if(!day||match)return;if(day.phase==='results'&&!notifyEnabled('post-results'))day.phase=notifyEnabled('post-table')&&matchdayTableContext(day)?'table':'complete';if(day.phase==='table'&&(!notifyEnabled('post-table')||!matchdayTableContext(day)))day.phase='complete';if(day.phase==='complete')finishMatchday();}
function postMatchPanel(){
 const day=career.matchday;if(match||!day||day.phase==='await-match')return '';
 const fixtures=dayFixtures(career,day.date),ours=fixtures.find(f=>[f.home,f.away].includes(career.clubId)&&f.homeGoals===null),preview=day.phase==='fixtures',table=day.phase==='table',context=matchdayTableContext(day);
 return `<div class="overlay day-event-overlay" role="dialog" aria-modal="true" aria-label="${table?'Matchday table':preview?'Today’s fixtures':'Today’s results'}"><div class="modal day-event"><span class="eyebrow">${fmtDate(day.date)} / ${preview?'Before kick-off':table?'After the results':'Full-time'}</span><h2>${table?html(context?.title||'Table'):preview?'Today’s fixtures':'Today’s results'}</h2>${table?(context?.competition===CL_ID?clMatchdayTable(day,context.stage):leagueTableMarkup(day.tableBefore)):fixtureDayMarkup(day.date,!preview)}${table?(context?.competition===CL_ID?cupProgressCard(CL_ID):leagueSituationPanel(day.leagueContextBefore)):''}${table?'<p class="compact-note">Arrows show changes since the last results.</p>':''}${preview&&!ours?'<p class="compact-note">No match for your club today.</p>':''}<div class="modal-actions"><button class="btn primary arrow" data-action="matchday-continue">${preview?(ours?'Continue to your match':'Show today’s results'):table?'Continue':context&&notifyEnabled('post-table')?'View '+(context.competition===CL_ID?'group':'league')+' table':'Continue'}</button></div></div></div>`;
}
function continueMatchday(){
 const day=career.matchday;if(!day||match)return;
 if(day.phase==='fixtures'||day.phase==='await-match'){
  day.tableBefore??=Object.fromEntries(standings().map((t,i)=>[t.id,i+1]));day.leagueContextBefore??=leagueSnapshot(leagueSituation(career,source));
  const f=dayFixtures(career,day.date).find(f=>[f.home,f.away].includes(career.clubId)&&f.homeGoals===null);
  if(f){day.phase='await-match';startScheduledMatch({...f,date:day.date});return;}
  settleOtherFixtures(true);day.phase='results';career.time='21:45';
 }else if(day.phase==='results'&&notifyEnabled('post-table')&&matchdayTableContext(day))day.phase='table';
 else finishMatchday();
 applyPostMatchPreferences();save();render();
}
function closeMatchReport(){
 if(!match||match.phase!=='report')return;const date=match.fixtureDate,report=career.reports.at(-1);
 career.matchday??={date,phase:'results',tableBefore:report?.tableBefore||null};career.matchday.phase='results';
 career.matchday.clTableBefore=report?.clTableBefore||match.clTableBefore||null;
 if(match.kind==='cup'){const r=match.competition===CL_ID?career.championsLeague?.stages[match.clStage]:cupState(match.competition)?.rounds[match.competition===UC_ID?match.ucRound:match.cupRound];if(r)r.revealed=match.competition===CL_ID?r.selections.length:r.ties.length;}
 match=null;postMatchTable=false;settleOtherFixtures(true);applyPostMatchPreferences();save();render();
}
function drawEventPanel(){
 if(!drawFlowOpen||match||career.matchday||career.ui.ownerWelcome?.open)return '';
 const event=pendingDraw(career);if(!event)return '';const {competition,round:r}=event;if(isStreamlined()&&!r.watchAccepted&&!career.ui.skipDrawPrompts?.[competition])return drawInvitation(event);if([CL_ID,UC_ID].includes(competition))return europeanDrawPanel(r,competition);
 return `<div class="overlay draw-event-overlay" role="dialog" aria-modal="true" aria-label="Cup draw event"><div class="modal day-event"><span class="eyebrow">${fmtDate(r.drawDate)} / Cup draw event</span><h2>${cupName(competition)} · ${html(r.name)}</h2><p>${r.entrants.includes(career.clubId)?'Your club are in this draw.':r.index===0&&cupState(competition).late?.includes(career.clubId)?'Your club enter in a later round.':'Follow the next round of the competition.'} ${r.revealed}/${r.ties.length} ties revealed.</p><div class="matchday-fixtures">${r.ties.slice(0,r.revealed).map(t=>`<div class="day-fixture ${[t.home,t.away].includes(career.clubId)?'mine':''}"><span>${html(clubName(t.home))}</span><b>v</b><span>${html(clubName(t.away))}</span></div>`).join('')}</div>${partialDrawTeam(r)}${r.revealed===r.ties.length&&r.byes?.length?`<p><b>Byes:</b> ${r.byes.map(id=>html(clubName(id))).join(', ')}.</p>`:''}${calendarStopControls('draw:'+competition,'')}<div class="modal-actions">${r.revealed<r.ties.length?'<button class="btn primary" data-action="draw-event-next">Next team</button><button class="btn" data-action="draw-event-skip">Show complete draw</button>':'<button class="btn primary arrow" data-action="draw-event-finish">Continue career</button>'}</div></div></div>`;
}
function finishDrawEvent(){stopCLDraw();const e=pendingDraw(career);if(!e)return;e.round.revealed=[CL_ID,UC_ID].includes(e.competition)?e.round.selections.length:e.round.ties.length;e.round.eventSeen=true;for(const [i,n]of career.news.entries())if(n.action===e.competition&&n.kind==='cup-draw'&&n.date===e.round.drawDate)career.noticeRead=[...new Set([...(career.noticeRead||[]),'cup-news:'+i])];save();render();}


function navigationGroup(){
 if(!careerPanelOpen)return 'stadium';
 if(section==='squad')return ['youth','development'].includes(sub)?'club':'team';
 if(['club','facilities','finances','hub'].includes(section))return 'club';
 if(section==='inbox'||section==='organiser'&&['events','news'].includes(sub))return 'inbox';
 return section==='organiser'?'competitions':section;
}
function attentionEntries(){
 const entries=[],add=(group,section,sub,label,urgent=false)=>entries.push({group,section,sub,label,urgent});
 if(!validLineup())add('team','squad','lineup','Starting XI needs changes',true);
 else if(!career.ui.managerChecklist?.lineup?.checked)add('team','squad','lineup','Review starting XI');
 for(const o of career.offers||[])if(['new','counter'].includes(o.status))add('team','squad','transfers','Transfer proposal');
 for(const p of squadPlayers(career.clubId)){
  if(contractStatus(career,p).expiring)add('club','finances','contracts',p.name+' · expiring contract',contractEnd(career,p)<=addDays(career.date,14));
  if(playerState(p.id).request)add('team','squad','conversations',p.name+' · player request');
 }
 for(const f of career.friendlyInvitations||[])if(f.status==='offered'&&f.date>=career.date)add('inbox','calendar','lineup','Friendly invitation');
 for(const x of career.clubLife?.stories||[])if(x.status==='pending')add('inbox','organiser','events','Club decision',!!x.deadline&&x.deadline<=addDays(career.date,2));
 for(const x of career.clubLife?.bookings||[])if(x.status==='offered')add('inbox','organiser','events','Stadium booking',!!x.deadline&&x.deadline<=addDays(career.date,2));
 const draw=pendingDraw(career);if(draw)add('competitions','organiser',draw.competition,'Cup draw ready',true);
 if(career.balance<0)add('club','finances','lineup','Negative club balance',true);
 return entries;
}
function attentionBadge(items){return items.length?`<span class="attention-badge ${items.some(x=>x.urgent)?'urgent':'review'}" aria-label="${items.length} ${items.some(x=>x.urgent)?'urgent items':'items to review'}">${items.length}</span>`:'';}
function advanceLabel(){if(calendarBoardReview()&&!match)return 'Read board review';if(mediaToStop()&&!match)return 'Press question';if(isStreamlined())return calendarAdvancing?'Continuing…':match?'Continue match':streamNextStop()?'Review next decision':!nextFixture()&&seasonReady(career)?'Season review':'Continue';return calendarAdvancing?'Advancing…':match?'Continue match':career.matchday?'Continue matchday':pendingDraw(career)?'Review cup draw':career.date===nextFixture()?.date?'Prepare match':'Advance one day';}
function bottomNav(){
 if(isStreamlined())return streamlinedNav();
 const current=navigationGroup(),items=[['stadium','Stadium'],['team','Team'],['club','Club'],['competitions','Competitions'],['inbox','Inbox']],attention=attentionEntries();
 return `<nav class="bottom-nav mobile-navigation" aria-label="Club navigation"><button class="bottom-advance" data-action="advance" ${calendarAdvancing?'disabled':''}>${advanceLabel()} ↗</button><div class="main-destinations">${items.map(([id,label])=>{let entries=attention.filter(x=>x.group===id);if(id==='inbox')entries=[...attention.filter(x=>x.group!=='inbox'&&x.urgent),...entries,...notificationGroups().map(n=>({urgent:false}))];return `<button class="${current===id?'active':''} ${entries.length?(entries.some(x=>x.urgent)?'needs-urgent':'needs-review'):''}" data-action="destination" data-destination="${id}" aria-current="${current===id?'page':'false'}">${label}${attentionBadge(entries)}</button>`;}).join('')}</div></nav>`;
}

function syncWorkspaceControls(){if(trackManagerVisits())save();const screen=document.querySelector('.career-screen');if(!screen)return;screen.classList.toggle('nav-open',navOpen);screen.classList.toggle('focus-mode',focusMode&&careerPanelOpen&&!match);screen.classList.toggle('header-open',headerOpen);screen.classList.toggle('notices-open',noticesOpen);const drawer=screen.querySelector('.nav-drawer');if(drawer)drawer.hidden=!navOpen;for(const [action,state]of [['nav-toggle',navOpen],['notice-toggle',noticesOpen],['header-details',headerOpen]])screen.querySelector(`[data-action="${action}"]`)?.setAttribute('aria-expanded',state);const news=screen.querySelector('.notice-toggle');if(news){news.textContent='News'+(notificationGroups().length?' · '+notificationGroups().length:'');news.classList.toggle('has-news',notificationGroups().length>0)}const focus=screen.querySelector('.focus-toggle');if(focus){focus.hidden=!careerPanelOpen;focus.textContent=focusMode?'Restore bars':'Focus ⛶';focus.setAttribute('aria-pressed',focusMode)}frameCareerScene();positionPlayerPanel();for(const svg of screen.querySelectorAll(':scope>.scene svg')){if(careerPanelOpen||document.hidden)svg.pauseAnimations?.();else svg.unpauseAnimations?.();}}
function organiserAside(){const next=nextFixture();return `<aside class="organiser-aside" data-rotation-scroll="organiser-details"><h3>Next fixture</h3>${next?`<p>${fmtDate(next.date)} · ${next.kickoff||'15:00'}</p><b>${html(clubName(next.home))} v ${html(clubName(next.away))}</b><p>${next.home===career.clubId?'Home':'Away'}</p><button class="btn slim" data-action="opponent">Fixture details →</button><button class="btn slim" data-action="browse-club" data-club="${opposition(next,career.clubId)}">Opponent scouting →</button>`:'<p>Season complete.</p>'}<details><summary>League rules</summary>${leagueRules()}</details></aside>`}

function employmentDesk(){
 const state=career.employment,d=state.dismissal,manager=career.managerWorld.people[d.managerId],jobs=availableManagerJobs(career,source);
 const record=manager.record,applications=state.applications||[];
 const atLimit=applications.filter(item=>item.status!=='declined').length>=2;
 const heading=d.read?'Manager vacancies':'Board decision';
 const meta=`<p class="employment-date">${html(fmtDate(career.date))} · ${html(manager.name)}</p><h1>${heading}</h1>`;
 const standingsLine=job=>`${divisionInfo(job.division).name} · ${job.position} of ${job.size}`;
 const correspondence=applications.slice().reverse()
  .sort((a,b)=>Number(a.status==='declined')-Number(b.status==='declined')).slice(0,4).map(item=>`<article class="job-paper job-reply">
  <p class="employment-kicker">Application · ${html(fmtDate(item.replyOn))}</p><h2>${html(clubName(item.clubId))}</h2>
  ${item.status==='pending'?'<p>Application sent. Reply due on the date shown.</p>':
   item.status==='offered'?`<p>The board has offered you the job.</p>
   <button class="btn primary" data-action="employment-accept" data-club="${item.clubId}">Accept appointment</button>`:
   '<p>The board has closed your application.</p>'}</article>`).join('');
 const papers=jobs.map(job=>`<article class="job-paper"><p class="employment-kicker">Manager vacancy</p><h2>${html(clubName(job.clubId))}</h2>
  <p class="job-league">${html(standingsLine(job))}</p><dl><div><dt>Ground</dt><dd>${html(club(job.clubId).ground)}</dd></div>
  <div><dt>Available club funds</dt><dd>${fmtMoney(clubTransferFunds(career,source,job.clubId))}</dd></div></dl>
  <p class="job-league">Advertised ${html(fmtDate(job.opened))} · Caretaker in charge</p>
  <button class="btn" data-action="employment-apply" data-club="${job.clubId}" ${atLimit?'disabled':''}>Apply for this job</button></article>`).join('');
 const letter=`<article class="job-paper job-letter"><p class="employment-kicker">${html(clubName(d.clubId))} · ${html(fmtDate(d.date))}</p><h2>Your appointment has ended</h2>
  <p>${html(manager.name)}, the board has ended your spell as manager of ${html(clubName(d.clubId))} following the final warning.</p>
  <p>League position ${d.position} · Target top ${d.target} · Board confidence ${d.confidence}/100</p>
  <p>Your career continues from this date.</p><button class="btn primary" data-action="employment-letter">Read the vacancy papers</button>
  <button class="btn" data-action="employment-exit">Save &amp; exit</button></article>`;
 return `<main class="employment-desk"><div class="employment-inner"><header>${meta}</header>${d.read?
  `<p class="employment-record">${record.played} managed · ${record.won} wins · ${record.drawn} draws · ${record.lost} losses</p>
  <div class="employment-actions"><button class="btn" data-action="employment-wait">${applications.some(item=>item.status==='pending')?'Advance to reply':'Advance one week'}</button>
  <button class="btn" data-action="employment-exit">Save &amp; exit</button></div>
  ${correspondence?`<section class="job-papers" aria-label="Application replies">${correspondence}</section>`:''}
  <section class="job-papers" aria-label="Vacancy papers">${papers||'<p class="employment-record">There are no suitable vacancies at present.</p>'}</section>`:letter}</div></main>`;
}
function waitForManagerJobs(){
 const hasPending=()=>career.employment.applications?.some(item=>item.status==='pending');
 if(career.date>=career.schedule.at(-1)?.date&&!hasPending()){
  toast('The fixture list is complete. Apply for a job to begin the next season.');return;
 }
 let reply=false;
 for(let i=0;i<7&&(hasPending()||career.date<career.schedule.at(-1)?.date);i++){
  career.date=addDays(career.date,1);career.time='09:00';
  settleOtherFixtures(true,true);
  for(const player of Object.values(career.players)){
   if(player.injuryDays>0){player.injuryDays--;if(!player.injuryDays)player.injuryType=null;}
  }
  advanceConstruction(career);settleFutureTransfers();loanDay(career,source);worldTransferDay(career,source);managerDay(career,source);
  reply=updateManagerMarket(career,source);
  if(reply)break;
 }
 save();render();
 if(reply)showApplicationPapers();
}
function managerRating(){
 const m=managerFor(career,career.clubId),t=myClub(),r=m.jobRecord;
 const level=Math.round((t.attack+t.defence)/2);
 const base=career.managerTrack?.base??level;
 const form=m.recent.reduce((a,x)=>a+x.points-x.expected,0);
 const history=(career.divisionHistory||[]).filter(h=>h.season>=(career.managerTrack?.since??1));
 let honours=career.managerTrack?.cupCredit||0;
 for(const h of history){
  const id=career.clubId,rows=h.tables?.[h.membership?.[id]];
  if(rows?.[0]?.id===id)honours+=5;
  if(Object.values(h.promoted||{}).flat().includes(id))honours+=6;
  if(Object.values(h.relegated||{}).flat().includes(id))honours-=5;
 }
 const run=r.played>=6?Math.max(-10,Math.min(10,Math.round(form*.75))):0;
 const score=Math.max(25,Math.min(99,base+run+Math.min(14,honours)));
 return {score,run,honours,level,played:r.played};
}
function jobPapers(){
 const track=career.managerTrack,blocked=new Set((career.employment?.spells||[]).map(x=>x.clubId));
 return career.managerWorld.events.slice().reverse().filter(e=>e.caretaker&&!e.confirmedOn&&e.clubId!==career.clubId&&domesticClub(e.clubId)&&!blocked.has(e.clubId)&&e.date<=career.date&&addDays(e.date,21)>=career.date&&managerFor(career,e.clubId)?.id===e.in&&!(track?.closed||[]).includes(e.in+e.date)).map(e=>{
  const t=club(e.clubId);
  return {id:t.id,key:e.in+e.date,end:addDays(e.date,21),level:Math.round((t.attack+t.defence)/2)};
 });
}
function closeJob(){
 const tr=career.managerTrack;
 if(tr?.offer){tr.closed=[...(tr.closed||[]),tr.offer.key].slice(-50);delete tr.offer;}
}
function careerMarket(){
 if(career.employment?.dismissal){closeJob();return;}
 const tr=career.managerTrack??={},today=career.date;
 const former=career.employment?.spells?.find(x=>career.schedule.some(r=>r.date===today&&r.fixtures.some(f=>f.home===x.clubId&&f.away===career.clubId&&!f.friendly)));
 if(former&&tr.returnDay!==today){
  tr.returnDay=today;
  const hostile=clubRivals(former.clubId,career.clubId);
  career.news.push({date:today,important:true,kind:'manager-change',clubId:career.clubId,text:'Back at '+clubName(former.clubId)+'. '+(hostile?'The home end jeers your return with their rivals.':'Familiar faces greet you in the tunnel before kick-off.')});
 }
 const jobs=jobPapers(),a=managerRating();
 const news=text=>career.news.push({date:today,clubId:career.clubId,important:true,kind:'manager-change',text});
 if(tr.offer){
  const o=tr.offer,j=jobs.find(x=>x.key===o.key&&x.id===o.id);
  if(!j||today>o.end){closeJob();return;}
  if(o.stage==='applied'&&today>=o.reply){
   if(a.score+4<j.level){news(clubName(j.id)+' have decided against your application.');closeJob();return;}
   o.stage='offer';if(!match&&!calendarAdvancing&&!boardReviewOpen&&!career.matchday)boardReviewOpen='home';
   news(clubName(j.id)+' offer you the job. Review it in Manager & board.');
  }
  return;
 }
 if(tr.pledge&&today<tr.pledge)return;
 if(a.played<10||a.run+Math.max(0,a.honours)<4||tr.last&&addDays(tr.last,60)>today)return;
 const j=jobs.filter(x=>x.level>=a.level-2&&x.level<=a.score+3&&x.end>=addDays(today,5)).sort((x,y)=>y.level-x.level)[0];
 if(!j)return;
 tr.offer={...j,stage:'approach',end:[j.end,addDays(today,10)].sort()[0]};tr.last=today;
 if(!match&&!calendarAdvancing&&!boardReviewOpen&&!career.matchday)boardReviewOpen='home';
 news(clubName(j.id)+' have requested permission to speak to you. Open Manager & board.');
}
function careerPapers(){
 const a=managerRating(),tr=career.managerTrack||{},jobs=jobPapers(),o=tr.offer&&jobs.some(x=>x.key===tr.offer.key&&x.id===tr.offer.id)&&tr.offer.end>=career.date?tr.offer:null;
 const button=(act,label,id)=>`<button class="btn slim" data-action="careerjob-${act}" data-club="${id}">${label}</button>`;
 const card=(j,body)=>`<article class="job-paper"><h3>${html(clubName(j.id))}</h3><p>${html(divisionInfo(divisionOf(career,j.id)).name)} · ${divisionTable(career,source,divisionOf(career,j.id)).findIndex(x=>x.id===j.id)+1} of ${divisionInfo(divisionOf(career,j.id)).size}</p><p>${scottishClub(j.id)!==scottishClub(career.clubId)?'Domestic cups switch next season. <br>':''}Club funds £${Math.round(clubTransferFunds(career,source,j.id)).toLocaleString('en-GB')} · Until ${fmtDate(j.end)}</p>${body}</article>`;
 let body='';
 if(o){
  const action=o.stage==='applied'?'Reply due '+fmtDate(o.reply):o.stage==='approach'?'Your board will allow talks. '+button('talk','Hear their offer',o.id):o.stage==='confirm'?'Leave '+html(clubName(career.clubId))+' today? This move is final.'+button('accept','Confirm move',o.id):'The board offer you the manager’s job.'+button('review','Review move',o.id);
  const retention=o.stage==='offer'&&a.run>=4&&!career.employment?.warning?'<p>Your board offer 90 days of job security if you stay and suspend talks.</p>'+button('commit','Commit for 90 days',o.id):'';
  body=card(o,action+retention+button('decline',o.stage==='applied'?'Withdraw':'Stay at club',o.id));
 }else if(tr.pledge&&career.date<tr.pledge){body='<p>Committed until '+fmtDate(tr.pledge)+'.</p>';}else{
  body=jobs.map(j=>card(j,j.end<addDays(career.date,3)?'Interviews closed':button('apply','Apply',j.id))).join('')||'<p>No open positions today.</p>';
 }
 return `<details class="job-security" ${o?'open':''}><summary>Manager jobs · Reputation ${a.score}/99</summary><p>Form ${a.run>0?'+':''}${a.run} · Achievements ${a.honours}</p><section class="job-papers">${body}</section></details>`;
}
function handleCareerJob(el){
 const action=el.dataset.action.slice(10),id=el.dataset.club;
 if(!career||career.employment?.dismissal||match||career.matchday||calendarAdvancing||!boardReviewOpen)return true;
 const tr=career.managerTrack??={},jobs=jobPapers(),j=jobs.find(x=>x.id===id);
 if(tr.offer&&(!jobs.some(x=>x.key===tr.offer.key&&x.id===tr.offer.id)||tr.offer.end<career.date))closeJob();
 const o=tr.offer;
 if(tr.pledge&&career.date<tr.pledge)return true;
 if(action==='apply'&&!o&&j&&addDays(career.date,3)<=j.end){
  tr.offer={...j,stage:'applied',reply:addDays(career.date,3)};
 }else if(o&&id===o.id){
  if(action==='decline'||!j||j.key!==o.key||career.date>o.end)closeJob();
  else if(action==='commit'&&o.stage==='offer'&&managerRating().run>=4&&!career.employment?.warning){tr.pledge=addDays(career.date,90);closeJob();}
  else if(action==='talk'&&o.stage==='approach')o.stage='offer';
  else if(action==='review'&&o.stage==='offer')o.stage='confirm';
  else if(action==='accept'&&o.stage==='confirm'){acceptManagerJob(id,true);return true;}
 }
 save();render();return true;
}

function acceptManagerJob(clubId,voluntary=false){
 const state=career.employment??={enabled:false};
 let d=state.dismissal;
 if(voluntary){
  const o=career.managerTrack?.offer;
  if(d||match||career.matchday||o?.stage!=='confirm'||o.id!==clubId||career.date>o.end||!jobPapers().some(j=>j.key===o.key&&j.id===clubId)||!managerFor(career,clubId)?.fictional)return false;
  const rating=managerRating();
  const managerId=dismissPlayerManager(career,source,'moved');
  if(!managerId)return false;
  d={date:career.date,managerId};career.managerTrack={base:rating.score,since:career.season,last:career.date};
 }else{
  if(!d?.read||!managerJobOffer(career,clubId))return false;
  career.managerTrack={since:career.season,last:career.date};
 }
 delete state.warning;
 const team=club(clubId),newBalance=clubTransferFunds(career,source,clubId);
 const pressEnabled=career.managerMedia?.enabled!==false;
 const relationships={...career.managerMedia?.relationships};
 if(!appointPlayerManager(career,clubId,d.managerId))return false;
 for(const p of career.prospects||[])if(p.calledUp)returnProspect(career,source,p.id);
 const previousClub=career.clubId;
 if(scottishClub(previousClub)!==scottishClub(clubId)){
  if(career.cupNation?.season!==career.season)career.cupNation={season:career.season,clubId:previousClub};
  career.news.push({date:career.date,kind:'manager-change',clubId,important:true,text:'League duties start now. Domestic cups switch countries next season.'});
 }
 const caretaker=managerFor(career,previousClub);
 // Results played while between jobs are already in the world ledger.
 career.aiBudgets??={};career.aiBudgets[previousClub]=career.balance;delete career.aiBudgets[clubId];
 delete career.marketLead;state.spells??=[];
 state.spells.push({clubId:previousClub,to:d.date,balance:career.balance,stadium:career.stadium,
  construction:career.construction,site:career.site,reports:career.reports});
 delete state.dismissal;delete state.reviewed;delete state.applications;delete state.recruitingClub;
 Object.assign(career,{clubId,colour:fixedSurroundings(clubId)?.seatColour||team.colour,
  site:fixedSurroundings(clubId)?.id||'aberdeen',balance:newBalance,formation:team.formation,style:team.style,
  order:'Standard',stadium:defaultLayout(team),construction:[],reports:[],offers:[],hotList:[],
  transferList:[],prospects:[],developmentIds:[],developmentReports:[],conversations:[],
  medical:{prevention:0,recovery:0},scoutingFunding:0,scoutingReportDates:[],matchday:null,
  kit:{home:'solid',away:'stripes'},trainingFunding:0,youthFunding:0,squadRoles:{}});
 for(const key of ['expectations','boardReviews','training','clubLife','clubInvestment','stadiumBlueprint',
  'stadiumHistory','friendlyInvitations','managerReviewState','intakeSeason','managerMedia','prizePaidSeasons',
  'lastReportRatings','lastReportPositions'])delete career[key];
 career.managerReviewState={anchor:career.date,lastMonth:'',reports:[],monthly:false};
 if(regularComplete(career,divisionOf(career)))career.prizePaidSeasons=[career.season];
 career.friendlyInvitations=[];
 career.ui={benchExpanded:true,reservesExpanded:false,ownerWelcome:{open:true,visited:[]}};
 transferReview=null;boardReviewOpen=null;mediaOpen=null;archivedReport=null;
 calendarAdvanceTarget=null;calendarRunTarget=null;calendarDay=null;calendarMonth=null;
 streamDecisionOpen=null;streamBudgetOpen=false;outcomeCard=null;careerPanelOpen=false;
 careerPanelStates.clear();careerPanelNodes.clear();sceneNodeCache.clear();careerSceneKey=null;
 initialiseDevelopment(career,source);initialiseTraining(career,source);initialiseClubLife(career);Object.assign(initialiseMedia(career),{enabled:pressEnabled,relationships});
 if(voluntary){
  const rivalry=clubRivals(previousClub,clubId);
  if(rivalry)career.clubLife.supporters=Math.max(0,career.clubLife.supporters-4);
  career.news.push({date:career.date,kind:'manager-change',clubId,important:true,text:clubName(previousClub)+(rivalry?' fans are furious at your move to their rivals.':' supporters watch their former manager leave for '+clubName(clubId)+'.')});
 }
 const picks=bestLineup(clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench;
 career.news.push({date:career.date,kind:'manager-change',clubId,important:true,
  text:`${managerFor(career,clubId).name} takes charge of ${clubName(clubId)}. ${caretaker.name} is in charge at ${clubName(previousClub)}.`});
 if(isStreamlined())initialiseStreamlined();
 section='hub';sub='lineup';save();render();
 return true;
}
function showApplicationPapers(){
 const desk=root.querySelector('.employment-desk');
 if(desk)desk.scrollTop=0;
}
function handleEmploymentAction(el){
 if(el.dataset.action?.startsWith('careerjob-'))return handleCareerJob(el);
 const action=el.dataset.action;
 if(action==='employment-toggle'&&career&&!career.employment?.dismissal){
  career.employment??={enabled:false};
  career.employment.enabled=!career.employment.enabled;
  delete career.employment.warning;
  save();render();return true;
 }
 if(!career?.employment?.dismissal||view!=='career')return false;
 if(action==='employment-letter'){
  career.employment.dismissal.read=true;updateManagerMarket(career,source);save();render();
 }
 if(action==='employment-apply'&&applyForManagerJob(career,source,el.dataset.club)){
  save();render();showApplicationPapers();
 }
 if(action==='employment-accept')acceptManagerJob(el.dataset.club);
 if(action==='employment-wait')waitForManagerJobs();
 if(action==='employment-exit'){save();view='title';render();}
 return true;
}

function dashboardFixture(){
 if(match)return match;
 if(career.matchday?.date===career.date){
  const postMatch=['results','table'].includes(career.matchday.phase);
  const fixture=dayFixtures(career).find(f=>(f.home===career.clubId||f.away===career.clubId)&&(f.homeGoals!==null)===postMatch);
  if(fixture)return {...fixture,fixtureDate:career.date,phase:postMatch?'report':'choice'};
 }
 const next=nextFixture();
 return (next?.date===career.date||(next?.away===career.clubId&&next.date===addDays(career.date,1)))?{...next,phase:'choice'}:null;
}
function dashboard(sceneMarkup,fixture=dashboardFixture()){const c=myClub(),visit=fixture&&(fixture.home!==career.clubId||fixture.neutral);return `<div class="app-shell career-screen ${isStreamlined()?'streamlined-career':''} ${careerPanelOpen?'panel-open':''}" style="--club:${myColour()}">${sceneMarkup??(match||visit?matchdayScene(fixture):scene({...c,colour:myColour()},career.site,false,false,false))}<div class="shell-content">${topbar()}<div class="dash-grid" ${careerPanelOpen?'':'hidden'}><div hidden></div><div class="glass panel section-content">${careerPanelOpen?sectionContent():''}</div></div></div>${careerPanelOpen&&!match?playerPanel():''}<div class="career-view-label">${match||visit?html(matchVenue(fixture).name)+(fixture.neutral?' · Neutral venue':visit?' · Away matchday':' · Matchday'):html(c.ground)+' · '+html(fixedSurroundings(c.id)?.name||SITES.find(x=>x[0]===career.site)?.[1]||career.site)}</div>${resultsTicker()}${bottomNav()}${opponentPanel()}${clubBrowserPanel()}${transferReviewPanel()}${comparisonPanel()}${loanReviewPanel()}${loanReportPanel()}${boardReviewPanel()}${mediaPanel()}${firstWeekEventPanel()}${fundingReviewPanel()}${selectionPreviewPanel()}${reportHistoryPanel()}${postMatchPanel()}${match?matchOverlay(true):''}${drawEventPanel()}${notificationStack()}${restorePreview()}${stadiumDashboard()}${stadiumManagerCard()}${stadiumBuildReviewPanel()}<div data-manual-picker>${manualSelectionPanel()}</div>${ownerWelcomeOverlay()}${seasonReviewOverlay()}${outcomePanel()}${calendarSimulationReportPanel()}${calendarAdvancePanel()}${streamlinedDecisionPanel()}${streamlinedBudgetPanel()}${calendarProposalPanel()}${calendarAdvancing?'<div class="calendar-progress" role="status">Advancing calendar… <button class="btn slim" data-action="calendar-stop">Stop</button></div>':''}</div>`}

function sectionContent(){
 if(isStreamlined())return streamlinedWorkspace();
 workspaceTabs='';
 let content=section==='club'?clubSection():section==='inbox'?inboxSection():section==='calendar'?calendarView()+friendlyInvitationsPanel():section==='settings'?managementModeSetting()+calendarPromptPreferences()+drawPreferences()+'<button class="btn slim" data-action="owner-welcome">Season briefing & optional guidance →</button>'+audioControls()+'<club-screen-awake></club-screen-awake>'+notificationOptions()+backupControls()+gettingStarted()+leagueRules():section==='hub'?homeHub():section==='squad'?squadSection():section==='facilities'?facilitiesSection():section==='finances'?financesSection():organiserSection();
 const group=navigationGroup(),label={club:'Club',inbox:'Inbox',calendar:'Calendar',settings:'Options & Help',hub:'Club overview',squad:'Team',facilities:'Stadium & facilities',finances:'Finances',organiser:['events','news'].includes(sub)?'Inbox':'Competitions'}[section];
 const entries=attentionEntries().filter(x=>x.section===section&&x.sub===sub);
 return `<div class="workspace-head">${navigationGroup()==='club'&&section!=='club'?'<button class="btn slim" data-action="route" data-section="club" data-sub="lineup">← Club menu</button>':''}<strong>${label}${attentionBadge(entries)}</strong>${career.ui.ownerWelcome?.returnTo?'<button class="btn slim" data-action="welcome-back">← Welcome</button>':''}${workspaceTabs}<button class="workspace-close" data-action="close-workspace" aria-label="Return to stadium">×</button></div><div class="workspace-body" data-rotation-scroll="workspace-${section}-${sub}">${calendarJourneyCard()}${content}</div>`;
}
function routeCard(label,section,sub='lineup',note=''){
 const entries=attentionEntries().filter(x=>x.section===section&&x.sub===sub);
 return `<button class="route-card ${entries.some(x=>x.urgent)?'needs-urgent':entries.length?'needs-review':''}" data-action="route" data-section="${section}" data-sub="${sub}"><span><b>${label}</b><small>${note}</small></span>${attentionBadge(entries)}<span aria-hidden="true">→</span></button>`;
}
function clubSection(){return `<h3>Your club</h3><div class="route-grid">${routeCard('Match-week planner','organiser','week-plan')}${routeCard('League newsroom','organiser','news')}${routeCard('Season stories','organiser','stories')}${routeCard('Club records & history','organiser','club-history')}${routeCard('Club overview','hub','lineup','Board expectations & season review')}${routeCard('Finances','finances','lineup',fmtMoney(career.balance)+' · wages & investment')}${routeCard('Contracts','finances','contracts','Renewals & wage commitments')}${routeCard('Stadium & facilities','facilities','lineup','Capacity, upgrades & construction')}${routeCard('Youth academy','squad','youth','Intake & promotion')}${routeCard('Player development','squad','development','Potential & progress')}</div>`;}
function routineUpdateGroups(){return notificationGroups().filter(n=>['wages','training','development','youth','scouting','stadium'].includes(n.group));}
function inboxSection(){
 const grouped=new Map();for(const x of attentionEntries()){const key=x.section+':'+x.sub;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(x);}
 const routine=routineUpdateGroups(),groups=notificationGroups().filter(n=>!['wages','training','development','youth','scouting','stadium'].includes(n.group));
 const update=n=>`<button class="route-card" data-action="notification" data-group="${n.group}"><span><b>${html(n.label)}</b><small>${n.keys.length} update${n.keys.length===1?'':'s'}</small></span><span>→</span></button>`;
 return `<h3>Needs your attention</h3>${[...grouped.values()].sort((a,b)=>Number(b.some(x=>x.urgent))-Number(a.some(x=>x.urgent))).map(xs=>routeCard(xs[0].label+(xs.length>1?' · '+xs.length+' items':''),xs[0].section,xs[0].sub,xs.some(x=>x.urgent)?'Urgent · action required':'Review when ready')).join('')||'<p>No outstanding decisions.</p>'}<h3>Club & squad updates</h3>${groups.map(update).join('')||'<p>No new club or squad alerts.</p>'}<details class="routine-digest"><summary>Routine digest · ${routine.reduce((n,x)=>n+x.keys.length,0)} updates</summary><p class="compact-note">Reports by topic</p>${routine.map(update).join('')||'<p>You are up to date.</p>'}${routine.length?'<button class="btn slim" data-action="read-routine-digest">Mark routine updates read</button>':''}</details>${routeCard('Club life & events','organiser','events','Proposals, bookings & community')}${routeCard('News archive','organiser','news','Recent club and league news')}`;
}

function openRoute(target,tab='lineup'){
 clearTimeout(transferFilterTimer);transferFilterTimer=null;
 if(career.ui.ownerWelcome?.open){career.ui.ownerWelcome.open=false;career.ui.ownerWelcome.returnTo=true;save();}
 rememberCareerPanel();section=target;sub=tab;careerPanelOpen=true;navOpen=false;noticesOpen=false;instructionPlayer=null;selectedPlayer=null;selectedSlot=null;render();
}
function competitionSummary(){
 const rows=[{name:ownDivisionName(),entry:'League season',id:'table'}],lc=career.leagueCup,fa=career.faCup;
 if(lc&&lc.status!=='deferred')rows.push({name:cupName(CUP_ID),entry:lc.late?.includes(career.clubId)?'Third round':lc.second?.includes(career.clubId)?'Second round':'First round',id:CUP_ID});
 if(fa&&fa.status!=='deferred')rows.push({name:cupName(FA_ID),entry:fa.late?.includes(career.clubId)?'Third round':'First round',id:FA_ID});
 for(const [state,id,name] of [[career.championsLeague,CL_ID,'Champions League'],[career.uefaCup,UC_ID,'UEFA Cup']])if(state?.entrants?.includes(career.clubId)||id===UC_ID&&career.championsLeague?.uefaTransfers?.includes(career.clubId))rows.push({name,entry:id===CL_ID?(state.stages?.[0]?.name||'First group stage'):(state.rounds?.[0]?.name||'First round'),id});
 return `<section class="season-competitions"><h3>Your competitions · season ${career.season}</h3>${leagueSituationPanel()}<div class="competition-progress-list">${rows.filter(r=>r.id!=='table').map(r=>`<section class="competition-progress-card"><h4>${html(r.name)}</h4>${cupProgressMarkup(r.id)}<button class="btn slim" data-action="route" data-section="organiser" data-sub="${r.id}">View competition →</button></section>`).join('')}</div></section>`;
}

function tabBar(items){const attention=attentionEntries();const primary=section==='squad'?items.filter(([id])=>['lineup','tactics','squad-list'].includes(id)):[];workspaceTabs=primary.length?`<div class="team-primary-tabs">${primary.map(([id,label])=>`<button class="${sub===id?'active':''}" data-action="route" data-section="squad" data-sub="${id}">${id==='lineup'?'XI':id==='squad-list'?'Players':label}</button>`).join('')}</div>`:'';workspaceTabs+=`<label class="sub-picker"><span class="sr-only">${section} screen</span><select data-sub-picker aria-label="Choose ${section} screen">${items.map(([key,label])=>`<option value="${key}" ${sub===key?'selected':''}>${attention.some(x=>x.section===section&&x.sub===key&&x.urgent)?"Urgent · ":attention.some(x=>x.section===section&&x.sub===key)?"● ":""}${label}</option>`).join('')}</select></label>`;return '';}

let archivedReport=null;
function newsAction(n){if(n.kind==='manager-media')return `<button class="btn slim ghost" data-action="media-open" data-key="${html(n.mediaKey)}">Press exchange →</button>`;if(n.kind==='board-review')return `<button class="btn slim" data-action="board-review" data-id="${n.reviewId}">Board report →</button>`;if(n.kind==='manager-change')return `<button class="btn slim" data-action="browse-club" data-club="${n.clubId}">Club & manager →</button>`;if(n.kind==='season-summary')return `<button class="btn slim ghost" data-action="open-season-review" data-season="${n.season}">Season review →</button>`;if(isCup(n.action))return ` <button class="btn slim ghost" data-action="open-${n.action}">Review ${cupName(n.action)} →</button>`;if(['club-story','stadium-booking'].includes(n.kind))return '<button class="btn slim ghost" data-action="open-club-events">Club life & events →</button>';if(n.reportDate&&![...career.reports,...(career.archives||[]).flatMap(a=>a.reports||[])].some(r=>r.date===n.reportDate))return '<small>Match report no longer retained.</small>';if(n.reportDate)return `<button class="btn slim ghost" data-action="news-report" data-date="${n.reportDate}">Match report →</button>`;if(n.kind==='offer'){const o=career.offers.find(o=>o.id===n.playerId&&o.clubId===n.buyerId&&['new','counter'].includes(o.status));return o?`<button class="btn slim ghost" data-action="review-offer" data-id="${o.id}" data-club="${o.clubId}">Review offer →</button>`:'<button class="btn slim ghost" data-action="open-offers">Transfers →</button>'}if(n.action)return `<button class="btn slim ghost" data-action="news-review" data-target="${html(n.action)}">${n.action==='training'?'Training report':n.action==='contracts'?'Review contracts':n.action==='coverage'?'Squad cover':n.action==='finances'?'Review finances':'Season expectations'} →</button>`;if(n.kind==='scouting')return `<button class="btn slim ghost" data-action="browse-club" data-club="${n.clubId}">Scouting report →</button>`;if(n.playerId&&player(n.playerId))return `<button class="btn slim ghost" data-action="news-player" data-player="${n.playerId}">${owner(n.playerId)===career.clubId?'Player details':'View club'} →</button>`;const action=n.kind==='development'?'open-development':n.kind==='youth'?'open-youth':n.kind==='conversation'?'open-conversations':null;return action?`<button class="btn slim ghost" data-action="${action}">View →</button>`:''}

function abilityStars(value,label){const stars=estimatedStars(value);return `<span class="youth-stars" aria-label="Estimated ${label}: ${stars} of 5 stars">${'★'.repeat(Math.floor(stars))}${stars%1?'½':''}${'☆'.repeat(5-Math.ceil(stars))} <small>${stars}/5</small></span>`}
function youthSection(){const space=squadSpace(career,source),held=source.players.filter(p=>owner(p.id)===career.clubId&&playerState(p.id).unregistered&&!playerState(p.id).retired&&!playerState(p.id).academyOnly);return `${youthCallupPanel()}${youthOpportunitiesPanel()}<h3>Youth squad · leading prospects</h3><p>Coach estimates. Exact ability appears on promotion.</p><div class="squad-capacity">Active squad ${space.total}/${registrationLimit(career)} · Academy separate · Youth system ${youthLevel(career,source).toFixed(1)}/5</div>${held.map(p=>`<div class="youth-card"><b>${html(p.name)} · Age ${p.age}</b><p>${career.developmentIds.includes(p.id)&&p.age<20?'An under-20 development':'A senior'} place is required before they can play.</p><button class="btn slim" data-action="register-senior" data-id="${p.id}">Register in squad</button><button class="btn slim" data-action="focus-player" data-player="${p.id}">Player details / loan</button></div>`).join('')}<div class="youth-grid">${career.prospects.map(p=>`<article class="youth-card"><h3>${namedPlayer(p)}</h3><small>Age ${p.age} · ${roleTags(p)} · ${html(p.personality)}</small><div class="youth-rating"><span>Current ability</span>${youthReadinessText(p)}</div><div class="youth-rating"><span>Potential</span>${abilityStars(p.potential,'potential')}</div>${youthAdvicePanel(p)}<p>${html(p.report)}</p><small>Traits: ${p.traits.map(html).join(' · ')}</small><p class="muted">${p.form>=7.3?'Youth form: impressing':p.form>=6.5?'Youth form: steady':'Youth form: inconsistent'}</p>${p.promoted?`<span class="badge">Promoted · ${player(p.id).overall} OVR</span>`:`<button class="btn slim primary" data-action="promote-youth" data-id="${p.id}" ${space.total>=registrationLimit(career)?'disabled':''}>Promote to first team</button>`}</article>`).join('')||'<p>No prospects awaiting assessment.</p>'}</div><details class="cl-help"><summary>Youth reports</summary><p class="muted">Scouts flag standout prospects every three weeks. Returning players compete with new arrivals for five places.</p></details>`}
function developmentSection(){const report=career.developmentReports.at(-1);return `${developmentOverview()}${youthOpportunitiesPanel()}${retirementPlanningPanel()}<h3>Latest development report</h3><details class="cl-help"><summary>Reports and development</summary><p>A report is prepared three days before each fixture. Ability changes gradually through age, coaching and match experience; one poor performance will not immediately lower attributes.</p></details>${report?`<span class="eyebrow">${fmtDate(report.date)} · Before ${fmtDate(report.fixture)}</span><div class="development-list">${report.rows.map(row=>`<div class="development-row"><span><b>${html(row.name)}</b><small>${row.position} · Overall ${row.rating}</small><small>${html(row.reason)}</small>${row.positionChanges?.length?`<small>${row.positionChanges.map(html).join(' · ')}</small>`:''}</span><b class="${row.delta>0?'rank-up':row.delta<0?'rank-down':''}">${row.delta>0?'↑ +'+row.delta:row.delta<0?'↓ '+row.delta:'—'}</b></div>`).join('')}</div><details><summary>Previous development reports</summary>${career.developmentReports.slice(0,-1).reverse().map(r=>`<details><summary>${fmtDate(r.date)}</summary>${r.rows.map(x=>`<p>${html(x.name)} · ${x.position} · ${x.delta>0?'+':''}${x.delta} · Overall ${x.rating}</p>`).join('')}</details>`).join('')||'<p>No earlier reports.</p>'}</details>`:'<p>First report due three days before kick-off.</p>'}`}
function conversationSection(){return `<h3>Player conversations</h3><p>Discuss retirement or a new position. Match minutes build confidence.</p><div class="list">${career.conversations.slice().reverse().map(c=>{const p=player(c.id);return `<article class="youth-card"><b>${html(p.name)} · Age ${p.age} · ${p.primary}</b><small>${fmtDate(c.date)}</small><p>“${html(c.text)}”</p>${c.status==='new'?c.type==='retirement'?`<button class="btn slim" data-action="conversation-reply" data-key="${c.key}" data-reply="acknowledge">Acknowledge plans</button>`:`<button class="btn slim primary" data-action="conversation-reply" data-key="${c.key}" data-reply="agree">Agree positional trial</button> <button class="btn slim" data-action="conversation-reply" data-key="${c.key}" data-reply="decline">Keep current role</button>`:`<small>${c.status==='agree'?'Trial agreed':c.status==='decline'?'Current role retained':'Plans acknowledged'}</small>`}</article>`}).join('')||'<p>No conversations waiting.</p>'}</div>`}
function investmentCard(kind){const q=investmentStatus(career,source,kind);return `<section class="investment-card" data-investment="${kind}"><div class="investment-heading"><h3>${q.title}</h3><b>${q.level.toFixed(1)}★ / 5</b></div><p class="compact-note">${html(q.description)} ${kind==='youth'?'Upgrades improve coaching and intake odds after completion. Exceptional talent remains rare.':'Better training facilities support gradual development of registered players aged 24 and under; ability still depends on potential, condition and form.'}</p>${!q.complete?`<p class="compact-note">${q.days} days · ${fmtMoney(q.cost)} once · +${fmtMoney(q.weeklyCost)}/week after completion.</p>`:''}${q.complete?'<p class="investment-complete">Five-star standard reached.</p>':`<button class="btn slim" data-action="review-investment" data-kind="${kind}" ${!q.affordable?'disabled':''}>${q.nextStage!==q.stage?q.nextStage:'Improve '+q.stage.toLowerCase()} · ${q.target.toFixed(1)}★ · ${fmtMoney(q.cost)}</button>${!q.affordable?`<small class="investment-shortfall">${html(q.unavailableReason||'Insufficient funds for this step.')}</small>`:''}<details class="investment-path"><summary>${q.remaining} improvement${q.remaining===1?'':'s'} available</summary><p>Half a star per upgrade, up to five. Weekly upkeep starts on completion.</p></details>`}</section>`}
function investmentAdviceCard(){const a=investmentAdvice(career,source);return `<section class="investment-advice"><span class="eyebrow">Assistant · Next investment</span><h3>${html(a.title)}</h3><p>${html(a.reason)}</p>${a.kind?`<button class="btn slim" data-action="review-investment" data-kind="${a.kind}">Review ${a.kind==='youth'?'youth':'training'} project</button>`:''}<p class="compact-note">Advice only. Review the price, upkeep and squad needs before committing.</p></section>`;}
function youthFinance(){return investmentAdviceCard()+investmentCard('youth')+investmentCard('training')}
function fundingReviewPanel(){if(!fundingReview)return '';const q=investmentStatus(career,source,fundingReview),weekly=weeklyWages(),cash=career.balance-q.cost;return `<div class="overlay funding-review-overlay" role="dialog" aria-modal="true" aria-label="Club investment"><div class="modal"><button class="panel-close" data-action="close-investment" aria-label="Close investment">×</button><h2>${q.title}</h2><p>${q.stage} · ${q.level.toFixed(1)}★ → ${q.target.toFixed(1)}★</p><p class="compact-note">${html(q.description)}</p><div class="detail-row"><span>One-off cost</span><b>${fmtMoney(q.cost)}</b></div><div class="detail-row"><span>Additional upkeep after completion</span><b>${fmtMoney(q.weeklyCost)}/week</b></div><div class="detail-row"><span>Completion · ${q.days} days</span><b>${fmtDate(q.completion)}</b></div><div class="detail-row"><span>Cash after investment</span><b>${fmtMoney(cash)}</b></div><div class="detail-row"><span>After four weekly payrolls</span><b>${fmtMoney(cash-weekly*4)}</b></div><p class="compact-note">${fundingReview==='youth'?'Coaching improves when completed; existing prospects keep their potential. Better facilities improve the odds, not a guarantee of elite talent.':'Benefits start on completion; player development remains gradual. Another project must wait until the club cooldown ends.'} This investment carries into future seasons. Additional upkeep of ${fmtMoney(q.weeklyCost)}/week starts on completion and is included in Monday club running costs.</p>${cash<weekly*4?'<p class="decision-alert">This leaves less than four weekly payrolls in cash. Consider waiting; you can still proceed if you can afford the upgrade.</p>':''}${q.unavailableReason?`<p class="decision-alert">${html(q.unavailableReason)}</p>`:''}<p class="compact-note">Payroll illustration excludes future match income, transfers and other spending.</p><div class="modal-actions"><button class="btn primary" data-action="confirm-investment" ${!q.affordable?'disabled':''}>Confirm investment</button><button class="btn" data-action="close-investment">Cancel</button></div></div></div>`}
function developmentHub(showSeason=true){const waiting=career.conversations.filter(c=>c.status==='new').length,space=squadSpace(career,source);return `${loanManagementPanel()}<div class="development-hub"><h3>Squad development · Season ${career.season}</h3><p>Active squad ${space.total}/${registrationLimit(career)} · Academy separate</p><div class="hero-actions"><button class="btn slim" data-action="open-youth">Youth prospects</button><button class="btn slim" data-action="open-development">Development report</button><button class="btn slim" data-action="open-conversations">Conversations${waiting?' · '+waiting:''}</button></div>${squadPlayers(career.clubId).filter(p=>career.developmentIds.includes(p.id)&&p.age===19).map(p=>`<p class="muted">${html(p.name)} turns 20 next season and will need a active squad place.</p>`).join('')}${seasonReady(career)&&showSeason?'<p>The season is complete. Review the final table before starting a new season.</p><button class="btn primary" data-action="new-season">Review season / youth intake</button>':''}</div>`}

function resetTrainingSeason(){const t=career.training;if(!t)return;const reports=t.reports,mode=t.mode,assistant=t.assistant,assignments=t.assignments;career.training={mode,assistant,assignments,reports};initialiseTraining(career,source);}
function trainingReportMarkup(report){if(!report)return '<p>First report after seven days.</p>';const rows=report.rows.slice().sort((a,b)=>Number(b.injuryDays>0)-Number(a.injuryDays>0)||Math.abs(b.delta)-Math.abs(a.delta)||b.positionChanges.length-a.positionChanges.length||a.condition-b.condition),line=r=>`<b>${html(r.name)}</b><small>OVR ${r.overall}${r.delta?' ('+(r.delta>0?'+':'')+r.delta+')':''} · CND ${r.condition}%${r.conditionChange?' ('+(r.conditionChange>0?'+':'')+r.conditionChange+')':''}</small><small>${r.injuryDays?'Injured: positional work paused.':r.condition<80?'Needs rest or Fitness focus.':r.delta>0?'Confirmed improvement.':r.delta<0?'Confirmed regression; age and form remain factors.':'No confirmed overall change.'} ${r.positionChanges.map(x=>html(x.position)+' '+(x.delta>0?'+':'')+x.delta).join(' · ')}${r.position&&!r.injuryDays?' · '+html(r.position)+(r.positionReached?' target reached.':' practice: '+r.progress+'% towards next point.'):''}</small>`;return `<p class="compact-note">${fmtDate(report.date)} · ${Object.entries(report.focusDays).filter(([,n])=>n).map(([mode,n])=>mode+' '+n+'d').join(' · ')}. Condition changes include matches and recovery; ability reflects age, form and coaching as well as training.</p><div class="training-report-list">${rows.slice(0,5).map(r=>`<div>${line(r)}</div>`).join('')}</div><details><summary>Full squad report · ${rows.length}</summary><div class="training-report-list">${rows.map(r=>`<div>${line(r)}</div>`).join('')}</div></details>`}
function trainingSection(){const t=initialiseTraining(career,source),effective=trainingMode(career,source,nextFixture()),pool=squadPlayers(career.clubId).sort((a,b)=>comparePositions(a,b)),descriptions={Balanced:'Current development pace and normal condition recovery.',Fitness:'Healthy players recover one extra condition point per day; young-player development runs at 75% of normal.',Development:'Young-player development runs at 135% of normal; healthy players recover one fewer condition point per day (at least one).'};return `<h3>Training & development · ${facilityLevel(career,source).toFixed(1)}★ facilities</h3><p class="compact-note">${html(investmentStatus(career,source,'training').description)}</p><div class="training-columns"><section data-rotation-scroll="training-controls"><label class="preference-row"><input type="checkbox" data-training-assistant ${t.assistant?'checked':''}> Assistant manages team focus</label><label class="field">Team focus<select class="select" data-training-mode ${t.assistant?'disabled':''}>${TRAINING_MODES.map(mode=>`<option value="${mode}" ${t.mode===mode?'selected':''}>${mode}</option>`).join('')}</select></label><p class="compact-note"><b>${t.assistant?'Assistant choice':'Selected focus'}: ${effective}.</b> ${descriptions[effective]}</p><details><summary>How training works</summary><p class="compact-note">Choices apply to future days, with no immediate boost or extra fee. Weekly overall development uses the average of the recent daily focuses. The assistant prefers Fitness near fixtures or when the XI is tired; Development when there is time and young players to improve. Balanced keeps the current pace. Existing coaching facilities support training.</p><p class="compact-note">Positional practice develops gradually towards 90% suitability. It pauses while injured and does not train goalkeepers into outfield roles. Match practice from an agreed player conversation can help too. Focus affects registered senior/development-place players; the youth academy keeps its own programme. Training never raises overall beyond potential.</p></details><details class="training-individual" ${career.ui?.trainingPracticeExpanded?'open':''}><summary>Individual positional practice · ${pool.length} players</summary><div class="table-wrap training-table-wrap"><table class="training-table"><thead><tr><th>Player</th><th>Train position</th></tr></thead><tbody>${pool.map(p=>{const a=t.assignments[p.id],state=playerState(p.id);return `<tr><td><button class="club-table-link" data-action="focus-player" data-player="${p.id}">${namedPlayer(p,true)}</button><small>${roleTags(p)} · ${p.overall} OVR · ${playerFitness(p.id)}% CND</small><small>${state.injuryDays?'✚ Paused while injured':a?`${a.position}: ${Math.floor(positionRatio(p,a.position)*100)}% suitability · ${(p.positions[a.position]||0)>=Math.ceil(p.overall*.9)?'Target reached':Math.min(99,Math.floor((a.progress||0)*100))+'% progress'}`:'No positional programme'}</small></td><td><select data-training-position="${p.id}" aria-label="Training position for ${html(p.name)}" ${p.primary==='GK'?'disabled':''}><option value="">${p.primary==='GK'?'Goalkeeping':'None'}</option>${p.primary==='GK'?'':TRAINING_POSITIONS.filter(pos=>pos!=='GK'&&pos!==p.primary).map(pos=>`<option value="${pos}" ${a?.position===pos?'selected':''}>${pos} · ${Math.floor(positionRatio(p,pos)*100)}%</option>`).join('')}</select></td></tr>`}).join('')}</tbody></table></div></details></section><section data-rotation-scroll="training-report"><h3>Latest training report</h3>${trainingReportMarkup(t.reports.at(-1))}<details><summary>Earlier reports · ${Math.max(0,t.reports.length-1)}</summary>${t.reports.slice(0,-1).reverse().map(r=>`<details><summary>${fmtDate(r.date)}</summary>${trainingReportMarkup(r)}</details>`).join('')||'<p>No earlier reports.</p>'}</details><button class="btn slim" data-action="open-development">Development report →</button></section></div>`}

function tacticsSection(){return `<h3>Tactics</h3><p>Review your approach before kick-off.</p><button class="btn slim" data-action="review-tactics">${career.ui.tacticsReviewed===tacticsSignature()?'Tactics reviewed ✓':'Mark tactics reviewed'}</button><div class="squad-toolbar"><label class="field">Formation<select class="select" data-squad-formation>${formationOptions()}</select></label><label class="field">Play style<select class="select" data-squad-style>${STYLES.map(x=>`<option value="${x}" ${career.style===x?'selected':''}>${x}</option>`).join('')}</select></label><label class="field">Team orders<select class="select" data-squad-order>${ORDERS.map(x=>`<option value="${x}" ${career.order===x?'selected':''}>${x}</option>`).join('')}</select></label><button class="btn slim" data-action="selection-preview" data-scope="xi">Assistant selection →</button><button class="btn slim" data-action="auto-lineup">Pick best XI</button><button class="btn slim" data-action="selection-preview" data-scope="bench">Review bench →</button><button class="btn slim" data-action="auto-subs">Auto Pick Subs</button></div>${formationGuide()}`;}
const SQUAD_TABS=[['lineup','Starting XI'],['planning','Squad planning'],['succession','Succession plan'],['tactics','Tactics'],['coverage','Squad cover'],['training','Training'],['squad-list','Squad list'],['profiles','Player profiles'],['development','Player development'],['youth','Youth prospects'],['conversations','Conversations'],['transfers','Transfers'],['statistics','Statistics'],['form','Form charts']];
function squadContent(tab){
 let content='';
 if(tab==='lineup') content=lineupEditor(false);
 if(tab==='planning') content=squadPlanningPanel();
 if(tab==='succession') content=successionSection();
 if(tab==='tactics') content=tacticsSection();
 if(tab==='coverage') content=coverageSection();
 if(tab==='training') content=trainingSection();
 if(tab==='squad-list') content=squadTable();
 if(tab==='profiles') content=playerProfiles();
 if(tab==='youth') content=youthSection();
 if(tab==='development') content=developmentSection();
 if(tab==='conversations') content=conversationSection();
 if(tab==='transfers') content=transfersSection();
 if(tab==='statistics') content=statisticsSection();
 if(tab==='form') content=`<p>Recent results and standout players</p><div class="list">${career.reports.slice(-5).reverse().map(r=>`<div class="row"><span>${fmtDate(r.date)} · ${html(clubName(r.opponent))}</span><b>${r.us}-${r.them}</b></div>`).join('')||'<div class="empty-note">No games played yet.</div>'}</div><div class="divider"></div><div class="list">${career.lineup.filter(Boolean).map(id=>{const p=player(id),form=career.players[id].form;return `<div class="row"><span>${html(p.name)} <small>${p.primary}</small></span><b>${form.length?(form.reduce((a,b)=>a+b,0)/form.length).toFixed(1):'—'}</b></div>`}).join('')}</div>`;
 return content;
}
function squadSection(){
 return `<span class="eyebrow">Football / Squad</span><h2>Shape your eleven</h2><button class="btn slim" data-action="route" data-section="squad" data-sub="planning">Squad planning →</button>${tabBar(SQUAD_TABS)}${squadContent(sub)}`;
}

function playerProfiles(){return `<details class="cl-help"><summary>Position colours</summary><p>Player attributes, traits and positional confidence. Position colours: green ≥90%, yellow 80–89%, orange 75–79%, red below 75% (60% effectiveness).</p></details><div class="profile-grid">${squadPlayers(career.clubId).sort((a,b)=>b.overall-a.overall).map(p=>`<button class="profile-row" data-action="focus-player" data-player="${p.id}">${shirt(p,true)}<span><b>${namedPlayer(p)}</b><small>${roleTags(p)} · ${p.overall} OVR · ${p.age} years · ${playerFitness(p.id)}% condition</small><small>${playerTraits(p).join(' · ')}</small><small>Dressing room · ${dressingRoomStyle(p)}</small></span><span>View ↗</span></button>`).join('')}</div>`}
function statisticsSection(){
 const stats=career.ui?.statsCompetition===UC_ID?(career.ucStats||{}):career.ui?.statsCompetition===CL_ID?(career.clStats||{}):career.ui?.statsCompetition===FA_ID?(career.faStats||{}):career.ui?.statsCompetition===CUP_ID?(career.cupStats||{}):career.stats;
 const entries=(statsScope==='club'?squadPlayers(career.clubId):source.players.filter(p=>career.ui?.statsCompetition===UC_ID?career.uefaCup?.entrants?.includes(owner(p.id)):career.ui?.statsCompetition===CL_ID?career.championsLeague?.entrants?.includes(owner(p.id)):isCup(career.ui?.statsCompetition)?!club(owner(p.id))?.foreign:divisionOf(career,owner(p.id))===divisionOf(career))).map(p=>({p,s:stats[p.id]||{}}));
 const value=(x,key)=>key==='overall'?x.s.ratedMinutes?(x.s.ratingTotal/x.s.ratedMinutes):0:(x.s[key]||0);
 entries.sort((a,b)=>(value(b,statsSort)-value(a,statsSort))*(statsDescending?1:-1)||value(b,'appearances')-value(a,'appearances')||a.p.name.localeCompare(b.p.name));
 const columns=[['appearances','Apps'],['starts','Starts'],['minutes','Minutes'],['goals','Goals'],['assists','Assists'],['overall','Match OVR'],['conceded','GK conceded'],['cleanSheets','Clean sheets']];
 const head=([key,label])=>`<th><button class="stat-sort ${statsSort===key?'active':''}" data-action="stats-sort" data-sort="${key}" aria-label="Sort by ${label}">${label}${statsSort===key?(statsDescending?' ↓':' ↑'):''}</button></th>`;
 return `<div class="stats-intro"><p>${isCup(career.ui?.statsCompetition)?cupName(career.ui.statsCompetition):'League'} performance · AVG is match rating, not base overall.</p><div class="tabs"><button class="btn slim" data-action="stats-competition" data-competition="league">League stats</button><button class="btn slim" data-action="stats-competition" data-competition="league-cup">League Cup stats</button><button class="btn slim" data-action="stats-competition" data-competition="fa-cup">FA Cup stats</button><button class="btn slim" data-action="stats-competition" data-competition="champions-league">CL stats</button><button class="btn slim" data-action="stats-competition" data-competition="uefa-cup">UC stats</button></div><p></p><div class="tabs"><button class="btn ${statsScope==='club'?'selected':''}" data-action="stats-scope" data-scope="club">Your club</button><button class="btn ${statsScope==='league'?'selected':''}" data-action="stats-scope" data-scope="league">${isCup(career.ui?.statsCompetition)?'All cup clubs':ownDivisionName()}</button></div></div><div class="table-wrap stats-compact-wrap"><table class="stats-compact-table"><colgroup><col style="width:48%"><col><col><col><col></colgroup><thead><tr><th>Player</th>${[['appearances','Apps'],['goals','G'],['assists','A'],['overall','AVG']].map(head).join('')}</tr></thead><tbody>${entries.map(({p,s})=>`<tr class="stats-player-row" data-player="${p.id}"><td><button data-action="${owner(p.id)===career.clubId?'focus-player':'browse-club'}" data-player="${p.id}" data-club="${owner(p.id)}" title="${html(p.name)}">${namedPlayer(p,true)}</button>${statsScope==='league'?`<small>${html(clubName(owner(p.id)))}</small>`:''}</td><td>${s.appearances||0}</td><td>${s.goals||0}</td><td>${s.assists||0}</td><td>${s.ratedMinutes?(s.ratingTotal/s.ratedMinutes).toFixed(1):'—'}</td></tr>`).join('')}</tbody></table></div><details class="full-statistics" ${fullStatisticsExpanded?'open':''}><summary>Full player stats</summary><div class="table-wrap"><table class="league-table player-stats"><thead><tr><th>Player</th><th>Club</th>${columns.map(head).join('')}</tr></thead><tbody>${entries.map(({p,s})=>`<tr class="${owner(p.id)===career.clubId?'mine':''}"><td><b>${namedPlayer(p)}</b><small>${p.primary}</small></td><td>${html(clubName(owner(p.id)))}</td><td>${s.appearances||0}</td><td>${s.starts||0}</td><td>${s.minutes||0}</td><td>${s.goals||0}</td><td>${s.assists||0}</td><td>${s.ratedMinutes?(s.ratingTotal/s.ratedMinutes).toFixed(1):'—'}</td><td>${p.primary==='GK'?(s.conceded||0):'—'}</td><td>${p.primary==='GK'?(s.cleanSheets||0):'—'}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function marketNeeds(){
 const depth=squadCover(career,squadPlayers(career.clubId).filter(p=>!career.players[p.id]?.academyOnly),slotsFor(career.formation));
 const needs=depth.rows.filter(r=>r.status!=='covered').sort((a,b)=>a.available.length-a.need-(b.available.length-b.need));
 if(!needs.length)return '';
 return `<details class="cl-needs"><summary>Search by need · ${needs.map(r=>r.pos).join(' / ')}</summary><div>${needs.map(r=>`<button class="btn slim" data-action="market-role" data-role="${r.pos}">${r.pos} · ${r.status==='short'?'Short':'No spare'}</button>`).join('')}</div></details>`;
}
function marketRole(role){
 const field=root.querySelector('[data-transfer-filter="position"]');
 if(!field)return;
 field.value=role;
 transferFilters.position=role;
 transferLimit=50;
 refreshTransferResults();
 field.scrollIntoView({block:'center'});
 field.focus({preventScroll:true});
}
function comparisonSelection(p){
 const rows=transferPositionCover(p,owner(p.id)===career.clubId).filter(r=>r.available).slice(0,3);
 const peers=(career.hotList||[]).map(player).filter(x=>x&&x.id!==p.id&&(x.primary==='GK')===(p.primary==='GK')&&!rows.some(r=>r.player.id===x.id));
 const pick=(x,note)=>`<button class="btn slim" data-action="comparison-select" data-player="${x.id}" aria-pressed="${comparisonOther===x.id}">${html(x.name)}<small>${note}</small></button>`;
 return `<div class="cl-peers">${rows.length?`<b>Squad options · ${p.primary}</b><div>${rows.map(r=>pick(r.player,(r.starting?'XI':career.bench.includes(r.player.id)?'Bench':'Reserves')+' · '+Math.round(r.rating))).join('')}</div>`:'<p>No available cover for this position.</p>'}${peers.length?`<details><summary>Compare with hot list (${peers.length})</summary><div>${peers.map(x=>pick(x,x.primary+' · '+scoutRating(x,owner(x.id)))).join('')}</div></details>`:''}</div>`;
}
function positionComparison(p,q){
 if(!q||(p.primary==='GK')!==(q.primary==='GK'))return '';
 const keys=({GK:['Reflexes','Handling','Positioning'],CB:['Marking','Heading','Tackling'],ST:['Finishing','Pace','Heading'],DM:['Interceptions','Tackling','Passing'],CM:['Passing','Stamina','Interceptions'],AM:['Passing','Dribbling','Finishing']})[p.primary]||(['LB','RB'].includes(p.primary)?['Tackling','Pace','Stamina']:['Pace','Dribbling','Passing']);
 const estimate=(x,k)=>attributeEstimate(x,k,career.scoutingFunding||0,owner(x.id)===career.clubId);
 const cell=(a,b)=>`<span class="${a.low>b.high?'cl-better':''}">${a.low===a.high?a.low:a.low+'–'+a.high}</span>`;
 const gap=p.wage-q.wage;
 return `<section class="cl-key">${keys.map(k=>{const a=estimate(p,k),b=estimate(q,k);return `<div>${cell(a,b)}<b>${k}</b>${cell(b,a)}</div>`}).join('')}<p>${gap?html(p.name)+' · '+fmtMoney(Math.abs(gap))+(gap>0?' more':' less')+' per week':'Same weekly wage'}</p></section>`;
}
function prefersToStay(p){
 const state=career.players[p.id]||{};
 return !career.contracts?.[p.id]?.stalled&&playerCharacter(career,p).motive==='settled'&&!career.transferList?.includes(p.id)&&!state.request&&(state.happiness??70)>=60;
}
function expiryOffer(p){
 if(!p||p.freeAgent||p.academy||career.loans?.[p.id]||owner(p.id)===career.clubId)return null;
 const state=career.players[p.id]||{},end=contractEnd(career,p);
 if(state.retired||state.unregistered||state.academyOnly||(state.retirementAfterSeason||Infinity)<=career.season||end<career.date||end.slice(5)!=='06-30')return null;
 if(career.futureTransfers?.some(t=>t.id===p.id&&t.status==='agreed'))return null;
 const year=end.slice(0,4),arrival=year+'-07-01',opens=year+'-01-01';
 const settled=prefersToStay(p);
 const rival=career.summerTalks?.find(r=>r.id===p.id&&r.from===owner(p.id));
 return {end,arrival,opens,settled,rival,ready:career.date>=opens&&!settled};
}
function expiryReview(o,p){
 const d=expiryOffer(p);
 if(!d?.ready)return '<div class="overlay transfer-review-overlay"><div class="modal">This approach is no longer available.<button class="btn" data-action="close-transfer-review">Close</button></div></div>';
 return `<div class="overlay transfer-review-overlay" role="dialog" aria-modal="true" aria-label="Pre-contract"><div class="modal"><button class="panel-close" data-action="close-transfer-review" aria-label="Close">×</button><span class="eyebrow">Pre-contract · No transfer fee</span><h2>${namedPlayer(p)}</h2><p>${html(clubName(o.clubId))} · Ends ${fmtDate(d.end)}</p><p><strong>Joins ${fmtDate(d.arrival)}</strong> · Wages start on arrival.</p>${d.rival?`<p><b>Rival terms</b> · Decision ${fmtDate(d.rival.until)}<br>${d.rival.bids.map(b=>html(clubName(b.to))+' · '+fmtMoney(b.wage)+'/wk · '+(b.role==='starter'?'Starter':'Rotation')).join('<br>')}<br>Priority · ${html(playerCharacter(career,p).priority)}</p>`:''}${personalTermsPanel(o,p)}<button class="btn primary" data-action="expiry-confirm" data-id="${p.id}" ${validIncomingQuote(o,p)?'':'disabled'}>Confirm free move</button></div></div>`;
}
function handleExpiryAction(el){
 const action=el.dataset.action;
 if(!['expiry-open','expiry-confirm'].includes(action))return false;
 if(el.disabled||match||calendarAdvancing)return true;
 const p=player(el.dataset.id),d=expiryOffer(p);
 if(!d?.ready){toast('Pre-contract unavailable. Check the current deal.');return true}
 if(action==='expiry-open'){
  transferReview={id:p.id,clubId:owner(p.id),incoming:true,fee:0,expiryOnly:true};render();return true;
 }
 const o=transferReview;
 if(!o?.expiryOnly||o.clubId!==owner(p.id)||!validIncomingQuote(o,p)){toast('Agree terms again first.');return true}
 const booked=(career.futureTransfers||[]).filter(x=>x.to===career.clubId&&x.status==='agreed');
 const terms=o.personalTerms;
 if(weeklyWages()+booked.reduce((n,x)=>n+(x.wage||0),0)+terms.wage>career.balance/4){toast('You need four weeks of payroll cover including future signings.');return true}
 if(squadSpace(career,source).total+booked.length>=registrationLimit(career)){toast('Free a squad place before committing.');return true}
 if(d.rival&&rivalWins(career,source,p,terms)){
  toast('Prefers '+clubName(d.rival.bids[0].to)+'. Improve the role or wage before '+fmtDate(d.rival.until)+'.');return true;
 }
 if(d.rival)career.summerTalks=career.summerTalks.filter(r=>r.id!==p.id);
 career.futureTransfers??=[];
 career.futureTransfers.push({id:p.id,from:o.clubId,to:career.clubId,fee:0,wage:terms.wage,role:terms.role,years:terms.years,arrival:d.arrival,status:'agreed',preContract:true});
 for(const bid of career.offers||[])if(bid.id===p.id&&bid.incoming&&['new','counter'].includes(bid.status))bid.status='rejected';
 career.news.push({date:career.date,kind:'transfer',important:true,text:p.name+' has signed a pre-contract. Joins '+fmtDate(d.arrival)+' for no fee at '+fmtMoney(terms.wage)+'/week.'});
 transferReview=null;save();render();toast('Agreed · Joins '+fmtDate(d.arrival));return true;
}

function transferResults(){
 const scoutDate=nextFixture()?.date||career.date;const matches=searchLeaguePlayers(source.players,career,transferFilters),found=transferFilters.expiry?matches.filter(p=>expiryOffer(p)):matches,rows=found.slice(0,transferLimit);
 return {count:found.length,markup:rows.map(p=>{const own=owner(p.id)===career.clubId,loan=!!career.loans[p.id],offer=expiryOffer(p),soon=offer&&contractStatus(career,p).days<=366;return `<div class="transfer-row league-player-row" data-result-player="${p.id}"><label class="hot-list-check"><input type="checkbox" data-hot-player="${p.id}" aria-label="Hot list: ${html(p.name)}" ${career.hotList.includes(p.id)?'checked':''}><span>Hot list</span></label><span><b>${namedPlayer(p)}</b><small>${p.freeAgent?'Free agent':html(clubName(owner(p.id)))} · ${p.age}y · ${roleTags(p)} · ${scoutRating(p,owner(p.id),scoutDate)} OVR</small><small>${p.freeAgent?'No fee':'Est. '+fmtMoney(estimatedBid(p,career))} · ${fmtMoney(p.wage)}/wk · ${p.freeAgent?'Available':career.transferList.includes(p.id)?'Listed':'Not listed'}${loan?' · On loan':''}</small>${soon?`<small>${career.contracts?.[p.id]?.stalled?'Talks stalled · ':''}${offer.rival?'Rival bids · Decision '+fmtDate(offer.rival.until)+' · ':''}Ends ${fmtDate(offer.end)} · ${offer.settled?'Prefers to stay':offer.ready?'Free from '+fmtDate(offer.arrival):'Talks from '+fmtDate(offer.opens)}</small>`:''}</span><div class="league-player-actions">${offer?.ready?`<button class="btn slim primary" data-action="expiry-open" data-id="${p.id}">Pre-contract</button>`:''}<button class="btn slim" data-action="compare-player" data-player="${p.id}">Compare</button>${own?'<small>Your player</small>':loan?'<small>On loan</small>':p.freeAgent?`<button class="btn slim primary" data-action="bid" data-id="${p.id}">Offer terms</button>`:`<button class="btn slim" data-action="inquire" data-id="${p.id}">Enquire</button><button class="btn slim primary" data-action="bid" data-id="${p.id}">Bid</button>`}</div></div>`}).join('')||'<div class="empty-note">No players match these filters.</div>'};
}
function advancedFilterCount(f){
 return ['expiry','feeMax','valueMin','valueMax','ageMin','ageMax','ratingMin','ratingMax'].filter(key=>f[key]!=null&&f[key]!=='').length;
}
function transferSearchPanel(){
 const f=transferFilters,results=transferResults();
 const activeFilters=advancedFilterCount(f);
 const number=(key,label)=>`<label class="field">${label}<input class="input" type="number" min="0" step="${key.startsWith('value')?'1000':'1'}" data-transfer-filter="${key}" value="${html(f[key])}"></label>`;
 const options=(items,value)=>items.map(([id,label])=>`<option value="${id}" ${value===id?'selected':''}>${label}</option>`).join('');
 return `<section class="league-search"><h3>Find a player</h3><div class="cl-market-tabs">${[['free','Free agents'],['listed','Listed'],['expiry','Expiring'],['hotOnly','Hot list']].map(([key,label])=>`<button class="btn slim" data-action="market-toggle" data-key="${key}" aria-pressed="${key==='expiry'?!!f.expiry:key==='hotOnly'?!!f.hotOnly:f.listed===key}">${label}</button>`).join('')}</div><div class="transfer-filters market-main"><label class="field">Name<input class="input" type="search" data-transfer-filter="name" value="${html(f.name)}" placeholder="Player name"></label><label class="field">Status<select class="select" data-transfer-filter="listed">${options([['all','All players'],['listed','Transfer listed'],['unlisted','Not listed'],['free','Free agents · wages only'],['contracted','Contracted players']],f.listed)}</select></label><label class="field">Position<select class="select" data-transfer-filter="position">${options([['all','Any position'],['GK','Goalkeeper'],['defence','Defence'],['midfield','Midfield'],['attack','Attack'],...['LB','CB','RB','DM','CM','AM','LW','RW','ST'].map(pos=>[pos,pos])],f.position)}</select></label><label class="field">Sort by<select class="select" data-transfer-filter="sort">${options([['rating','Highest rating'],['fee','Lowest fee'],['value','Highest value'],['age','Youngest'],['name','Name A–Z']],f.sort)}</select></label></div><details class="market-extra" ${activeFilters?'open':''}><summary>More filters <span data-filter-count>${activeFilters?'('+activeFilters+')':''}</span></summary><div class="transfer-filters"><label class="field">Contract ends within<select class="select" data-transfer-filter="expiry">${options([['','Any contract'],['183','6 months'],['366','12 months']],f.expiry)}</select></label>${number('feeMax','Maximum fee (£)')}${number('valueMin','Minimum value (£)')}${number('valueMax','Maximum value (£)')}${number('ageMin','Minimum age')}${number('ageMax','Maximum age')}${number('ratingMin','Minimum rating')}${number('ratingMax','Maximum rating')}</div></details><div class="transfer-search-tools"><label hidden class="hot-only"><input type="checkbox" data-transfer-filter="hotOnly" ${f.hotOnly?'checked':''}>Hot list</label><button class="btn slim ghost" data-action="reset-transfer-filters">Clear filters</button><span class="muted" id="transfer-result-count">${results.count} players</span></div><div class="transfer-list" id="league-search-results">${results.markup}</div><button class="btn slim" data-action="more-transfer-results" ${results.count<=transferLimit?'hidden':''}>Show more players</button></section>`;
}
function refreshTransferResults(){
 clearTimeout(transferFilterTimer);transferFilterTimer=null;
 const target=root.querySelector('#league-search-results');if(!target)return;
 for(const btn of root.querySelectorAll('.cl-market-tabs button')){
  const key=btn.dataset.key;btn.setAttribute('aria-pressed',String(key==='expiry'?!!transferFilters.expiry:key==='hotOnly'?!!transferFilters.hotOnly:transferFilters.listed===key));
 }
 const count=root.querySelector('[data-filter-count]'),n=advancedFilterCount(transferFilters);
 if(count)count.textContent=n?'('+n+')':'';
 const results=transferResults();target.innerHTML=results.markup;root.querySelector('#transfer-result-count').textContent=`${results.count} players`;
 root.querySelector('[data-action="more-transfer-results"]').hidden=results.count<=transferLimit;
}
let transferFilterTimer=null;
function handleTransferFilter(el){if(!el.dataset.transferFilter)return false;const value=el.type==='checkbox'?el.checked:el.value;if(transferFilters[el.dataset.transferFilter]===value)return true;transferFilters[el.dataset.transferFilter]=value;transferLimit=50;clearTimeout(transferFilterTimer);if(el.type==='search'||el.type==='number'){transferFilterTimer=setTimeout(()=>{transferFilterTimer=null;refreshTransferResults();},150);}else refreshTransferResults();return true}
function transferProfile(p){const state=playerState(p.id),stats=career.stats[p.id]||{},form=state.form||[];return `${p.primary} · ${p.overall} OVR · ${ratingRole(p)} · ${stats.starts||0} starts / ${stats.appearances||0} apps · Form ${form.length?(form.reduce((a,b)=>a+b,0)/form.length).toFixed(1):'—'} · ${MOODS[moodLevel(p.id)][1]} · ${html(state.reason||'Content with their squad role.')} · Contract ${contractStatus(career,p).rolling?'rolling weekly':'until '+contractEnd(career,p)} · Wage ${fmtMoney(p.wage)}/week`}
function recommendationKey(x){return [x.p.id,owner(x.p.id),x.fee,x.p.wage,x.assessment.role,x.p.overall].join(':');}
function recommendationState(x){const v=career.ui.recommendationReviews?.[recommendationKey(x)];return ['viewed','dismissed'].includes(v)?v:'new';}
function setRecommendationState(key,state){if(typeof key!=='string'||key.length>160||!['viewed','dismissed'].includes(state))return;career.ui.recommendationReviews??={};career.ui.recommendationReviews[key]=state;}
function refreshRecommendationPanel(){const box=root.querySelector('[data-recruitment-content]');if(box)box.innerHTML=recruitmentPanel(true);}
function recruitmentPanel(open=false){if(!open)return '<details class="recruitment-lazy"><summary>Recommended signings</summary><div data-recruitment-content></div></details>';const rec=recruitmentRecommendations(career,source.players,slotsFor(career.formation),scoutKey(career.clubId),recruitmentPosition),space=squadSpace(career,source),visible=rec.rows.filter(x=>career.ui.showDismissedRecommendations||recommendationState(x)!=='dismissed');return `<details class="recruitment-panel" ${open?'open':''}><summary>Recommended signings · ${visible.length} options</summary><p class="compact-note">Estimated bids reserve four weeks of payroll. Clubs may counter.</p><label class="recruitment-filter">Find cover for <select data-recruitment-position><option value="priority" ${recruitmentPosition==='priority'?'selected':''}>Squad priorities</option>${['GK','LB','CB','RB','DM','CM','AM','LW','RW','ST'].map(pos=>`<option value="${pos}" ${recruitmentPosition===pos?'selected':''}>${pos}</option>`).join('')}</select></label>${space.total>=registrationLimit(career)?'<p class="decision-alert">All active squad places are occupied. Sell or loan out a player before completing a signing.</p>':''}<label class="assistant-choice"><input type="checkbox" data-show-dismissed-recommendations ${career.ui.showDismissedRecommendations?'checked':''}> Show dismissed suggestions</label><p class="compact-note">Suggestions return when terms or player details change.</p><div class="recommendation-list">${visible.map(x=>{const {p,fee,assessment:a}=x;return `<article class="recommendation-card"><div><small class="recommendation-status">${recommendationState(x)==='new'?'New suggestion':recommendationState(x)==='viewed'?'Viewed':'Dismissed'}</small><b>${namedPlayer(p)}</b><span>Age ${p.age} · ${html(clubName(owner(p.id)))} · ${a.role}</span><span>${a.low}–${a.high} estimated effective ability · ${SCOUT_LEVELS[career.scoutingFunding||0].name}</span><p>${a.row?.status==='short'?'Fills a shortage':a.row?.status==='thin'?'Adds a spare option':a.row?.expiring.length?'Covers expiring deals':'Adds competition'} · ${signingVerdict(a)}</p><span>Est. bid ${fmtMoney(fee)} · ${fmtMoney(p.wage)}/wk</span>${!p.freeAgent&&contractStatus(career,p).days<=366&&!sellingPosition(p,{future:true}).blocked?`<small>Future option · ${fmtDate(nextSigningDay(career.date))}</small>`:''}${recruitmentContext(p,a.role,a)}</div><div class="recommendation-actions"><label><input type="checkbox" data-hot-player="${p.id}" ${career.hotList.includes(p.id)?'checked':''}> Hot list</label><button class="btn slim" data-action="bid" data-id="${p.id}" data-role="${a.role}" data-recommendation-key="${html(recommendationKey(x))}">Review →</button><button class="btn slim" data-action="recommendation-viewed" data-key="${html(recommendationKey(x))}">Mark viewed</button><button class="btn slim ghost" data-action="recommendation-dismiss" data-key="${html(recommendationKey(x))}">Dismiss</button></div></article>`}).join('')||`<p>${rec.rows.length?'Suggestions for this search were dismissed. Tick Show dismissed suggestions to review them.':'No available players meet this position and cash-reserve limit.'} ${rec.needs.length?'Try another position or revisit after raising funds.':'Your formation has no current cover or expiry priorities; choose a position to browse.'} Full league search remains below.</p>`}</div></details>`}
function scoutSigningProfile(p){const season=career.stats?.[p.id];
 const line=season?.appearances?' · League this season · '+season.appearances+' apps · '+season.goals+' goals · '+season.assists+' assists':'';
 const rating=scoutEstimate(p,career.scoutingFunding||0,scoutKey(career.clubId));return `${p.primary} · ${rating.low}–${rating.high} estimated ability${line} · ${clubAvailability(p.id)} · Contract ${contractStatus(career,p).rolling?'rolling weekly':'until '+contractEnd(career,p)} · Wage ${fmtMoney(p.wage)}/week`;}
function signingVerdict(a){return a.upgrade==='new-option'?'No suitable available competitor':a.upgrade==='likely-upgrade'?'Scouts suggest an upgrade':a.upgrade==='cover'?'Extra cover; below your best option':'Ability overlaps your best option';}
function signingAdvice(p,o){const a=signingAssessment(career,source.players,slotsFor(career.formation),p,scoutKey(career.clubId),o.role),slots=slotsFor(career.formation),before=squadCover(career,squadPlayers(career.clubId),slots),after=squadCover(career,[...squadPlayers(career.clubId),p],slots),space=squadSpace(career,source);return `<section class="signing-advice"><h3>Assistant assessment · ${a.role}</h3><p><b>${signingVerdict(a)}.</b> ${a.low}–${a.high} estimated effective ability${a.best?` against ${a.current} for ${html(a.best.name)}`:''}. ${a.estimate.confidence}; estimates can be wrong.</p><p>${a.row?.status==='short'?'This position currently has too few suitable available players.':a.row?.status==='thin'?'This position currently has no spare suitable player.':a.row?.expiring.length?'This position has expiring contracts to consider.':'This adds competition to a covered position.'} Formation cover ${before.filled}/${before.total} → ${after.filled}/${after.total}.</p><div class="table-wrap signing-comparison"><table><thead><tr><th>Competes with</th><th>Effective</th><th>CND</th></tr></thead><tbody>${a.peers.map(x=>`<tr><td>${html(shortPlayerName(x))}<small>${clubAvailability(x.id)}</small></td><td>${Math.round(x.overall*positionRatio(x,a.role))}</td><td>${playerFitness(x.id)}%</td></tr>`).join('')||'<tr><td colspan="3">No suitable competitors in this role.</td></tr>'}</tbody></table></div><p class="compact-note">Effective ability includes positional suitability; condition is physical readiness. ${space.total>=registrationLimit(career)?'A senior squad place must be freed first.':`${registrationLimit(career)-space.total} active squad place${registrationLimit(career)-space.total===1?'':'s'} available.`} Current wage carries into a signing; renewals are in Finances → Contracts.</p></section>`}
function selectionProposal(scope){const plan=scope==='plan'&&match?matchPlan(clubStyle(opposition(match,career.clubId)),clubShape(opposition(match,career.clubId))):null,formation=plan?.formation||career.formation,picks=scope==='rotation'?rotationPicks():scope==='bench'?{lineup:[...career.lineup],bench:pickBalancedBench(squadPlayers(career.clubId).filter(p=>!career.lineup.includes(p.id)),7,career.formation)}:bestLineup(career.clubId,formation,true),slots=slotsFor(formation),changes=picks.lineup.flatMap((id,i)=>{const old=career.lineup[i],p=player(id),previous=player(old);if(id===old&&formation===career.formation)return [];const reason=!p?'No eligible player available.':positionRatio(p,slots[i])<.75?'No suitable cover; this uses an unfamiliar position.':!previous?'Fill the vacant place.':!eligible(old)?'Replace an injured or suspended player.':formation!==career.formation?'Suitable option for the proposed formation.':playerFitness(old)<80&&playerFitness(id)>playerFitness(old)?'Fitter available alternative.':positionRatio(previous,slots[i])<.75?'Improve positional suitability.':'Balance effective ability and condition.';return [{id,old,pos:slots[i],reason}]});const all=[...picks.lineup,...picks.bench],valid=picks.lineup.length===11&&picks.bench.length===7&&all.every(id=>id&&eligible(id))&&new Set(all).size===18;return {scope,plan,formation,picks,changes,valid}}
function selectionPreviewPanel(){if(!selectionPreview)return '';const a=selectionProposal(selectionPreview),added=a.picks.bench.filter(id=>id&&!career.bench.includes(id));return `<div class="overlay selection-preview-overlay" role="dialog" aria-modal="true" aria-label="Assistant selection"><div class="modal"><button class="panel-close" data-action="close-selection" aria-label="Close assistant selection">×</button><h2>Assistant selection</h2><p class="compact-note">${a.formation} · ${a.plan?`${a.plan.style} · ${a.plan.order}. ${html(a.plan.reason)}`:a.scope==='rotation'?'Changes only starters flagged by the workload / condition review where a suitable fitter replacement is available. Bench cover is rebuilt.':'Balances positional ability and condition. Injured and suspended players are excluded.'} Your selection changes only when you apply it.</p>${a.scope!=='bench'?`<div class="selection-suggestions">${a.changes.map(x=>`<div><b class="${x.id?'suit-'+suitabilityColour(player(x.id),x.pos):'suit-red'}">${x.pos} · ${html(player(x.id)?.name||'Vacant')}</b><small>${x.old?`Replaces ${html(player(x.old)?.name||'vacant')} · `:''}${html(x.reason)}${x.id?` ${player(x.id).overall} OVR · ${playerFitness(x.id)}% CND`:''}</small></div>`).join('')||'<p>No XI changes recommended.</p>'}</div>`:''}<h3>Bench cover</h3><p class="compact-note">Goalkeeper, defensive, midfield and attacking cover where available. ${added.length?'New selections: '+added.map(id=>html(player(id)?.name||'Vacant')).join(', ')+'.':'No changes to the substitutes.'}</p><details><summary>Full proposed XI & bench</summary>${compactPlayers(a.picks.lineup,{positions:slotsFor(a.formation)})}<p class="compact-note">Bench: ${a.picks.bench.map(id=>html(player(id)?.name||'Vacant')).join(' · ')}</p></details>${!a.valid?'<p class="decision-alert">There are not enough eligible players to fill all 18 places. Review the squad manually.</p>':''}<div class="modal-actions"><button class="btn primary" data-action="apply-selection" ${!a.valid?'disabled':''}>Apply ${a.scope==='bench'?'bench':'selection'}</button><button class="btn" data-action="close-selection">Keep my selection</button></div></div></div>`}
function preMatchBrief(){if(!match)return '';const opponent=opposition(match,career.clubId),shape=clubShape(opponent),style=clubStyle(opponent),plan=matchPlan(style,shape),pool=squadPlayers(career.clubId),unavailable=pool.filter(p=>!eligible(p.id)),slots=slotsFor(career.formation),unsuited=career.lineup.map((id,i)=>({p:player(id),pos:slots[i]})).filter(x=>x.p&&positionRatio(x.p,x.pos)<.75),tired=career.lineup.map(player).filter(p=>p&&playerFitness(p.id)<80),cover=squadCover(career,pool,slots),opponentMissing=squadPlayers(opponent).filter(p=>!eligible(p.id)),lineup=bestLineup(opponent,shape).lineup.map(player).filter(Boolean),threats=lineup.filter(p=>['ST','LW','RW','AM'].includes(p.primary)).sort((a,b)=>scoutEstimate(b,career.scoutingFunding,scoutKey(opponent)).centre-scoutEstimate(a,career.scoutingFunding,scoutKey(opponent)).centre).slice(0,2);return `<details class="prematch-brief" ${preMatchBriefOpen?'open':''}><summary>Match briefing · ${shape} · ${validLineup()?'XI & bench ready':'Lineup needs changes'}</summary>${formationComparison()}<div class="brief-grid"><section><h3>Opponent · ${html(clubName(opponent))}</h3><p>${shape} · ${html(style)} · ${SCOUT_LEVELS[career.scoutingFunding||0].name} estimates.</p><p><b>Threats:</b> ${threats.map(p=>html(p.name)+' ('+p.primary+', '+scoutRating(p,opponent)+')').join(' · ')||'No clear attacking standout.'}</p><p><b>Unavailable:</b> ${opponentMissing.map(p=>html(p.name)+' · '+clubAvailability(p.id)).join('; ')||'None reported.'}</p><h3>Suggested plan</h3><p>${plan.formation} · ${plan.style} · ${plan.order}</p><p>${html(plan.reason)}</p><small>Advice is not applied automatically. Use players suited to the suggested roles.</small><button class="btn slim" data-action="selection-preview" data-scope="plan">Suggested plan →</button></section><section><h3>Your readiness · ${career.formation}</h3><button class="btn slim" data-action="selection-preview" data-scope="xi">Suggested XI →</button><p><b>Unavailable:</b> ${unavailable.map(p=>html(p.name)+' · '+clubAvailability(p.id)).join('; ')||'None.'}</p><p><b>Condition below 80%:</b> ${tired.map(p=>html(p.name)+' '+playerFitness(p.id)+'%').join(', ')||'None in the XI.'}</p><p><b>Unfamiliar positions:</b> ${unsuited.map(x=>html(x.p.name)+' at '+x.pos).join(', ')||'None in the XI.'}</p><p>${cover.filled}/${cover.total} places can be filled by different suitable available players. ${!validLineup()?'Replace unavailable players and check all 18 selections before kick-off.':'Your XI and seven substitutes are eligible.'}</p></section></div>${matchOpponentPanel()}</details>`}

function nextSigningDay(date){
 const year=Number(date.slice(0,4));
 return (year+(date.slice(5)>='07-01'?1:0))+'-07-01';
}
function marketDates(date){
 const year=Number(date.slice(0,4)),closed=date.slice(5)>='04-01'&&date.slice(5)<'07-01';
 return closed?'Main window closed · Reopens '+fmtDate(year+'-07-01'):'Transfer window open · Through '+fmtDate((year+(date.slice(5)>='07-01'?1:0))+'-03-31');
}
function marketStrip(date,calendar=false){
 const booked=(career.futureTransfers||[]).filter(d=>d.to===career.clubId&&d.status==='agreed'&&(!calendar||d.arrival===date)).sort((a,b)=>a.arrival.localeCompare(b.arrival));
 const quiet=date.slice(5)>='04-01'&&date.slice(5)<'07-01';
 return `<div class="compact-note"><strong>${marketDates(date)}</strong>${quiet?'<br>Other clubs pause paid deals with each other. You can still bid.':''}${booked.map(d=>`<div><strong>${html(player(d.id)?.name||'Signing')} · Joins ${fmtDate(d.arrival)}</strong><br>Fee paid · ${fmtMoney(d.wage??player(d.id)?.wage??0)}/wk from arrival</div>`).join('')}</div>`;
}
function rumourMill(){
 const stories=pressStories(career,source),name=id=>html(clubName(id));
 const relevant=stories.filter(s=>s.ours&&s.status==='Linked').length;
 const card=s=>{
  const buyers=s.buyers.map(name).join(' and '),p=html(s.p.name),where=(s.dest!==s.from&&s.from!=='FREE'?'From ':'')+name(s.from);
  const lead=s.buyers.length>1?buyers+' linked with the same target.':
   s.kind==='loan'?buyers+' weighing up a loan move.':s.kind==='free'?buyers+' eye a free signing.':
   s.angle==='listed'?buyers+' following the transfer-listed '+html(s.p.primary)+'.':
   s.angle==='request'?buyers+' linked after a transfer request.':
   s.angle==='fit'?buyers+' see a fit for their system.':
   [buyers+' keeping tabs on the player.',buyers+' considering a move.','A possible target for '+buyers+'.'][Number(s.date.slice(-2))%3];
  const pending=career.summerTalks?.find(r=>r.id===s.p.id&&r.from===s.from);
  const summer=career.futureTransfers?.find(t=>t.id===s.p.id&&t.status==='agreed'&&t.from===s.from);
  const detail=s.status==='Renewed'?'Staying at '+name(s.from)+' after fresh terms.':summer?name(summer.to)+' · Joins '+fmtDate(summer.arrival):pending?pending.bids.map(b=>name(b.to)).join(' and ')+' · Decision '+fmtDate(pending.until):s.dest!==s.from?name(s.dest)+(s.fee>0?' · '+fmtMoney(s.fee):'')+(s.status==='Moved elsewhere'?' · Linked with '+buyers:''):
   s.live.length?'Offer from '+s.live.map(name).join(' and '):s.status==='Gone quiet'?'No fresh approach from '+buyers+'.':s.status==='Rejected'?'Offer turned down · '+buyers:lead;
  const follow=owner(s.p.id)===career.clubId?'<small style="color:#ffe08a">Your squad</small>':`<label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;cursor:pointer"><input style="width:20px;height:20px;accent-color:#e5484f" type="checkbox" data-hot-player="${html(s.p.id)}" aria-label="Hot list: ${p}" ${s.watched?'checked':''}>Hot list</label>`;
  return `<article style="padding:.6rem 10px;border-top:1px solid #527189;overflow-wrap:anywhere"><small style="display:flex;justify-content:space-between;gap:.3rem"><strong style="color:#ffe08a">${s.status}</strong>${fmtDate(s.updated)}</small><b>${p} · ${html(s.p.primary)}</b> <small>${where}</small><div>${detail}</div><div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-top:4px">${follow}<button class="btn slim" style="min-height:44px" data-action="compare-player" data-rumour="yes" data-player="${html(s.p.id)}" aria-label="Compare ${p}">Compare</button></div></article>`;
 };
 return `<details class="cl-help"><summary style="min-height:44px;padding:.65rem 10px;cursor:pointer">Rumour Mill${relevant?' · '+relevant+' at your club':stories.length?' · '+stories.length:''}</summary>${stories.length?stories.slice(0,5).map(card).join(''):'No fresh links. Check back as the season unfolds.'}${stories.length>5?'<details><summary style="padding:.8rem 0">More stories</summary>'+stories.slice(5).map(card).join('')+'</details>':''}</details>`;
}

function transferDesk(){
 const open=(career.offers||[]).filter(o=>['pending','new','counter'].includes(o.status));
 const replies=(career.news||[]).filter(n=>n.kind==='offer'&&n.clubId===career.clubId&&n.date>=addDays(career.date,-30)&&
 (n.counterReply||/your counter proposal/i.test(n.text))).slice(-5).reverse();
 if(!open.length&&!replies.length)return '';
 return `<section class="bid-desk"><h3>Transfer desk</h3>${open.map(o=>{
 const waiting=o.status==='pending';
 const label=waiting?'Awaiting reply':o.incoming?'Signing decision':o.counterSent?'Fee agreed · confirm sale':'Offer to review';
 return `<article><strong>${html(player(o.id)?.name||'Player')} · ${fmtMoney(o.fee)}</strong><div>${html(clubName(o.clubId))} · ${label}</div>${waiting?'<small>Reply expected '+fmtDate(addDays(o.counterSent||career.date,1))+'</small>':`<button class="btn slim" data-action="review-offer" data-id="${html(o.id)}" data-club="${html(o.clubId)}">Review offer</button>`}</article>`;
 }).join('')}${replies.map((n,i)=>`<details ${i?'':'open'}><summary>${fmtDate(n.date)} · ${html(player(n.playerId)?.name||'Counteroffer')} · ${n.counterReply==='accepted'||/accepted your counter proposal/i.test(n.text)?'Fee accepted':'Declined'}</summary><p>${html(n.text)}</p></details>`).join('')}</section>`;
}
function transfersSection(){
 career.hotList??=[];
 const my=squadPlayers(career.clubId).sort((a,b)=>b.overall-a.overall);
 return `${marketStrip(career.date)}${transferDesk()}${marketNeeds()}${rumourMill()}<details class="cl-help"><summary>Making an offer</summary><p>Scout the division, inquire about availability, and negotiate a fee. Clubs can accept, reject or counter an offer.</p></details>${recruitmentPanel()}<h3>Transfer proposals</h3><div class="list">${career.offers.filter(o=>o.status==='new'||o.status==='counter').map(o=>`<div class="transfer-row transfer-proposal"><span><b>${html(player(o.id).name)}</b><small>${o.incoming?'Your bid to '+html(clubName(o.clubId)):html(clubName(o.clubId))+' bid'} · ${fmtMoney(o.fee)} ${o.status==='counter'?'counteroffer':'offer'}</small><small class="proposal-profile">${o.incoming?scoutSigningProfile(player(o.id)):transferProfile(player(o.id))}</small></span><div class="proposal-actions"><button class="btn slim primary" data-action="accept-offer" data-id="${o.id}" data-club="${o.clubId}">Accept</button><button class="btn slim" data-action="review-offer" data-id="${o.id}" data-club="${o.clubId}">Review</button><button class="btn slim ghost" data-action="reject-offer" data-id="${o.id}" data-club="${o.clubId}">Reject</button></div></div>`).join('')||'<div class="empty-note">No proposals waiting.</div>'}</div><details class="transfer-listing"><summary>Your squad · ${my.length} players · transfer listing</summary><div class="transfer-list">${my.map(p=>`<div class="transfer-row"><span><b>${namedPlayer(p)}</b><small>${roleTags(p)} · ${p.overall} OVR · value ${fmtMoney(transferValue(p))}</small></span><button class="btn slim ${career.transferList.includes(p.id)?'selected':''}" data-action="list-player" data-id="${p.id}">${career.transferList.includes(p.id)?'Listed ✓':'List'}</button></div>`).join('')}</div></details>${transferSearchPanel()}`;
}
function kitAsset(team,keeper=false,away=false){if(club(team)?.foreign)return europeanKit(club(team),keeper,away);return `assets/kits/kit-shirt-${club(team)?.kitIndex||1}-${keeper?2:away?1:0}.svg`;}
function shirt(p,compact=false){const team=p?owner(p.id):career?.clubId||setup.clubId,away=!!match&&team===match.away;return `<span class="shirt period-shirt ${compact?'shirt-small':''}"><img src="${kitAsset(team,p?.primary==='GK',away)}" alt="" aria-hidden="true"><b>${p?html(p.number):'–'}</b></span>`;}

function playerPanel(){
 if(isStreamlined())return streamlinedPlayerPanel();
 if(!instructionPlayer||owner(instructionPlayer)!==career.clubId)return '';
 const p=player(instructionPlayer),state=playerState(p.id),role=ratingRole(p),[face,label]=MOODS[moodLevel(p.id)];
 return `<div class="player-panel" role="dialog" aria-label="${html(p.name)} instructions"><button class="panel-close" data-action="close-player-panel" aria-label="Minimise player details">−</button><span class="eyebrow">Player / ${html(role)}</span><h3>${namedPlayer(p)} · ${p.primary} · ${p.overall} OVR</h3>${attributePanel(p)}<span class="player-age">Age ${p.age} · CND ${playerFitness(p.id)}% · FORM ${recentForm(p.id)?.toFixed(1)||'—'}</span><p>Wage ${fmtMoney(p.wage)}/week · Contract ${contractStatus(career,p).rolling?'rolling weekly':'until '+contractEnd(career,p)}</p>${state.retirementAfterSeason?`<p class="muted">Plans to retire after season ${state.retirementAfterSeason}.</p>`:''}${state.positionTrial?`<p class="muted">Positional trial: ${state.positionTrial} · ${state.trialMinutes||0} minutes in that role.</p>`:''}<p>${face} ${label}: ${html(state.reason||'Content with their squad role.')} ${state.ambitious&&role==='Fringe'?'Wants more playing time.':''}</p>${suspensionBadge(p.id)}${cupTiedBadge(p.id)}${state.injuryDays?`<p class="medical-note"><span class="med-cross">✚</span> ${html(state.injuryType||'Injury')} · ${state.injuryDays} days remaining (${injuryLength(state.injuryDays)})</p>`:''}<label class="field">Individual instruction<select class="select" data-player-order="${p.id}">${PLAYER_ORDERS.map(x=>`<option value="${x}" ${state.instruction===x?'selected':''}>${x}</option>`).join('')}</select></label><details class="profile-attributes"><summary>Attributes and positions</summary><div><b>Attributes</b><p>Age ${p.age} · Overall ${p.overall} · Potential ${p.potential} · Condition ${playerFitness(p.id)}% · Season yellows ${state.seasonYellows||0} · Injury risk ${p.risk}/10</p><p>Traits: ${playerTraits(p).map(html).join(' · ')}</p></div><div><b>Positions</b><div class="position-list">${Object.keys(p.positions).filter(pos=>positionRatio(p,pos)>=.75||pos===p.primary).sort((a,b)=>positionRatio(p,b)-positionRatio(p,a)).map(pos=>`<span class="suit-${suitabilityColour(p,pos)}">${positionLabel(p,pos)} · ${effectivePosition(p,pos)} effective</span>`).join('')}</div><small>Other positions: 60% of overall ability.</small></div></details><details class="cl-help"><summary>Playing time</summary><p class="muted">Substitute appearances usually help players asking for minutes. Individual instructions affect the match plan.</p></details>${!match&&!career.loans[p.id]?`<button class="btn slim" data-action="offer-loan" data-player="${p.id}">Offer outgoing loan</button>`:''}${state.request==='loan'?'<span class="badge warning">Requests a loan</span>':state.request==='transfer'?`<button class="btn slim" data-action="list-player" data-id="${p.id}">Transfer list player</button>`:''}</div>`;
}
function suitabilityColour(p,pos){const r=positionRatio(p,pos);return r>=.9?'green':r>=.8?'yellow':r>=.75?'orange':'red'}
function recentForm(id){const f=(playerState(id).form||[]).slice(-5);return f.length?f.reduce((a,b)=>a+b,0)/f.length:null}
function shortPlayerName(p){const parts=p.name.split(' ');return parts.length>1?parts[0][0]+'. '+parts.slice(1).join(' '):p.name}
function compactPlayers(ids,{mode='browse',offset=0,positions=null,sortable=false,extra=false}={}){
 const rows=ids.map((id,i)=>({id,i}));if(mode!=='browse')rows.sort((a,b)=>positionRank(positions?.[a.i]||player(a.id)?.primary)-positionRank(positions?.[b.i]||player(b.id)?.primary)||a.i-b.i);
 const cols=[['name','Player'],['position','POS'],['overall','OVR'],['condition','CND'],['form','FORM']];
 return `<div class="table-wrap compact-player-wrap"><table class="squad-table compact-player-table"><colgroup><col class="player-name-col"><col><col><col><col>${extra?'<col><col><col><col>':''}</colgroup><thead><tr>${cols.map(([key,label])=>`<th>${sortable?`<button data-action="squad-sort" data-sort="${key}" aria-label="Sort by ${label}">${label}${squadSort===key?(squadDescending?' ↓':' ↑'):''}</button>`:label}</th>`).join('')}${extra?'<th>Age</th><th>Apps</th><th>G</th><th>A</th>':''}</tr></thead><tbody>${rows.map(({id,i})=>{const p=player(id),condition=mode==='live-xi'&&id?matchInsight(id,career.clubId,positions?.[i]||p?.primary).condition:playerFitness(id),index=i+offset,pos=positions?.[i]||p?.primary||'—',state=p?playerState(id):{},stats=career.stats[id]||{};let attrs='';if(mode==='xi')attrs=`data-action="slot" data-index="${index}" data-drop-slot="${index}"`;else if(mode==='bench')attrs=`data-action="select-player" data-drop-slot="${index}"`;else if(mode==='reserve')attrs=`data-action="select-player" data-drop-player="${id}"`;else if(mode==='live-xi')attrs=`data-action="match-replace" data-index="${index}" data-live-drop="${index}"`;else if(mode==='live-bench')attrs='data-action="match-bench"';const selected=selectedPlayer===id||selectedSlot===index&&mode==='xi',warning=state.injuryDays>0?'✚':state.suspensionMatches>0?'⛔':'';return `<tr class="squad-table-row ${selected?'selected':''} ${mode!=='browse'?'selection-row':''}" data-player="${id||''}" ${attrs} ${mode!=='browse'?'role="button" tabindex="0"':''} draggable="${!!p&&mode!=='browse'&&mode!=='live-xi'}" aria-label="${p?html(p.name)+', '+pos+', overall '+p.overall+', condition '+condition+' percent':pos+' empty'}"><td>${p?`<div class="table-player-name">${mode!=='browse'?shirt(p,true):''}<button class="table-player-info slot-tool" data-action="focus-player" data-player="${id}" title="${html(p.name)} — full player information">${namedPlayer(p,true)}</button>${warning?`<span class="table-availability" title="${html(clubAvailability(id))}">${warning}</span>`:''}</div>`:'Empty'}</td><td class="suit-${p?suitabilityColour(p,pos):'red'}">${pos}</td><td>${p?p.overall:'—'}</td><td class="${p&&condition<70?'suit-red':p&&condition<85?'suit-orange':'suit-green'}">${p?condition+'%':'—'}</td><td>${p?recentForm(id)?.toFixed(1)||'—':'—'}</td>${extra?`<td>${p?.age||'—'}</td><td>${stats.appearances||0}</td><td>${stats.goals||0}</td><td>${stats.assists||0}</td>`:''}</tr>`}).join('')}</tbody></table></div>`;
}
function squadTable(){
 const group=p=>career.lineup.includes(p.id)?'xi':career.bench.includes(p.id)?'bench':'reserves';
 const value=p=>squadSort==='name'?p.name:squadSort==='condition'?playerFitness(p.id):squadSort==='form'?(recentForm(p.id)??-1):squadSort==='position'?positionRank(p.primary):p[squadSort]??0;
 const pool=squadPlayers(career.clubId).filter(p=>squadFilter==='all'||group(p)===squadFilter).sort((a,b)=>{const x=value(a),y=value(b),d=typeof x==='string'?x.localeCompare(y):x-y;return (squadDescending?-d:d)||a.name.localeCompare(b.name)}).map(p=>p.id);
 return `<div class="squad-table-filters">${[['all','All'],['xi','XI'],['bench','Bench'],['reserves','Reserves']].map(([id,label])=>`<button class="btn slim ${squadFilter===id?'selected':''}" data-action="squad-filter" data-filter="${id}">${label}</button>`).join('')}</div><p class="table-key">CND · Fitness     FORM · Last five ratings</p>${compactPlayers(pool,{sortable:true})}<details class="extra-squad-stats"><summary>Age and season statistics</summary>${compactPlayers(pool,{extra:true})}</details>`;
}
function lineupViewControls(){const table=career.ui?.lineupView==='table';return `<div class="lineup-view-controls" aria-label="Lineup view"><button class="btn slim ${!table?'selected':''}" data-action="lineup-view" data-view="shirts" aria-pressed="${!table}">Shirts</button><button class="btn slim ${table?'selected':''}" data-action="lineup-view" data-view="table" aria-pressed="${table}">Table</button><span class="table-key">POS · OVR · CND · FORM</span></div>`}
function setupClubsAlphabetically(){return source.clubs.filter(c=>startingDivision(c.id)===(setup.division||startingDivision(setup.clubId))).sort((a,b)=>(setup.names[a.id]||a.name).localeCompare(setup.names[b.id]||b.name,'en-GB',{sensitivity:'base',numeric:true})||a.id.localeCompare(b.id))}
function clubSelectionTable(){return `<div class="club-table-wrap" tabindex="0" aria-label="Choose a club"><table class="club-selection-table"><colgroup><col class="club-name-col"><col><col><col><col><col><col class="desktop-club-col"><col class="desktop-club-col"></colgroup><thead><tr><th>Club</th><th title="Attack">ATT</th><th title="Defence">DEF</th><th>Seats</th><th title="Facilities out of five">FAC</th><th title="Youth out of five">YTH</th><th class="desktop-club-col">Style</th><th class="desktop-club-col">Funds</th></tr></thead><tbody>${setupClubsAlphabetically().map(c=>`<tr class="${c.id===setup.clubId?'active':''}"><td><button data-action="choose-club" data-id="${c.id}" aria-pressed="${c.id===setup.clubId}"><img class="selection-kit" src="${kitAsset(c.id)}" alt="Home kit">${html(setup.names[c.id]||c.name)}${['C01','C12'].includes(c.id)?'<span class="competition-badge" title="1998–99 Champions League">CL</span>':UC_OPENING_ENGLISH.includes(c.id)?'<span class="competition-badge uc-badge" title="1998–99 UEFA Cup">UC</span>':''}<small class="club-mobile-detail">${html(c.style)} · £${(c.budget/1000000).toFixed(2)}m</small></button></td><td>${c.attack}</td><td>${c.defence}</td><td>${Math.round(c.capacity/1000)}k</td><td>${c.facilities}★</td><td>${c.youth}★</td><td class="desktop-club-col">${html(c.style)}</td><td class="desktop-club-col">${fmtMoney(c.budget)}</td></tr>`).join('')}</tbody></table></div>`}
function livePlayerCard(id,index,action){const p=player(id),pos=index===null?p?.primary:slotsFor(career.formation)[index];return `<div class="live-player-card ${selectedPlayer===id?'selected':''}" role="button" tabindex="0" data-action="${action}" data-player="${id||''}" ${index===null?'draggable="true"':`data-index="${index}" data-live-drop="${index}"`}>${shirt(p,true)}<span><b>${p?html(p.name.split(' ').at(-1))+' ('+p.overall+')':'Vacant'}</b><br><span class="suit-${p?suitabilityColour(p,pos):'red'}">${pos}</span> · CND: ${p?(index===null?playerFitness(id):matchInsight(id,career.clubId,pos).condition)+'%':'—'}</span>${instructionButton(id)}${moodButton(id)}${injuryBadge(id)}${suspensionBadge(id)}${cupTiedBadge(id)}</div>`}
function saleAdvice(p,o){const a=saleReview(p,o.fee);return `<section class="assistant-sale-advice"><h3>Assistant recommendation</h3><b class="status-chip ${a.tone==='green'?'good':a.tone==='red'?'poor':'watch'}">${html(a.verdict)}</b><ul>${a.reasons.map(note=>`<li>${html(note)}</li>`).join('')}</ul><p class="compact-note">Offer: ${Math.round(a.offerRatio*100)}% of estimated value. ${a.spares.length} available outside the XI at ${p.primary}.</p></section>`}
function transferPositionCover(p,preferSpare=true){
 const starters=new Set(career.lineup);
 return squadPlayers(career.clubId)
  .filter(x=>x.id!==p.id&&!career.players[x.id]?.academyOnly&&suitsRole(x,p.primary))
  .map(x=>({
   player:x, rating:x.primary===p.primary?x.overall:x.positions[p.primary],
   available:eligible(x.id), starting:starters.has(x.id)
  }))
  .sort((a,b)=>Number(b.available)-Number(a.available)||
   (preferSpare?Number(a.starting)-Number(b.starting):0)||b.rating-a.rating||a.player.name.localeCompare(b.player.name));
}
function saleReview(p,fee){
 const spares=transferPositionCover(p).filter(row=>row.available&&!row.starting);
 const review=saleAssessment(career,source.players,slotsFor(career.formation),p,fee,spares.map(row=>row.player));
 return {...review,spares};
}
function offerComparisonCover(p){
 if(!transferReview||transferReview.id!==p.id)return '';
 const outgoing=!transferReview.incoming;
 const cover=transferPositionCover(p,outgoing);
 const spareCount=cover.filter(row=>row.available&&!row.starting).length;
 
 return `<section class="offer-comparison-cover"><h3>${outgoing?'Squad cover if sold':'Current squad options'}</h3>
  <p>${outgoing&&!spareCount?cover.some(row=>row.available)?'Only starters can cover this role. Moving one opens a gap elsewhere.':'No available replacement at '+p.primary+'.':spareCount+' available outside the XI at '+p.primary+'.'}</p>
  ${cover.slice(0,3).map(({player:x,rating,available,starting})=>{
   const status=starting?'Starting XI':career.bench.includes(x.id)?'Bench':'Reserves';
   const gap=Math.round(rating-p.overall);
   const difference=gap===0?'level':Math.abs(gap)+(gap===1||gap===-1?' point':' points')+(gap>0?' higher':' lower');
   const detail=available?Math.round(playerFitness(x.id))+'% fit':cupTiedBadge(x.id)?'Cup-tied':clubAvailability(x.id);
   return `<button class="btn slim" data-action="comparison-select" data-player="${x.id}" aria-pressed="${x.id===comparisonOther}">
    <b>${html(x.name)} · ${rating} at ${p.primary}</b><span>${status} · ${detail}${outgoing?' · '+difference:''}</span>
   </button>`;
  }).join('')}</section>`;
}
function retentionTerms(p){
 const bids=career.offers.filter(x=>x.id===p.id&&!x.incoming&&['new','pending','counter'].includes(x.status));
 if(!bids.some(b=>b.pull)||owner(p.id)!==career.clubId||career.loans[p.id]||career.futureTransfers?.some(d=>d.id===p.id&&d.status==='agreed'))return null;
 const years=3,end=(Number(career.date.slice(0,4))+(career.date.slice(5)>='06-30'?1:0)+years-1)+'-06-30';
 if(contractEnd(career,p)>end)return null;
 const wage=Math.max(renewalDemand(career,p,years),Math.ceil(p.wage*1.15/50)*50);
 return {years,wage,end,affordable:career.balance>=4*(weeklyWages()-p.wage+wage)};
}
function retainPlayer(o){
 if(!o||o.incoming||!career.offers.includes(o)||o.status!=='new'||match)return;
 const p=player(o.id),terms=retentionTerms(p);
 if(!terms?.affordable){toast('Terms unavailable. Review your wage budget.');return;}
 const result=renewContract(career,source,p.id,terms.wage,terms.years);
 if(result.error){toast(result.error);return;}
 career.offers=career.offers.filter(x=>x.id!==p.id||x.incoming);
 const state=career.players[p.id];state.happiness=Math.min(100,(state.happiness??70)+4);
 state.reason='Pleased to agree improved terms.';state.retainedUntil=addDays(career.date,90);
 career.transferList=career.transferList.filter(id=>id!==p.id);
 transferReview=null;save();render();toast(p.name+' has signed. All bids declined.');
}
function rivalBids(o,p){
 if(o.incoming)return '';
 const other=career.offers.filter(b=>!b.incoming&&b.id===p.id&&b.clubId!==o.clubId&&['new','counter'].includes(b.status));
 const terms=o.status==='new'&&retentionTerms(p);
 const stay=terms?`<details class="cl-help"><summary>Keep ${html(p.name)} · improved terms</summary><p>His agent wants ${fmtMoney(terms.wage)}/week until ${fmtDate(terms.end)}. Signing turns down all bids and takes him off the transfer list.</p><button class="btn slim" data-action="retain-player" ${terms.affordable?'':'disabled'}>${terms.affordable?'Sign and reject bids':'Insufficient wage cover'}</button></details>`:'';
 const note=o.pull?'Keen to move · Rejection may affect happiness.':o.detail;
 return stay+(note?'<p class="compact-note">'+html(note)+'</p>':'')+other.map(b=>`<button class="btn slim" data-action="review-offer" data-id="${p.id}" data-club="${b.clubId}">Compare · ${html(clubName(b.clubId))} · ${fmtMoney(b.fee)}</button>`).join('');
}
function saleDepth(p){
 const pool=squadPlayers(career.clubId).filter(x=>!career.players[x.id]?.academyOnly);
 const slots=slotsFor(career.formation);
 const before=squadCover(career,pool,slots),after=squadCover(career,pool.filter(x=>x.id!==p.id),slots);
 const risks=after.rows.filter((r,i)=>r.available.length<before.rows[i].available.length&&r.status!=='covered');
 return `<div class="cl-sale ${after.filled<before.filled?'cl-loss':''}"><b>After sale · ${html(career.formation)}</b><p>${before.filled} → ${after.filled} of ${after.total} places covered</p>${risks.length?`<small>${risks.map(r=>r.pos+' · '+(r.status==='short'?'Short':'No spare')).join(' / ')}</small>`:''}</div>`;
}
function transferReviewPanel(){
 const o=transferReview;if(!o)return '';const p=player(o.id);if(!p)return '';const weekly=weeklyWages(),afterWeekly=weekly+(o.incoming?p.wage:-p.wage),cash=career.balance+(o.incoming?-o.fee:o.fee);
 if(o.expiryOnly)return expiryReview(o,p);
 const cover=transferPositionCover(p,!o.incoming).map(row=>row.player);
 const args=`data-id="${p.id}" data-club="${o.clubId}"`;
 return `<div class="overlay transfer-review-overlay" role="dialog" aria-modal="true" aria-label="Transfer review"><div class="modal"><button class="panel-close" data-action="close-transfer-review" aria-label="Close transfer review">×</button><span class="eyebrow">Transfer review / ${o.incoming?'Signing':'Sale'}</span><h2>${namedPlayer(p)}</h2><p>${p.freeAgent&&o.incoming?'Free agent · No transfer fee':html(clubName(o.clubId))+' · '+fmtMoney(o.fee)+(o.bid?' proposed bid':' offer')} · Estimated value ${fmtMoney(transferValue(p))}</p><p class="transfer-review-profile">Age ${p.age} · ${o.incoming?scoutSigningProfile(p):transferProfile(p)}</p>${o.incoming?negotiationSummary(o,p)+personalTermsPanel(o,p):saleDepth(p)+rivalBids(o,p)+saleAdvice(p,o)}<button class="btn slim" data-action="compare-player" data-player="${p.id}">${o.incoming?"Compare with squad":"Compare replacements"}</button><details class="transfer-attributes"><summary>Player abilities</summary>${attributePanel(p,{compare:false})}</details><section data-transfer-finance>${transferFinance(o,p)}</section>${o.incoming?signingAdvice(p,o):buyerInterestPanel(p,o)}<details class="transfer-cover"><summary>All ${p.primary} options · ${cover.length}</summary><p>${cover.length} other eligible-position players${cover.filter(x=>eligible(x.id)).length!==cover.length?' (some unavailable)':''}. ${!o.incoming&&cover.filter(x=>eligible(x.id)).length===0?'Selling removes your only currently available option in this position.':''}</p><div class="list">${cover.map(x=>`<div class="detail-row"><span>${html(x.name)} · ${x.primary} · Age ${x.age}</span><span>${x.overall} OVR · ${Math.round(positionRatio(x,p.primary)*100)}% suitability · ${clubAvailability(x.id)} · Form ${recentForm(x.id)?.toFixed(1)||'—'}</span></div>`).join('')||'<p>No similar-position cover in your squad.</p>'}</div></details>${!o.incoming?`<label class="field">Counter-offer (£)<input class="input" type="number" min="${o.fee}" step="1000" data-counter-fee value="${Math.round(o.fee*1.2/1000)*1000}"></label><button class="btn" data-action="counter-offer" ${args}>Make counter-offer</button>`:''}${o.incoming&&!p.freeAgent&&contractStatus(career,p).days<=366&&!career.futureTransfers?.some(x=>x.id===p.id&&x.status==='agreed')?`<p><strong>Future signing · Joins ${fmtDate(nextSigningDay(career.date))}</strong><br>Pay ${fmtMoney(o.fee)} today. Wages start on arrival.</p>${d.rival?`<p><b>Rival terms</b> · Decision ${fmtDate(d.rival.until)}<br>${d.rival.bids.map(b=>html(clubName(b.to))+' · '+fmtMoney(b.wage)+'/wk · '+(b.role==='starter'?'Starter':'Rotation')).join('<br>')}<br>Priority · ${html(playerCharacter(career,p).priority)}</p>`:''}<p class="compact-note">Club view · ${html(sellingPosition(p,{future:true}).reason)}</p><button class="btn" data-action="agree-future-transfer" data-id="${p.id}" ${!validIncomingQuote(o,p)||sellingPosition(p,{future:true}).blocked?'disabled':''}>Agree for ${fmtDate(nextSigningDay(career.date))}</button>`:''}<div class="modal-actions"><button class="btn primary" data-action="${o.bid?'submit-bid':'accept-offer'}" data-confirm="true" ${args} ${o.incoming&&(cash<0||!canRegister(career,source,p)||!validIncomingQuote(o,p)||sellingPosition(p).blocked)?'disabled':''}>${o.bid?(p.freeAgent?'Sign free today':'Bid for immediate move'):o.incoming?'Sign today':'Accept sale'}</button><button class="btn" data-action="close-transfer-review">Cancel</button></div></div></div>`;
}
function lineupEditor(inModal=false){
 const pool=squadPlayers(career.clubId).filter(p=>!career.lineup.includes(p.id)&&!career.bench.includes(p.id)).sort((a,b)=>b.overall-a.overall);
 const tile=(id,pos,index,compact=false)=>{const p=player(id);return `<div role="button" tabindex="0" class="slot shirt-slot ${!p?'empty':''} ${selectedSlot===index?'selected':''}" data-action="slot" data-index="${index}" data-drop-slot="${index}" data-player="${id||''}" draggable="${!!p}" aria-label="${pos}: ${p?html(p.name)+', rated '+p.overall+', condition '+playerFitness(id)+' percent':'Empty'}">${shirt(p,compact)}<span class="slot-name">${p?`<span class="slot-surname">${html(p.name.split(' ').at(-1))}</span><b class="slot-overall">(${p.overall})</b>`:'Select'}</span><span class="slot-stats"><span class="suit-${p?suitabilityColour(p,pos):'red'}" title="Positional suitability">${pos}</span> · CND: ${p?playerFitness(id)+'%':'—'}</span>${instructionButton(id)}${moodButton(id)}${injuryBadge(id)}${suspensionBadge(id)}${cupTiedBadge(id)}</div>`};
 let idx=0;
 const listCard=(p,place,index=null)=>`<div role="button" tabindex="0" draggable="true" ${index!==null?`data-drop-slot="${index}"`:`data-drop-player="${p.id}"`} class="player-card ${selectedPlayer===p.id?'active':''}" data-action="select-player" data-player="${p.id}">${shirt(p,true)}<span class="player-card-copy"><strong>${namedPlayer(p)}</strong><span class="meta">${roleTags(p)} · ${p.overall} OVR · Age ${p.age} · ${playerFitness(p.id)}% condition</span><span class="meta">${place} · ${ratingRole(p)}</span></span>${instructionButton(p.id)}${moodButton(p.id)}${injuryBadge(p.id)}${suspensionBadge(p.id)}${cupTiedBadge(p.id)}${index!==null?`<button class="bench-target" data-action="slot" data-index="${index}" data-drop-slot="${index}" aria-label="Swap into bench place ${index-10}">↔</button>`:''}</div>`;
 const pitch=FORMATIONS[career.formation].map(line=>`<div class="pitch-line">${line.map(pos=>tile(career.lineup[idx],pos,idx++)).join('')}</div>`).join('');
 return `${isStreamlined()?streamlinedTeamControls(inModal):formationTeamControls()}${preparationSummary()}<div class="selection-dock"><p class="selection-status" role="status" data-selection-status>${selectedPlayer?html(player(selectedPlayer)?.name)+' selected. Tap to swap.':selectedSlot!==null?'Choose a player for the selected place.':'Tap two players to swap.'}</p><button class="btn slim" data-action="cancel-selection" ${selectedPlayer||selectedSlot!==null?'':'hidden'}>Cancel</button></div>${inModal&&!isStreamlined()?`<details class="pre-match-tactics"><summary>Tactics · optional review</summary>${tacticsSection()}</details>`:''}<div class="lineup-layout"><div class="lineup-main" data-rotation-scroll="lineup-main">${lineupViewControls()}${career.ui?.lineupView==='table'?`<h3 class="table-section-title">Starting XI</h3>${compactPlayers(career.lineup,{mode:'xi',positions:slotsFor(career.formation)})}`:`<div class="formation-pitch">${formationMarkings()}${pitch}</div>`}${[...career.lineup,...career.bench].some(id=>id&&!eligible(id))?`<div class="decision-alert">Replace unavailable players using the bench or reserves.</div>`:''}</div><div class="lineup-support" data-roster-tab="${career.ui.rosterTab||'bench'}" data-rotation-scroll="lineup-support">${reservePicker(pool)}<div class="roster-tabs" hidden role="group" aria-label="Available players"><button class="btn slim ${(career.ui.rosterTab||'bench')==='bench'?'active':''}" data-action="roster-tab" data-tab="bench">Bench</button><button class="btn slim ${career.ui.rosterTab==='reserves'?'active':''}" data-action="roster-tab" data-tab="reserves">Reserves</button></div><button class="squad-list-heading collapse-toggle" data-action="toggle-squad-list" data-list="bench" aria-expanded="${benchExpanded}">Substitutes · ${career.bench.filter(Boolean).length} <span>${benchExpanded?'−':'+'}</span></button><div class="bench-list ${career.ui?.lineupView==='table'?'':'player-list'} ">${career.ui?.lineupView==='table'?compactPlayers(career.bench,{mode:'bench',offset:11}):career.bench.map((id,i)=>id?listCard(player(id),'Bench',11+i):`<button class="empty-bench" data-action="slot" data-index="${11+i}" data-drop-slot="${11+i}">Empty bench place ${i+1}</button>`).join('')}</div><button class="squad-list-heading collapse-toggle" data-action="toggle-squad-list" data-list="reserves" aria-expanded="${reservesExpanded}">Reserves · ${pool.length} <span>${reservesExpanded?'−':'+'}</span></button><div class="reserve-list ${career.ui?.lineupView==='table'?'':'player-list'} ">${career.ui?.lineupView==='table'?compactPlayers(pool.map(p=>p.id),{mode:'reserve'}):pool.map(p=>listCard(p,'Reserve')).join('')||'<p class="muted">No additional squad players.</p>'}</div>${youthCallupPanel(pool.length<=1)}<details class="lineup-help"><summary>Selection help</summary><p>Drag to swap or tap two players. Tap a name in Table for details.</p></details></div></div>${lineupReadiness()}${inModal?playerPanel():''}${!inModal&&!match&&!isStreamlined()?`<div class="lineup-confirm"><button class="btn primary" data-action="confirm-lineup-review" ${!validLineup()?'disabled':''}>${career.ui.managerChecklist?.lineup?.checked?'Starting XI reviewed ✓':'Confirm Starting XI review'}</button></div>`:''}${inModal&&match?.phase==='confirm'?`<div class="modal-actions"><button class="btn primary" data-action="confirm-lineup" ${!validLineup()?'disabled':''}>Kick off with this XI</button></div>`:''}${loanedReserves()}${isStreamlined()?teamExtras(inModal):''}`;
}
function stadiumBlueprintProgress(){
 const draft=restoreStadiumBlueprint(career);
 if(!draft)return '';
 const remaining=remainingBlueprintSections(career,draft);
 const active=career.construction?.length>0;
 if(!remaining.length){
  const finishesBlueprint=active&&remainingBlueprintSections({...career,construction:[]},draft).length>0;
  return `<p class="compact-note">${finishesBlueprint?'The current works will complete the saved blueprint.':'Saved stadium blueprint complete.'}</p>`;
 }
 return `<div class="construction-notice"><h3>Saved stadium blueprint</h3><p>${remaining.length} section${remaining.length===1?'':'s'} left to build${active?' after the current works':''}.</p>${active?'':`<button class="btn slim" data-action="resume-stadium-blueprint">Review saved blueprint →</button>`}</div>`;
}

function constructionStatus(){const p=activeStadiumProject(career,myClub()),blueprint=stadiumBlueprintProgress();if(!p)return blueprint+stadiumHistoryPanel();const available=usableCapacity(career,myClub());return `<section class="construction-notice"><h3>Stadium work in progress</h3><p>${p.started?'Started '+fmtDate(p.started)+' · ':''}Expected opening ${fmtDate(p.opens)} · ${p.remaining} calendar days remaining.</p>${p.percent===null?'<p>Progress percentage unavailable for this older project.</p>':`<label>Calendar progress · ${p.percent}% <progress max="100" value="${p.percent}" aria-label="Construction calendar progress"></progress></label>`}<p>${p.sections.length} section${p.sections.length===1?'':'s'} closed · ${available.toLocaleString('en-GB')} seats available now · ${p.afterCapacity.toLocaleString('en-GB')} capacity after reopening.</p><p>${p.paid===null?'Original payment not recorded.':'Already paid: '+fmtMoney(p.paid)+'.'} Reopening does not charge the building cost again.</p><details><summary>Closed sections & remaining fixtures</summary><p>${p.sections.map(id=>html(stadiumSectionLabel(id))).join(' · ')}</p>${p.fixtures.map(f=>`<p>${fmtDate(f.date)} · ${html(calendarCompetitionName(f))} · ${html(clubName(f.away))} · ${available.toLocaleString('en-GB')} seats available</p>`).join('')||'<p>No remaining home-ground fixtures before reopening.</p>'}</details><p class="compact-note">Progress follows calendar days, not separate construction milestones. Home-ground friendlies are included; neutral and away fixtures are excluded. Dates and fixtures may change as the season progresses.</p></section>${blueprint}${stadiumHistoryPanel()}`;}
function constructionPreview(q){const current=capacity(career.stadium,myClub()),proposed=editing?capacity(editing,myClub()):current;const plan=stadiumProject(career,myClub(),editing||career.stadium,q,weeklyWages());return `<section class="construction-notice"><h3>Construction impact</h3>${stadiumSectionCosts(plan)}<div class="construction-summary-grid"><span>Total cost<b>${fmtMoney(q.cost)}</b></span><span>Cash after payment<b>${fmtMoney(career.balance-q.cost)}</b></span><span>Capacity after works<b>${proposed.toLocaleString('en-GB')}</b></span><span>Seat change<b>${proposed-current>=0?'+':''}${(proposed-current).toLocaleString('en-GB')}</b></span><span>Seats closed during works<b>${q.closed.toLocaleString('en-GB')}</b></span><span>Available during works<b>${q.during.toLocaleString('en-GB')}</b></span></div><p>${q.days} calendar days · Expected opening ${fmtDate(q.opens)}.</p><p>${q.affected.length} home fixture${q.affected.length===1?'':'s'} before reopening.${q.affected.length>=2?' Consider quieter dates to reduce disruption.':''}</p>${q.affected.length?`<details><summary>Affected home fixtures</summary>${q.affected.map(f=>`<p>${fmtDate(f.date)} · ${html(calendarCompetitionName(f))} · ${html(clubName(f.away))}</p>`).join('')}</details>`:''}${q.during===0?'<p class="decision-alert">The whole stadium will be closed: affected home fixtures will have no paying attendance during works.</p>':''}<p class="compact-note">Cost is charged once when construction is confirmed. Future gate receipts depend on attendance and are not included in the cash figure.</p></section>`;}

function stadiumCycleControls(draft,preview=''){
 const arrow=(key,label,direction)=>`<button class="btn cycle-arrow" data-action="stadium-cycle" data-field="${key}" data-direction="${direction}" aria-label="${direction<0?'Previous':'Next'} ${label.toLowerCase()}" ${selectedStands.size?'':'disabled'}>${direction<0?'‹':'›'}</button>`;
 const choice=(key,label)=>{const q=stadiumChoice(draft,selectedStands,key);return `<div class="stadium-choice"><b>${label}</b><span>${html(q.label)}</span><small>${html(q.position)}</small></div>`;};
 const row=(key,label)=>`<div class="stadium-cycle stadium-cycle-${key}" role="group" aria-label="${label}">${arrow(key,label,-1)}${choice(key,label)}${arrow(key,label,1)}</div>`;
 return `<div class="stadium-cycle-controls stadium-preview-controls">${row('roof','Roof')}<div class="stadium-cycle-stage" role="group" aria-label="Stand"><div class="designer-preview interactive">${preview}</div>${arrow('stand','Stand',-1)}${arrow('stand','Stand',1)}</div><div class="stadium-stand-caption">${choice('stand','Stand')}</div>${row('finish','Material / colour')}</div>`;
}
function stadiumEditor(){
 if(stadiumAdvanced)return `<button class="btn slim" data-action="stadium-simple">← Simple builder</button>${advancedStadiumEditor()}`;
 const c=myClub(),draft=editing||normaliseLayout(career.stadium,c),chosen=draft.sections[selectedStand]||draft.sections.N4,q=constructionQuote(career,c,draft),cap=capacity(draft,c),error=fixedSiteError(c,draft),minimum=Math.min(10000,c.capacity);
 const field=(label,key,options)=>`<label class="field">${label}<select class="select" data-stadium-field="${key}" ${selectedStands.size?'':'disabled'}>${Object.entries(options).map(([id,v])=>`<option value="${id}" ${chosen[key]===id?'selected':''}>${v.label||v}</option>`).join('')}</select></label>`;
 const plan=SECTIONS.map(x=>{const col=x.corner?(x.id.includes('W')?1:10):['N','S'].includes(x.side)?x.i+2:x.side==='W'?1:10,row=x.corner?(x.id.includes('N')?1:6):x.side==='N'?1:x.side==='S'?6:x.i+2;return `<button style="grid-column:${col};grid-row:${row}" data-action="toggle-stand" data-id="${x.id}" aria-label="${stadiumSectionLabel(x.id)}" aria-pressed="${selectedStands.has(x.id)}" class="${selectedStands.has(x.id)?'selected':''}">${x.id}</button>`}).join('');
 const blocked=error||q.affectedBookings.length||career.construction?.length||!q.cost||q.cost>career.balance||cap>siteLimit(career.site)||cap<minimum;
 return `<span class="eyebrow">Facilities / Stadium</span><h2>${html(c.ground)}</h2><div class="simple-stadium"><section class="simple-stadium-visual">${stadiumCycleControls(draft,stadiumComparisonScene(c,draft))}<details class="simple-section-picker" ${stadiumSectionPickerOpen?'open':''}><summary>Change sections <span>${selectedStands.size===1?stadiumSectionLabel(selectedStand):selectedStands.size+' selected'}</span></summary><div class="quick-stadium-plan" aria-label="Choose a stadium section">${plan}<div class="quick-plan-pitch" style="grid-column:2/10;grid-row:2/6">Choose a section</div></div><button class="btn slim quick-clear-selection" data-action="blueprint-clear">Clear selection</button><div class="quick-stand-sides" aria-label="Select a whole side">${[['N','North'],['S','South'],['E','East'],['W','West']].map(([side,label])=>`<button class="btn slim" data-action="blueprint-area" data-area="${side}">${label} side</button>`).join('')}</div></details></section><section class="simple-stadium-options"><div class="simple-build-totals"><div><small>Capacity</small><b>${capacity(career.stadium,c).toLocaleString('en-GB')} → ${cap.toLocaleString('en-GB')}</b></div><div><small>Build cost</small><b>${fmtMoney(q.cost)}</b></div><div><small>Duration</small><b>${buildDurationLabel(q.days)}</b></div></div>${error?`<p class="badge warning">${html(error)}</p>`:''}${q.cost>career.balance?'<p class="badge warning">Insufficient club funds.</p>':''}${q.affectedBookings.length?'<p class="badge warning">Works overlap a stadium booking.</p>':''}${career.construction?.length?constructionStatus():''}${q.days?`<p class="compact-note">Expected opening ${fmtDate(q.opens)}</p>`:''}<div class="designer-actions"><button class="btn primary" data-action="commit-stadium" ${blocked?'disabled':''}>Review build →</button><button class="btn" data-action="cancel-stadium">Cancel</button></div><details class="simple-stadium-more"><summary>Specifications, saved plans & details</summary><p>${html(STANDS[chosen.stand].label)} · ${html(ROOFS[chosen.roof])} · ${html(FINISHES[chosen.finish])}</p>${field('Rear building','rear',REARS)}${stadiumPhasingPanel(draft)}${stadiumVisualControls()}${stadiumChangeRegister(stadiumSectionReview(career,draft))}${stadiumAssistantMarkup()}<button class="btn slim" data-action="stadium-advanced">Advanced section editor</button></details></section></div>`;
}
function advancedStadiumEditor(){
 const c=myClub(),draft=editing||normaliseLayout(career.stadium,c),chosen=draft.sections[selectedStand]||draft.sections.N4;
 const cost=SECTIONS.reduce((sum,x)=>sum+changeCost(career.stadium.sections[x.id],draft.sections[x.id]),0);
 const current=capacity(career.stadium,c),proposed=capacity(draft,c),quote=constructionQuote(career,c,draft),siteError=fixedSiteError(c,draft);
 const field=(label,key,options)=>`<label class="field">${label}<select class="select" data-stadium-field="${key}" ${selectedStands.size?'':'disabled'}>${Object.entries(options).map(([id,value])=>`<option value="${id}" ${chosen[key]===id?'selected':''}>${value.label||value}</option>`).join('')}</select></label>`;
 
 return `<span class="eyebrow">Facilities / Stadium designer</span><h2>Build ${html(c.ground)}</h2><p class="designer-club-caption">${html(clubName(c.id))} · ${html(fixedSurroundings(c.id)?.name||career.site)}</p>${stadiumAssistantMarkup()}${stadiumPhasingPanel(draft)}<div class="facilities-columns stadium-designer-layout"><div class="facilities-visual" data-rotation-scroll="designer-visual">${stadiumVisualControls()}<div class="designer-preview interactive">${stadiumComparisonScene(c,draft)}<span>${stadiumVisualCapacity(c,draft)}</span></div>${stadiumBlueprint()}</div><div class="facilities-controls" data-rotation-scroll="designer-controls"><div class="designer-selection"><b>${selectedStands.size} section${selectedStands.size===1?'':'s'} selected</b><small>${[...selectedStands].join(' · ')}</small></div>${selectedStands.size>1?'<p class="compact-note">Showing the first section. Edits apply to all selected sections.</p>':''}<h3>${selectedStands.size===1?`${stadiumSectionLabel(selectedStand)} · ${STANDS[chosen.stand].label}`:'Apply to selected sections'}</h3><div class="designer-fields">${field('Stand and tiers','stand',STANDS)}${field('Roof','roof',ROOFS)}${field('Rear building','rear',REARS)}${field('Exterior','finish',FINISHES)}</div><div class="designer-quote"><span>Current capacity <b>${current.toLocaleString('en-GB')}</b></span><span>Proposed <b>${proposed.toLocaleString('en-GB')}</b></span><span>Build cost <b>${fmtMoney(cost)}</b></span><span>Club cash <b>${fmtMoney(career.balance)}</b></span></div>${constructionStatus()}${cost?constructionPreview(quote):''}${quote.affectedBookings.length?'<p class="badge warning">A stadium booking occupies part of these dates. Cancel it before setup or wait until recovery ends.</p>':''}<div class="designer-actions"><button class="btn primary" data-action="commit-stadium" ${siteError||quote.affectedBookings.length||career.construction?.length||cost===0||cost>career.balance||proposed>siteLimit(career.site)||proposed<Math.min(10000,c.capacity)?'disabled':''}>Review construction →</button><button class="btn" data-action="cancel-stadium">Discard preview</button></div>${proposed>siteLimit(career.site)||proposed<Math.min(10000,c.capacity)?`<p class="badge warning">This location can hold ${Math.min(10000,c.capacity).toLocaleString('en-GB')}–${(siteLimit(career.site)/1000).toFixed(0)}k.</p>`:''}${siteError?`<p class="badge warning">${html(siteError)}</p>`:''}${cost>career.balance?'<p class="badge warning">Insufficient club funds.</p>':''}</div></div>`;
}

function facilitiesSection(){const c=myClub();return sub==='designer'?stadiumEditor():`<span class="eyebrow">Club / Facilities</span><h2>${html(c.ground)}</h2><div class="facilities-columns"><div class="facilities-visual" data-rotation-scroll="facilities-visual"><div class="designer-preview compact">${sceneSvg({...c,colour:myColour()},career.site,false,false,true,career.stadium,null,{ambient:true,phase:'idle'},career.construction||[])}</div></div><div class="facilities-controls" data-rotation-scroll="facilities-controls"><div class="detail-row"><span>Location</span><b>${html(fixedSurroundings(c.id)?.name||SITES.find(x=>x[0]===career.site)?.[1])}</b></div><div class="detail-row"><span>Seat colour</span><b><span style="display:inline-block;width:15px;height:15px;background:${myColour()};vertical-align:middle"></span> ${html(myColour().toUpperCase())}</b></div><div class="detail-row"><span>Capacity</span><b>${usableCapacity(career,c).toLocaleString('en-GB')}</b></div>${constructionStatus()}<div class="detail-row"><span>Training facilities</span><b>${facilityLevel(career,source).toFixed(1)}★</b></div><p class="compact-note">${html(investmentStatus(career,source,'training').description)}</p><div class="detail-row"><span>Youth academy</span><b>${youthLevel(career,source).toFixed(1)}★</b></div><p class="compact-note">${html(investmentStatus(career,source,'youth').description)}</p>${investmentAdviceCard()}<button class="btn slim" data-action="news-review" data-target="finances">Review club funding →</button>${stadiumAssistantMarkup()}<button class="btn primary" data-action="open-designer">Design stadium</button></div></div>`}
function managementSummary(){const pool=squadPlayers(career.clubId),expiring=pool.filter(p=>contractStatus(career,p).expiring),cover=squadCover(career,pool,slotsFor(career.formation)),short=cover.rows.filter(r=>r.status!=='covered');return `<details class="management-summary"><summary>Squad planning · ${expiring.length} expiring · ${short.length} thin positions</summary><p>${nextFixture()?'Renewals are available all season. Plan major decisions for the off-season.':'Off-season: review expiring deals before beginning the next season.'}</p><button class="btn slim" data-action="news-review" data-target="contracts">Contracts →</button> <button class="btn slim" data-action="news-review" data-target="coverage">Squad cover →</button></details>`}
import {observeDeals,contractNotice,acknowledge} from './contract-diary.js?v=1.260.0';
let contractPrompt=null;
function showContractPrompt(finalCheck=false){
 if(view!=='career'||!career||match||calendarBatch||calendarAdvancing||career.employment?.dismissal)return false;
 if(!finalCheck&&(careerPanelOpen||navOpen||noticesOpen||postMatchTable||career.matchday||root.querySelector('.overlay,[aria-modal="true"]')))return false;
 const notice=contractNotice(career,squadPlayers(career.clubId),finalCheck);
 if(!notice)return false;
 const lines=[];
 if(notice.left.length)lines.push('<h3>Left the club</h3>'+notice.left.map(x=>'<p><b>'+html(player(x.id)?.name||x.name)+'</b> · deal ended '+fmtDate(x.end)+'</p>').join(''));
 const labels=['Expiring this season','Mid-season review',finalCheck?'Before next season':'Final month','Now on weekly terms'];
 for(const stage of [3,2,1,0]){
  const rows=notice.rows.filter(x=>x.stage===stage);if(!rows.length)continue;
  lines.push('<h3>'+labels[stage]+' · '+rows.length+'</h3>');
  for(const x of rows)lines.push('<p><b>'+html(x.name)+'</b> · '+html(x.pos)+'<small>'+(stage===3?'Expired ':x.days===0?'Ends today · ':'Ends ')+fmtDate(x.end)+'</small></p>');
 }
 contractPrompt={notice,finalCheck};
 root.insertAdjacentHTML('beforeend',`<div class="overlay deal-overlay" role="dialog" aria-modal="true" aria-labelledby="deal-title"><section class="modal deal-card"><h2 id="deal-title">Contracts & renewals</h2><div class="deal-list">${lines.join('')}</div><div class="deal-actions"><button class="btn primary" data-action="deal-open">View contracts</button><button class="btn" data-action="deal-close">${finalCheck?'Start next season':'Dismiss'}</button></div></section></div>`);
 root.querySelector('[data-action="deal-open"]')?.focus({preventScroll:true});
 return true;
}
function respondToDeals(open){
 if(!contractPrompt)return;
 const {notice,finalCheck}=contractPrompt;contractPrompt=null;
 acknowledge(career,notice);root.querySelector('.deal-overlay')?.remove();
 if(open&&career.ui.seasonReview)career.ui.seasonReview.open=false;
 save();
 if(open){renewalPlayer=null;renewalDraft=null;openRoute('finances','contracts');}
 else if(finalCheck)beginNextSeason();
}

function prepareManagementReminders(){initialiseContracts(career,source);initialiseTraining(career,source);const pool=squadPlayers(career.clubId);contractReminders(career,pool,!nextFixture());observeDeals(career,source);const cover=squadCover(career,pool,slotsFor(career.formation)),key=cover.filled<cover.total?`${career.season}:${career.formation}:${pool.filter(p=>!eligible(p.id)||career.loans[p.id]).map(p=>p.id).sort().join(',')}`:null;if(!key){career.coverWarningKey=null;return}if(career.coverWarningKey===key)return;career.coverWarningKey=key;career.news.push({date:career.date,kind:'coverage',action:'coverage',text:`Squad cover: only ${cover.filled}/${cover.total} formation places can be filled by different available, suitable players. Review injuries, suspensions and alternatives in Squad → Squad cover.`});}
function contractsSection(){const pool=squadPlayers(career.clubId).filter(p=>!career.loans?.[p.id]&&!p.academy).sort((a,b)=>contractEnd(career,a).localeCompare(contractEnd(career,b))||b.wage-a.wage);return `<h3>Contracts & renewals</h3><p class="compact-note">${nextFixture()?'Plan renewals mainly in the off-season; you can negotiate now.':'Off-season: review terms before starting the next season.'} Wages are weekly; renewals have no signing fee.</p>${wagePlanningPanel()}<div class="table-wrap contract-wrap"><table class="contract-table"><thead><tr><th>Player</th><th>£/wk</th><th>Ends / left</th><th>Deal</th></tr></thead><tbody>${pool.map(p=>{const t=contractStatus(career,p);return `<tr><td><button class="club-table-link" data-action="focus-player" data-player="${p.id}">${html(p.name)}</button><small>${roleTags(p)} · ${p.overall} OVR · ${p.age}</small></td><td>${fmtMoney(p.wage)}</td><td class="${t.expiring?'contract-warning':''}">${t.rolling?'Rolling weekly':t.end.slice(8)+'/'+t.end.slice(5,7)+'/'+t.end.slice(2,4)}<small>${t.rolling?'Renewal overdue':t.days===0?'Ends today':t.days<31?t.days+'d':Math.floor(t.days/30)+'mo'}${t.expiring&&!t.rolling?' · Expiring':''}</small></td><td><button class="btn slim" data-action="renew-player" data-id="${p.id}">Renew</button></td></tr>`}).join('')}</tbody></table></div>${renewalPanel()}<details><summary>How contracts work</summary><p>Terms end on 30 June. Players whose terms expire stay on rolling weekly contracts at their existing wage until renewed. New weekly wages apply at the next Monday payroll. Offered terms replace the current deal, ending in the selected season; they are not added to it. Longer deals and unhappy players can ask for more.</p></details>`}
function renewalPanel(){const p=player(renewalPlayer);if(!p||owner(p.id)!==career.clubId)return '';const d=renewalDraft?.id===p.id?renewalDraft:{id:p.id,wage:renewalDemand(career,p,2),years:2,role:career.squadRoles?.[p.id]?.role||expectedRole(career,source,p)},n=negotiationStatus(career,p.id);return `<article class="renewal-panel" aria-label="Contract renewal"><h3>Renew ${namedPlayer(p)}</h3><p>Current ${fmtMoney(p.wage)}/week · ${contractStatus(career,p).rolling?'rolling weekly':'until '+contractEnd(career,p)}.</p>${patiencePanel(p)}<div class="renewal-fields"><label>Weekly wage (£)<input class="input" type="number" min="50" max="1000000" step="50" value="${d.wage}" data-renew-wage></label><label>Term<select class="select" data-renew-years>${[1,2,3,4].map(y=>`<option value="${y}" ${y===d.years?'selected':''}>${y} year${y===1?'':'s'}</option>`).join('')}</select></label><label>Proposed playing role${roleSelect(p,d.role,'data-renew-role')}</label></div><p class="compact-note">Draft only. The counter reflects your last offer.</p><p data-renew-preview aria-live="polite"></p><p data-renew-budget-preview aria-live="polite"></p><div class="hero-actions"><button class="btn primary slim" data-action="submit-renewal" ${n.blocked?'disabled':''}>Offer renewal</button><button class="btn slim" data-action="match-contract-counter" ${n.blocked?'disabled':''}>Match asking wage</button><button class="btn slim" data-action="close-renewal">Close talks</button></div></article>`;}
function updateRenewalPreview(){const p=player(renewalPlayer),out=root.querySelector('[data-renew-preview]');if(!p||!out)return;const wage=Number(root.querySelector('[data-renew-wage]').value),years=Number(root.querySelector('[data-renew-years]').value),role=root.querySelector('[data-renew-role]')?.value,change=wage-p.wage,end=`${Number(career.date.slice(0,4))+(career.date.slice(5)>='06-30'?1:0)+years-1}-06-30`;renewalDraft={id:p.id,wage,years,role};out.textContent=`Player asks ${fmtMoney(renewalDemand(career,p,years,role,source))}/week. Offer ends ${end}. Payroll change ${change>=0?'+':''}${fmtMoney(change)}/week; four weeks ${change>=0?'+':''}${fmtMoney(change*4)}. No money is charged today.`;const budget=root.querySelector('[data-renew-budget-preview]');if(budget){const o=clubWageOutlook(career,source,change);budget.textContent=Number.isFinite(wage)&&wage>=50&&wage<=1000000?`After this offer: ${fmtMoney(o.weekly)}/week payroll · ${o.headroom>=0?fmtMoney(o.headroom)+"/week headroom":fmtMoney(-o.headroom)+"/week above allowance"}. Remaining-season wages ${fmtMoney(o.projected)} across ${o.weeks} Monday payments. Advisory allowance; no hard limit.`:"Enter a weekly wage between £50 and £1,000,000.";}}
root.addEventListener('change',event=>{const el=event.target;if(!el.matches('[data-reserve-picker]')||!el.value)return;selectedPlayer=el.value;selectedSlot=null;reservesExpanded=true;career.ui.reservesExpanded=true;save();render();});
root.addEventListener('input',event=>{if(event.target.matches('[data-renew-wage],[data-renew-years],[data-renew-role]'))updateRenewalPreview()});
root.addEventListener('change',event=>{const el=event.target;if(!el.matches('[data-reserve-picker]')||!el.value)return;selectedPlayer=el.value;selectedSlot=null;reservesExpanded=true;career.ui.reservesExpanded=true;save();render();});
root.addEventListener('input',event=>{const el=event.target;if(view!=='setup'||!(el.id==='clubRename'||el.dataset.rename))return;const id=el.id==='clubRename'?setup.clubId:el.dataset.rename;setup.names[id]=el.value.trim().slice(0,32)||club(id).name;const table=root.querySelector('.club-table-wrap');if(table){const scroll=table.scrollTop;table.outerHTML=clubSelectionTable();root.querySelector('.club-table-wrap').scrollTop=scroll}const heading=root.querySelector('.setup-detail h2');if(heading)heading.textContent=setup.names[setup.clubId]||club(setup.clubId).name;});
root.addEventListener('change',event=>{
 if(event.target.matches('[data-checklist-visible]')){setChecklistVisible(event.target.checked);render();return}
 if(event.target.matches('[data-checklist-tick]')){setChecklistChecked(career,event.target.dataset.checklistTick,event.target.checked);save();render();return}if(event.target.matches('[data-renew-years],[data-renew-role]'))updateRenewalPreview()});
function coverageSection(){const cover=squadCover(career,squadPlayers(career.clubId),slotsFor(career.formation));return `<h3>Squad cover · ${career.formation}</h3><details class="cl-help"><summary>Who counts as cover?</summary><p class="compact-note">Suitable means ≥75% positional suitability (natural goalkeepers only). Injured, suspended and loaned-out players are unavailable. Counts show options per position; a versatile player may appear in several rows.</p></details><p class="${cover.filled<cover.total?'contract-warning':''}"><b>${cover.filled}/${cover.total} places</b> can be filled by different available, suitable players. ${cover.filled<cover.total?'Consider another formation or cover from the transfer market.':'Your current formation can be covered.'}</p><div class="coverage-grid">${cover.rows.map(r=>`<details class="cover-card"><summary><b>${r.pos}</b> · ${r.available.length} available / ${r.need} needed <span class="cover-${r.status}">${r.status==='short'?'Short':r.status==='thin'?'Thin':'Covered'}</span></summary><button class="btn slim" data-action="succession-search" data-role="${r.pos}">Find ${r.pos}</button><p>${r.status==='thin'?'No spare suitable option.':r.status==='short'?'Not enough suitable options for this position.':'At least one spare suitable option.'}</p><p><b>Available:</b> ${r.available.map(p=>`<button class="club-table-link" data-action="focus-player" data-player="${p.id}">${html(p.name)} (${p.overall})</button>`).join(', ')||'None'}</p>${r.unavailable.length?`<p><b>Unavailable:</b> ${r.unavailable.map(p=>html(p.name)+' · '+(career.loans[p.id]?'On loan':clubAvailability(p.id))).join('; ')}</p>`:''}${r.expiring.length?`<p class="contract-warning">Expiring: ${r.expiring.map(p=>html(p.name)).join(', ')}.</p><button class="btn slim" data-action="news-review" data-target="contracts">Review contracts →</button>`:''}</details>`).join('')}</div><button class="btn slim" data-action="news-review" data-target="contracts">Contracts →</button> <button class="btn slim" data-action="open-cover-transfers">Transfer search →</button>`}

function financesSection(){tabBar([['lineup','Overview & funding'],['contracts','Contracts']]);if(sub==='contracts')return contractsSection();const home=career.reports.filter(r=>r.home),income=home.reduce((n,r)=>n+r.income,0),med=career.medical||{prevention:0,recovery:0};return `<span class="eyebrow">Club / Finances</span><h2>Club balance</h2><div class="finance-columns"><div class="finance-summary" data-rotation-scroll="finance-summary"><div class="stat-pair"><div class="stat-block"><small>Available cash</small><strong style="font-size:1.7rem">${fmtMoney(career.balance)}</strong></div><div class="stat-block"><small>Net home income</small><strong style="font-size:1.7rem">${fmtMoney(income)}</strong></div></div><p>Wages are processed every Monday, including paid players awaiting registration and agreed loan wage shares. Home matches provide ticket, food and shop income after operating costs; away games bring no home-gate income. Transfers and facility investments are separate spending decisions.</p><div class="detail-row"><span>Weekly squad wages</span><b>${fmtMoney(weeklyWages())}</b></div>${financeOutlook()}</div><div class="finance-options" data-rotation-scroll="finance-options">${youthFinance()}${scoutingFinance()}<h3>Medical investment</h3><p>One-off investment per level; levels carry into future seasons. Prevention lowers the chance of new injuries; recovery shortens new injuries and speeds existing recoveries.</p><div class="medical-invest"><div><b>Prevention · Level ${med.prevention}/3</b><small>${med.prevention*20}% fewer training and match injuries</small><button class="btn slim" data-action="medical-invest" data-kind="prevention" ${med.prevention>=3||career.balance<(med.prevention+1)*150000?'disabled':''}>Invest ${fmtMoney((med.prevention+1)*150000)}</button></div><div><b>Recovery · Level ${med.recovery}/3</b><small>${med.recovery*12}% shorter new injuries; extra recovery day every ${med.recovery?4-med.recovery:'—'} days</small><button class="btn slim" data-action="medical-invest" data-kind="recovery" ${med.recovery>=3||career.balance<(med.recovery+1)*120000?'disabled':''}>Invest ${fmtMoney((med.recovery+1)*120000)}</button></div></div><div class="detail-row"><span>Matchday pricing</span><b>Standard for the league</b></div></div></div>`}

function scottishRules(){return `<details class="league-rules scottish-rules"><summary>Scottish competition and squad notes</summary><p>Premier and First each have ten clubs, four meetings per opponent and 36 league matches. There is no league split. One club moves each way between the divisions. The First Division is the bottom playable level and has no relegation.</p><p>The Scottish League Cup has 40 clubs; the Scottish Cup has 56. Generated lower-tier and non-league clubs provide cup opposition. Seeded entry byes keep the fields balanced. Ties use extra time and penalties without replays; neutral semi-finals and finals use Hampstead Park. These cup entry and venue arrangements are a period-inspired game adaptation.</p><p>The Scottish champion receives the next season’s Champions League place. One league place and the Scottish Cup route provide UEFA Cup entry, with duplicate places passed down the league. The Scottish League Cup has no European place. European preliminary and Cup Winners’ Cup routes are folded into the existing main European draws; discretionary Fair Play invitations are not simulated.</p><p>Premier player identities are parodies based on 1998–99 squad lists. First Division and cup-only squads are generated. Ratings, wages, budgets and ground models are editorial game estimates. Squads are season snapshots, not a dated transfer reconstruction.</p><p>References: <a href="https://www.footballsquads.co.uk/scots/1998-1999/scotprm/" target="_blank" rel="noopener">FootballSquads</a> · <a href="https://www.rsssf.org/tabless/scot99.html" target="_blank" rel="noopener">RSSSF</a> · <a href="https://www.historicalkits.co.uk/Scottish_Football_League/season/1998-1999.html" target="_blank" rel="noopener">Historical Football Kits</a>.</p></details>`;}
function leagueRules(){if(scottishClub(career.clubId))return scottishRules()+'<p>Three substitutions. Injuries and suspensions follow the same match rules in both management modes.</p>';return `<div class="league-rules"><h3>League and cup rules</h3><p>League Cup uses a 68-club period-inspired field. First Division clubs have first-round byes; eight seeded Premier clubs enter in round three. Cup games do not add league points or appearances. Suspensions apply across competitive fixtures. Players who have appeared in this League Cup cannot play in it for a different club that season. Early rounds and semi-finals use two legs; tied aggregates use simulated extra time, away goals and penalties. Cup prizes are game-design estimates. FA Cup includes all 68 clubs: Second Division enter in round one (eight random byes); Premier and First enter in round three (twelve random byes). Rounds one to the quarter-finals have one replay, with swapped home grounds, then extra time and penalties. The 1998–99 semi-finals use extra time first and a replay if still tied; from 1999–2000 they are decided on the day. Semi-finals and final are neutral. Byes carry no prize or player appearances. Cup tying and statistics are separate for each cup. European qualification follows later.</p><ul><li>Premier: 20 clubs, 38 matches. First and Second: 24 clubs, 46 matches. Win: 3 points; draw: 1. Premier ties: goal difference, goals scored. Lower division ties: goals scored, goal difference. Two automatic promotion places and third–sixth playoffs; bottom three go down from Premier and First. No relegation below Second. Semi-finals use two legs, with simulated extra time and penalties when needed. In 1998–99, away goals break a remaining tie after extra time; this rule ends from 1999–2000. The final is neutral.</li><li>Pre-season friendlies are optional invitations. They affect form, condition and injury risk, but do not count towards league statistics, card totals or suspension service. League bans do not prevent friendly appearances.</li><li>Finances use a balanced late-1990s scale. Weekly commercial income and wages are processed on Mondays. League prizes depend on division and finishing position; commercial income remains club-specific after movement in this release. Friendly home tickets cost 55% of league prices; away travel costs £3,500.</li><li>Contracts end on 30 June. Unrenewed players stay on rolling weekly terms at their existing wage until you agree a renewal. Renewals have no signing fee; new wages apply at the next Monday payroll.</li><li>Up to seven substitutes; bench places may be empty. Up to three substitutions per team per match. A sent-off player cannot be replaced.</li><li>Any red card, including a second yellow, means suspension for the next competitive fixture.</li><li>Every five yellow cards in a season triggers a one-match suspension (5, 10, 15…). A second yellow counts as a caution. Overlapping card penalties in one match mean one fixture missed.</li><li>Suspensions are served when your club plays, even if the player is injured. Unserved bans carry into the next season; seasonal yellow totals reset.</li></ul><h3>Reading your squad</h3><p>Condition is physical fitness. Positional suitability: <span class="fit-natural">green ≥90%</span>, <span class="suit-yellow">yellow 80–89%</span>, <span class="suit-orange">orange 75–79%</span>, <span class="fit-unfamiliar">red below 75%</span>. Red positions use 60% of overall ability. ⛔ means suspended; ✚ means injured.</p></div>`}
function scoutKey(id){const f=nextFixture();return `${f?.date||career.date}:${id}`;}
function scoutRating(p,id,date){const x=scoutEstimate(p,career.scoutingFunding||0,date?date+":"+id:scoutKey(id),id===career.clubId);return x.low===x.high?String(x.low):`${x.low}–${x.high}`;}
function clubShape(id){return id===career.clubId?career.formation:managerFor(career,id)?.formation||club(id).formation;}
function clubStyle(id){return id===career.clubId?career.style:managerFor(career,id)?.style||club(id).style;}
function clubAvailability(id){const state=playerState(id),notes=[];if(state.injuryDays>0)notes.push(`✚ ${html(state.injuryType||'Injured')} · ${injuryLength(state.injuryDays)}`);if(state.suspensionMatches>0)notes.push(`⛔ Suspended · ${state.suspensionMatches} match`);return notes.join(' · ')||'Available';}
function scoutingFinance(){const level=career.scoutingFunding||0,price=scoutingPrice(level);return `<div class="scouting-finance"><h3>Opponent scouting</h3><p>${SCOUT_LEVELS[level].name} · Level ${level}/3. Higher funding narrows ability estimates and reveals more traits and positional detail. Funding lasts to the end of this season; reports remain estimates.</p><button class="btn slim" data-action="scouting-invest" ${level>=3||career.balance<price?'disabled':''}>${level>=3?'Fully funded':`Improve scouting · ${fmtMoney(price)}`}</button></div>`;}
function prepareScoutingReport(){const f=nextFixture();if(!f||!reportDue(career.date,f.date))return;const id=opposition(f,career.clubId),key=`${f.date}:${id}`;career.scoutingReportDates??=[];if(career.scoutingReportDates.includes(key))return;career.scoutingReportDates.push(key);career.news.push({date:career.date,kind:'scouting',clubId:id,fixtureDate:f.date,text:`Scouting report ready: ${clubName(id)}, ${fmtDate(f.date)}. Review their expected lineup and possible tactical approaches.`});}
function leagueClubs(){return `<p>Tap a club for its expected XI.</p><div class="list">${standings().map((c,i)=>`<button class="row league-club" data-action="browse-club" data-club="${c.id}"><span><b>${i+1}. ${html(clubName(c.id))}</b><small>${clubShape(c.id)} · ${html(clubStyle(c.id))} · ${squadPlayers(c.id).length} players</small></span><span>View →</span></button>`).join('')}</div>`;}
function scoutPlayerProfile(id,teamId){if(!id||!player(id))return '';const p=player(id),level=career.scoutingFunding||0,known=teamId===career.clubId,traits=playerTraits(p),positions=Object.keys(p.positions).filter(pos=>positionRatio(p,pos)>=.75||pos===p.primary),s=career.stats[id]||{};return `<article class="scout-profile"><button class="btn slim ghost" data-action="scout-player" data-player="${id}">Close player ×</button><h3>${namedPlayer(p)} · Age ${p.age}</h3>${attributePanel(p)}<p>${p.primary} · ${scoutRating(p,teamId)} ${known?'OVR':'estimated ability'} · ${clubAvailability(id)}</p><p>${known||level>=2?traits.map(html).join(' · '):level===1?html(traits[0]):'Traits: further scouting needed.'}</p><div class="position-list">${(known||level>=2?positions:[p.primary]).map(pos=>`<span class="suit-${suitabilityColour(p,pos)}">${pos} · ${pos===p.primary?'Natural':positionTier(p,pos)==='natural'?'Strong':'Suitable'}</span>`).join('')}</div>${!known&&level<2?'<p class="muted">Scout again to reveal other positions.</p>':''}<p>Season: ${s.appearances||0} appearances · ${s.goals||0} goals · ${s.assists||0} assists · ${s.ratedMinutes?(s.ratingTotal/s.ratedMinutes).toFixed(1):'—'} average performance · ${playerState(id).seasonYellows||0} yellow cards.</p></article>`;}
function recommendedTactics(style,shape){const plan=matchPlan(style,shape);return `<div class="tactical-plan"><p><b>Formation:</b> ${plan.formation} · <b>Style:</b> ${plan.style} · <b>Team orders:</b> ${plan.order}</p><p><b>Individual orders:</b> ${html(plan.individual)}</p><p>${html(plan.reason)}</p><small>Based on their expected shape and style. Check your players’ suitability before changing tactics. Advice is not applied automatically.</small></div>`}
function clubMovementPanel(id,recent=false){
 const moves=clubMovements(career,id),cutoff=addDays(career.date,-59);
 const row=move=>`<li><b>${html(player(move.id)?.name||move.id)}</b><br><small>${fmtDate(move.date)} · ${move.kind}${move.from===id?' to '+html(clubName(move.to)):move.from==='FREE'?'':' from '+html(clubName(move.from))}${move.kind==='Transfer'?' · '+fmtMoney(move.fee):move.kind==='Loan'&&move.end?' · Until '+fmtDate(move.end)+(move.contribution!=null?' · '+move.contribution+'% wages':''):''}</small></li>`;
 const list=rows=>rows.length?`<ul class="club-movement-list">${rows.map(row).join('')}</ul>`:'<p class="compact-note">No recorded moves.</p>';
 if(recent){
  const rows=moves.filter(move=>move.date>=cutoff&&move.date<=career.date);
  return `<details><summary>Recent arrivals & departures · 60 days</summary><h4>Arrivals</h4>${list(rows.filter(move=>move.to===id).slice(0,5))}<h4>Departures</h4>${list(rows.filter(move=>move.from===id).slice(0,5))}</details>`;
 }
 return `<details><summary>Transfer & loan history · ${moves.length}</summary>${list(moves)}</details>`;
}
function scoutTeamReport(id,inline=false){const shape=clubShape(id),style=clubStyle(id),picks=bestLineup(id,shape),slots=slotsFor(shape),pool=squadPlayers(id),level=career.scoutingFunding||0,known=id===career.clubId;
 const line=FORMATIONS[shape];let at=0;
 const formation=line.map(group=>`<div class="scout-line">${group.map(pos=>{const pid=picks.lineup[at++],p=player(pid);return `<span class="scout-position"><img class="scout-kit" src="${kitAsset(id,pos==='GK')}" alt="">${pos}<b>${p?html(p.name.split(' ').at(-1)):'Vacant'}</b><small>${p?scoutRating(p,id):'—'}</small></span>`;}).join('')}</div>`).join('');
 const units=scoutUnits(picks.lineup.map(player),slots,level,scoutKey(id)),unitNote=units.length>1&&units[0].rating-units.at(-1).rating>=3?`${units[0].name} looks their strongest unit; ${units.at(-1).name.toLowerCase()} appears less strong by comparison.`:'No clear imbalance between their units is apparent.';
 const threats=picks.lineup.map(player).filter(p=>p&&['ST','LW','RW','AM'].includes(p.primary)).sort((a,b)=>scoutEstimate(b,level,scoutKey(id)).centre-scoutEstimate(a,level,scoutKey(id)).centre).slice(0,2);
 const unavailable=pool.filter(p=>!eligible(p.id)),recent=allResults().filter(f=>f.home===id||f.away===id).slice(-3).reverse(),news=career.news.filter(n=>n.clubId===id||pool.some(p=>n.text.includes(p.name))).slice(-3).reverse();
 const row=(p,i=null)=>`<button class="scout-roster-row" data-action="scout-player" data-player="${p.id}"><span class="shirt shirt-small" style="--shirt:${p.primary==='GK'?'#d3a548':id===career.clubId?myColour():club(id).colour}"><b>${p.number}</b></span><span><b>${namedPlayer(p)}</b><small>${i===null?p.primary:slots[i]} · Age ${p.age} · ${scoutRating(p,id)} ${known?'OVR':'est.'}</small><small class="${eligible(p.id)?'muted':'unavailable-text'}">${clubAvailability(p.id)}</small></span><span>View ↗</span></button>`;
 return `<div class="scout-team-report" data-scout-team="${id}"><span class="eyebrow">${known?'Club squad':SCOUT_LEVELS[level].name+' · '+(level>=2?'Higher':'Limited')+' confidence'} · ${fmtDate(career.date)}</span><h3>${html(clubName(id))} · ${shape}</h3>${managerCard(id)}<p>${html(style)} style · Expected lineup, subject to changes. ${known?'':'Rating ranges are scout estimates.'}</p><div class="scout-columns"><div class="scout-left" data-rotation-scroll="scout-left"><p class="scout-assessment"><b>Assessment:</b> ${html(unitNote)}</p><details><summary>Expected XI · ${shape}</summary><div class="scout-formation">${formation}</div><div class="scout-roster">${picks.lineup.map((pid,i)=>pid?row(player(pid),i):'<p>Vacant position</p>').join('')}</div></details></div><div class="scout-right" data-rotation-scroll="scout-right"><h3>Recommended match plan</h3>${recommendedTactics(style,shape)}<details class="scout-analysis"><summary>Further tactical analysis</summary>${scoutAdvice(style,shape).map(t=>`<p>${html(t)}</p>`).join('')}<p class="muted">Suggestions, not guaranteed weaknesses. Reassess during the match.</p></details><p><b>Likely threats:</b> ${threats.map(p=>`${html(p.name)} (${p.primary}, ${scoutRating(p,id)} est.)`).join(' · ')||'No clear attacking standout.'}</p><p><b>Unavailable:</b> ${unavailable.map(p=>`${html(p.name)} — ${clubAvailability(p.id)}`).join('; ')||'No reported injuries or suspensions.'}</p><details><summary>Full squad · ${pool.length} players</summary><div class="scout-roster">${pool.sort((a,b)=>comparePositions(a,b)).map(p=>row(p)).join('')}</div></details><div data-club-detail>${scoutPlayerProfile(scoutedPlayer,id)}</div>${clubMovementPanel(id,true)}${inline?'':clubMovementPanel(id)}${news.length?`<details><summary>Club news</summary>${news.map(n=>`<p>${fmtDate(n.date)} · ${html(n.text)}</p>`).join('')}</details>`:''}${recent.length?`<details><summary>Recent results</summary>${recent.map(f=>`<p>${html(clubName(f.home))} ${f.homeGoals}–${f.awayGoals} ${html(clubName(f.away))}</p>`).join('')}</details>`:''}</div></div></div>`;
}
function clubBrowserPanel(){return browsedClub?`<div class="overlay club-browser-overlay" role="dialog" aria-modal="true" aria-label="Club scouting"><div class="modal club-browser-modal"><button class="panel-close" data-action="close-club" aria-label="Close club scouting">×</button>${scoutTeamReport(browsedClub)}<button class="btn" data-action="close-club">Back</button></div></div>`:'';}
function closeClubBrowser(){browsedClub=null;scoutedPlayer=null;opponentOpen=clubReturnFixture;clubReturnFixture=false;render();}
root.addEventListener('toggle',event=>{if(event.target.matches?.('.simple-section-picker')&&event.target.isConnected)stadiumSectionPickerOpen=event.target.open;if(match?.phase==='live'&&event.target.isConnected){const key=event.target.matches('.live-tactics')?'tacticsOpen':event.target.matches('.live-subs')?'playersOpen':event.target.matches('.live-commentary-toggle')?'commentaryOpen':null;if(key){match[key]=event.target.open;save();}}if(event.target.matches?.('.training-individual')&&event.target.isConnected){career.ui??={};career.ui.trainingPracticeExpanded=event.target.open;}if(event.target.matches?.('.prematch-brief')&&event.target.isConnected)preMatchBriefOpen=event.target.open;if(event.target.matches?.('.full-statistics')&&event.target.isConnected)fullStatisticsExpanded=event.target.open;if(event.target.matches?.('.lineup-tactics')&&event.target.isConnected)tacticsExpanded=event.target.open;if(event.target.matches?.('.match-opponent')&&event.target.isConnected)opponentScoutExpanded=event.target.open;},true);
function matchOpponentPanel(){const id=opposition(match,career.clubId);return `<details class="match-opponent" ${opponentScoutExpanded?'open':''}><summary>Opponent scouting · ${html(clubName(id))} · ${clubShape(id)}</summary>${scoutTeamReport(id,true)}</details>`;}
function calendarCompetitionKind(f){return f.friendly?'friendly':[CL_ID,UC_ID].includes(f.competition)?'europe':f.kind==='cup'?'domestic':f.kind==='playoff'?'playoff':'league';}
function calendarEventKind(e){return e.kind==='fixture'?calendarCompetitionKind(e.fixture):e.kind;}
function calendarCompetitionName(f){return f.friendly?'Friendly':[CL_ID,UC_ID,CUP_ID,FA_ID].includes(f.competition)?cupName(f.competition):f.kind==='playoff'?'Promotion play-off':divisionInfo(divisionOf(career)).name;}
function calendarView(){
 calendarMonth??=career.date.slice(0,7);calendarDay??=career.date;
 const leagueContext=leagueSituation(career,source),events=calendarEvents(career),days=monthDays(calendarMonth);
 const mark=date=>events.set(date,[...(events.get(date)||[]),{kind:'market'}]);
 for(const d of career.futureTransfers||[])if(d.status==='agreed'&&d.to===career.clubId)mark(d.arrival);
 for(const day of days)if(typeof day==='string'&&['03-31','07-01'].includes(day.slice(5))&&!events.get(day)?.some(e=>e.kind==='market'))mark(day);
 const selected=events.get(calendarDay)||[],label=new Date(calendarMonth+'-01T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
 const names={market:'Transfer date',league:'League',domestic:'Domestic cup',europe:'Europe',friendly:'Friendly',playoff:'Play-off',report:'Report',wages:'Wages',stadium:'Stadium',booking:'Booking',draw:'Cup draw'};
 const eventMarkup=e=>{if(e.kind==='market')return '<span hidden></span>';if(e.kind==='draw')return `<div class="calendar-event"><span><b>${cupName(e.competition)} · ${html(e.round.name)} draw</b><small>${e.round.drawDate>career.date?'Scheduled draw event':e.round.eventSeen?'Draw completed':'Draw ready to review'}</small></span><button class="btn slim" data-action="open-${e.competition}">View →</button></div>`;if(e.kind==='booking'){const b=e.booking;return `<div class="calendar-event"><span><b>${html(b.title)}</b><small>${e.reserved?'Setup / recovery day':b.status==='completed'?'Completed · report available':'Accepted stadium booking'}</small></span><button class="btn slim" data-action="open-club-events">View →</button></div>`}if(e.kind==='fixture'){const f=e.fixture,played=f.homeGoals!==null,rival=!played&&runInRival(leagueContext,f,career.clubId);return `<button class="calendar-event competition-${calendarCompetitionKind(f)}" data-action="calendar-fixture" data-index="${e.index}"><span><small class="competition-label">${html(calendarCompetitionName(f))}</small>${rival?`<small class="run-in-label">${rival.label} · currently #${rival.position} · ${rival.gap} points apart</small>`:''}<b>${f.kind==='cup'?cupStage(f)+' · ':''}${f.home===career.clubId?'Home':'Away'} · ${html(clubName(opposition(f,career.clubId)))}</b><small>${played?`${f.homeGoals}–${f.awayGoals} · Full report →`:(f.kickoff||'15:00')+' · Preview →'}</small></span></button>`}const target=e.kind==='wages'?'finances':e.kind==='stadium'?'facilities':e.news.kind;const attrs=target==='facilities'?'data-action="section" data-section="facilities"':target==='development'?'data-action="open-development"':target==='youth'?'data-action="open-youth"':target==='scouting'?`data-action="browse-club" data-club="${e.news.clubId}"`:`data-action="news-review" data-target="${target}"`;return `<div class="calendar-event"><span><b>${names[e.kind]}</b><small>${e.planned?'Scheduled weekly payroll · amount depends on your squad.':e.opening?'Estimated reopening of the stand under construction.':html(e.news.text)}</small></span><button class="btn slim" ${attrs}>View →</button></div>`};
 return `<div class="calendar-layout"><section class="calendar-month"><div class="calendar-toolbar"><button class="btn slim" data-action="calendar-month" data-delta="-1" aria-label="Previous month">‹</button><b>${label}</b><button class="btn slim" data-action="calendar-month" data-delta="1" aria-label="Next month">›</button><button class="btn slim" data-action="calendar-today">Today</button></div><div class="calendar-weekdays">${['M','T','W','T','F','S','S'].map((day,i)=>`<span aria-label="${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]}">${day}</span>`).join('')}</div><div class="calendar-grid">${days.map(date=>{const dayEvents=events.get(date)||[],kinds=[...new Set(dayEvents.map(calendarEventKind))],rivalDay=dayEvents.some(e=>e.kind==='fixture'&&e.fixture.homeGoals===null&&runInRival(leagueContext,e.fixture,career.clubId));return `<button class="calendar-cell ${rivalDay?'run-in-day':''} ${date.slice(0,7)!==calendarMonth?'outside':''} ${date===career.date?'today':''} ${date===calendarDay?'chosen':''} ${dayEvents.some(e=>e.kind==='fixture')?'own-fixture-day':''}" data-action="calendar-day" data-date="${date}" aria-pressed="${date===calendarDay}" aria-label="${fmtDate(date)}${rivalDay?' · Nearby league rival':''}${kinds.length?': '+kinds.map(k=>names[k]).join(', '):''}"><span>${Number(date.slice(-2))}${rivalDay?' <small class="run-in-symbol" aria-hidden="true">R</small>':''}</span><span class="calendar-dots">${kinds.map(kind=>`<i class="calendar-dot ${kind}" ${kind==='market'?'style="background:#ffc647"':''} aria-hidden="true"></i>`).join('')}${kinds.filter(k=>['league','domestic','europe','friendly','playoff'].includes(k)).map(k=>`<small class="calendar-type ${k}">${({league:'L',domestic:'C',europe:'E',friendly:'F',playoff:'P'})[k]}</small>`).join('')}</span></button>`}).join('')}</div><div class="calendar-legend">${Object.entries(names).map(([kind,name])=>`<span><i class="calendar-dot ${kind}" ${kind==='market'?'style="background:#ffc647"':''}></i>${name}</span>`).join('')}<small>L League · C Cup · E Europe · F Friendly · P Play-off · R Late-season rival</small></div></section><section class="calendar-agenda"><h3>${fmtDate(calendarDay)}</h3>${marketStrip(calendarDay,true)}<div class="calendar-advance-controls"><button class="btn primary" data-action="calendar-advance" data-date="${calendarDay}" ${calendarDay<=career.date||calendarAdvancing?'disabled':''}>Advance to ${Number(calendarDay.slice(-2))} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(calendarDay.slice(5,7))-1]}</button><button class="btn" data-action="calendar-next-match" ${!nextFixture()||calendarAdvancing?'disabled':''}>Next match</button></div>${selected.map(eventMarkup).join('')||'<p class="compact-note">No scheduled club events.</p>'}<details class="calendar-archives" ${career.archives.length?"":"hidden"}><summary>Previous seasons · match reports</summary>${career.archives.map((a,i)=>`<details><summary>Season ${a.season}</summary>${a.reports.map((r,j)=>`<button class="btn slim" data-action="archived-report" data-season="${i}" data-report="${j}">${fmtDate(r.date)} · ${html(clubName(r.opponent))} · ${r.us}–${r.them}</button>`).join('')}</details>`).join('')||'<p>No previous seasons yet.</p>'}</details></section></div>`;
}
function divisionPicker(id,setupMode=false){const scot=setupMode?setup.country==='scotland':id.startsWith('scot-');return `${setupMode?'':`<div class="tabs country-tabs" aria-label="Choose country">${[['premier','England','gb-eng'],['scot-premier','Scotland','gb-sct']].map(([division,name,flag])=>`<button class="btn slim country-back ${scot===division.startsWith('scot-')?'selected':''}" data-action="browse-division" data-division="${division}"><img src="assets/flags/${flag}.svg" alt=""> ${name}</button>`).join('')}</div>`}<div class="tabs division-tabs" aria-label="Choose division">${DIVISIONS.filter(d=>scot===d.id.startsWith('scot-')).map(d=>`<button class="btn slim ${d.id===id?'selected':''}" data-action="${setupMode?'setup-division':'browse-division'}" data-division="${d.id}">${d.name}</button>`).join('')}</div>`;}
function competitionFixtures(id){return career.schedule.flatMap(r=>r.fixtures.filter(f=>f.competition===id&&!f.friendly).map(f=>`<div class="row ${[f.home,f.away].includes(career.clubId)?'mine':''}"><span><small>${fmtDate(r.date)} · ${f.kind==='playoff'?(f.neutral?'Neutral playoff final':`Playoff semi-final · leg ${f.leg}`):'League'}</small>${html(clubName(f.home))} v ${html(clubName(f.away))}</span><b>${f.homeGoals===null?f.kickoff:`${f.homeGoals}–${f.awayGoals}${f.penalties?` (pens ${f.penalties.home}–${f.penalties.away})`:''}${f.decision==='away goals'?' · away goals':''}`}</b></div>`)).join('')}
function cupPanel(id=sub===FA_ID?FA_ID:CUP_ID){
 const cup=cupState(id),title=cupName(id);
 if(!cup||cup.status==='deferred')return `<h3>${title}</h3><p>Your existing season keeps its fixtures. The cup starts next season.</p>`;
 const round=cup.rounds[cupSelectedRound??cup.current]||cup.rounds.at(-1),shown=round.ties.slice(0,round.revealed);
 const fixtures=(id===FA_ID?faFixtures(career):cupFixtures(career)).filter(f=>f.cupRound===round.index);
 return `<h3>${title}${cup.winner?' · '+html(clubName(cup.winner))+' win':''}</h3><p class="compact-note">${scottishCareer(career)?'Scottish field: seeded entry rounds, single-match ties, extra time and penalties. No replays. Semi-finals and final use the Scottish national venue.':id===FA_ID?'68-club adaptation: Second Division enter in round one; Premier and First enter in round three. Eight random round-one byes and twelve round-three byes. Draws, replays and neutral semi-finals/final.':'68-club adaptation: First Division enter in round two; eight seeded Premier clubs enter in round three. Two-legged early rounds and semi-finals; neutral final.'}</p><div class="tabs">${cup.rounds.map(r=>`<button class="btn slim ${r.index===round.index?'selected':''}" data-action="cup-round" data-round="${r.index}">${r.name}</button>`).join('')}</div><h3>${html(round.name)} draw</h3>${round.drawDate>career.date?`<p>Draw event scheduled for ${fmtDate(round.drawDate)}.</p>`:''}<p>${round.revealed}/${round.ties.length} ties revealed · draw ${fmtDate(round.drawDate)}</p>${round.drawDate<=career.date&&round.revealed<round.ties.length?'<div class="hero-actions"><button class="btn slim primary" data-action="cup-reveal">Next team</button><button class="btn slim" data-action="cup-reveal-all">Show complete draw</button></div>':''}<div class="list">${shown.map(t=>`<div class="row ${[t.home,t.away].includes(career.clubId)?'cup-mine':''}"><span>${html(clubName(t.home))} v ${html(clubName(t.away))}</span><b>${t.winner?'Through: '+html(clubName(t.winner)):''}</b></div>`).join('')}</div>${partialDrawTeam(round)}${round.revealed===round.ties.length&&round.byes?.length?`<p><b>Byes:</b> ${round.byes.map(x=>html(clubName(x))).join(', ')}. Advance without a match.</p>`:''}${round.revealed===round.ties.length?`<h3>Fixtures and results</h3><div class="list">${fixtures.map(f=>`<div class="row ${[f.home,f.away].includes(career.clubId)?'mine':''}"><span><small>${fmtDate(f.date)} · ${f.neutral?html(fixtureVenue(f,source,career,usableCapacity(career,myClub())).name):f.replay?'Replay':f.legs===2?'Leg '+f.leg:'Single match'}</small>${html(clubName(f.home))} v ${html(clubName(f.away))}</span><b>${f.homeGoals===null?f.kickoff:`${f.homeGoals}–${f.awayGoals}${f.penalties?' · pens '+f.penalties.home+'–'+f.penalties.away:''}${f.decision==='away goals'?' · away goals':''}${f.extraTime?' · aet':''}${f.replayRequired?' · replay arranged':''}`}</b></div>`).join('')}</div>`:''}<details><summary>Previous cup seasons</summary>${(id===FA_ID?career.faHistory||[]:career.cupHistory||[]).map(x=>`<p>Season ${x.season}: ${x.winner?html(clubName(x.winner))+' — winners':'Not played (existing career)'}</p>`).join('')||'<p>None yet.</p>'}</details>`;
}

let clDrawTimer=null,clDrawWatching=false;
function stopCLDraw(){clearInterval(clDrawTimer);clDrawTimer=null;clDrawWatching=false;}
function stepCLDraw(){const event=pendingDraw(career);if(![CL_ID,UC_ID].includes(event?.competition)){stopCLDraw();return;}const r=event.round;if(r.type==='groups')r.revealed=Math.min(r.selections.length,r.revealed+1);else revealDrawTeam(r);if(r.revealed===r.selections.length)stopCLDraw();save();render();}
function watchCLDraw(){if(clDrawWatching){stopCLDraw();render();return;}const event=pendingDraw(career);if(![CL_ID,UC_ID].includes(event?.competition))return;const round=event.round;clDrawWatching=true;clDrawTimer=setInterval(()=>{if(pendingDraw(career)?.round!==round){stopCLDraw();return;}stepCLDraw();},1500);render();}
function clGroupMarkup(stage,reveal=false){if(reveal){const visible=new Set(stage.selections.slice(0,stage.revealed).map(x=>x.id)),last=stage.selections[stage.revealed-1]?.id;return stage.groups.map(g=>`<section class="draw-group ${g.clubs.includes(career.clubId)?'mine':''}"><h3>Group ${g.name}</h3><ol>${g.clubs.map(id=>`<li class="${id===career.clubId?'mine':''} ${visible.has(id)&&id===last?'new-draw':''}">${visible.has(id)?html(clubName(id)):'Awaiting draw'}</li>`).join('')}</ol></section>`).join('');}return stage.groups.map(g=>{const rows=clGroupTable(career,g,stage.index),visible=new Set(stage.selections.slice(0,stage.revealed).map(x=>x.id));return `<section class="cl-group"><h3>Group ${g.name}</h3><div class="table-wrap"><table class="league-table"><thead><tr><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${rows.filter(t=>!reveal||visible.has(t.id)).map(t=>`<tr class="${t.id===career.clubId?'mine':''}"><td><button data-action="browse-club" data-club="${t.id}">${html(clubName(t.id))}</button></td><td>${t.P}</td><td>${t.GF-t.GA}</td><td>${t.Pts}</td></tr>`).join('')||'<tr><td colspan="4">Awaiting draw</td></tr>'}</tbody></table></div></section>`;}).join('');}
function europeanDrawPanel(r,competition=CL_ID){return `<div class="overlay draw-event-overlay" role="dialog" aria-modal="true" aria-label="${cupName(competition)} draw"><div class="modal day-event"><span class="eyebrow">${fmtDate(r.drawDate)} / European draw</span><h2>${cupName(competition)} · ${html(r.name)}</h2><p>Your club are in this draw. ${r.revealed}/${r.selections.length} ${r.type==='groups'?'club selections':'ties'} revealed.</p>${r.type==='groups'?`<div class="draw-groups">${clGroupMarkup(r,true)}</div>`:r.ties.slice(0,r.revealed).map(t=>`<p class="${[t.home,t.away].includes(career.clubId)?'mine':''}">${html(clubName(t.home))} v ${html(clubName(t.away))}</p>`).join('')}${partialDrawTeam(r)}${calendarStopControls('draw:'+competition,'')}<div class="modal-actions">${r.revealed<r.selections.length?`<button class="btn primary" data-action="cl-draw-watch">${clDrawWatching?'Pause draw':'Watch draw'}</button><button class="btn" data-action="cl-draw-next">Next team</button>${r.type==='groups'?'<button class="btn" data-action="cl-draw-group">Skip to end of group</button>':''}<button class="btn" data-action="cl-draw-end">Show complete draw</button>`:'<button class="btn primary arrow" data-action="draw-event-finish">Continue career</button>'}</div></div></div>`;}
function championsPanel(){return europeanCompetitionPanel(CL_ID);}
function uefaPanel(){return europeanCompetitionPanel(UC_ID);}
function europeanCompetitionPanel(id){
 const isCL=id===CL_ID,state=isCL?career.championsLeague:career.uefaCup,title=cupName(id);
 if(state.status==='deferred')return `<h3>${title}</h3><p>This existing season keeps its fixtures. Entry begins next season.</p>`;
 const tabs=isCL?[['tables','Tables'],['fixtures','Fixtures'],['results','Results'],['clubs','Clubs']]:[['fixtures','Fixtures'],['results','Results'],['clubs','Clubs']];
 const selected=career.ui.europeanViews?.[id],screen=tabs.some(([key])=>key===selected)?selected:tabs[0][0],stages=isCL?state.stages:state.rounds;
 const ready=s=>s.drawDate<=career.date&&s.revealed>=s.selections.length;
 const format=isCL?(state.format==='1998'?'24 clubs · six groups · six winners and two best runners-up reach the quarter-finals.':state.format==='1999'?'32 clubs · eight groups · top two enter four second-stage groups · top two reach the quarter-finals.':'32 clubs · eight groups · top two enter the round of 16.'):(state.format==='1998'?'64 clubs · six knockout rounds.':'96 first-round clubs · eight Champions League third-place transfers join in the third round · seven knockout rounds.');
 const fixtures=(isCL?clFixtures(career):ucFixtures(career)).filter(f=>ready(stages[isCL?f.clStage:f.ucRound]));
 const pending=stages.filter(s=>!ready(s)).map(s=>`<p class="competition-draw-pending">${html(s.name)} · ${s.drawDate>career.date?'Draw scheduled for '+fmtDate(s.drawDate):'Draw awaiting completion.'} ${!isStreamlined()&&s.drawDate<=career.date&&s.entrants.includes(career.clubId)?`<button class="btn slim" data-action="${isCL?'cl':'uc'}-review-draw" data-stage="${s.index}">Review draw →</button>`:''}</p>`).join('');
 let content='';
 if(screen==='clubs')content=`<h4>Participating clubs · ${state.entrants.length}</h4><p class="compact-note">Tap a club for its squad.</p><div class="list competition-clubs">${[...state.entrants].sort((a,b)=>Number(b===career.clubId)-Number(a===career.clubId)||clubName(a).localeCompare(clubName(b))).map(cid=>`<button class="row league-club ${cid===career.clubId?'mine':''}" data-action="browse-club" data-club="${cid}"><span><b>${html(clubName(cid))}</b><small>${clubShape(cid)} · ${html(clubStyle(cid))}</small></span><span>View →</span></button>`).join('')}</div>`;
 else if(screen==='tables')content=pending+stages.filter(ready).map(stage=>`<details class="cl-stage" ${stage===stages.at(-1)?'open':''}><summary>${html(stage.name)}${stage.completed?' · completed':''}</summary>${stage.type==='groups'?`<div class="cl-groups">${clGroupMarkup({...stage,groups:[...stage.groups].sort((a,b)=>Number(b.clubs.includes(career.clubId))-Number(a.clubs.includes(career.clubId)))})}</div>`:`<div class="list">${stage.ties.map(t=>`<div class="row ${[t.home,t.away].includes(career.clubId)?'mine':''}"><span>${html(clubName(t.home))} v ${html(clubName(t.away))}</span><b>${t.winner?'Through: '+html(clubName(t.winner)):'See Fixtures / Results'}</b></div>`).join('')}</div>`}</details>`).join('');
 else{const played=screen==='results',rows=fixtures.filter(f=>(f.homeGoals!==null)===played).sort((a,b)=>played?b.date.localeCompare(a.date):a.date.localeCompare(b.date));content=`<h4>${played?'Scores & results':'Upcoming fixtures'}</h4>${!played?pending:''}<div class="list competition-fixtures">${rows.map(f=>`<div class="row ${[f.home,f.away].includes(career.clubId)?'mine':''}"><span><button class="club-table-link" data-action="browse-club" data-club="${f.home}">${html(clubName(f.home))}</button> <b>${played?f.homeGoals+'–'+f.awayGoals:'v'}</b> <button class="club-table-link" data-action="browse-club" data-club="${f.away}">${html(clubName(f.away))}</button><small>${html(stages[isCL?f.clStage:f.ucRound].name)}${f.group?' · Group '+f.group:''}${f.leg?' · Leg '+f.leg:''}${f.neutral?' · Neutral final':''}${f.decision?' · '+html(f.decision):''}${f.penalties?' · pens '+f.penalties.home+'–'+f.penalties.away:''}</small></span><small>${fmtDate(f.date)}${!played?'<br>'+f.kickoff:''}</small></div>`).join('')||`<p>${played?'No results yet.':'No confirmed upcoming fixtures.'}</p>`}</div>`;}
 return `<section class="european-competition" data-competition="${id}"><h3>${title}</h3><p class="compact-note">${state.entrants.includes(career.clubId)?'Your club qualified this season.':'Your club are not in this season’s competition.'}${state.winner?' Winners: '+html(clubName(state.winner)):''}</p><div class="tabs competition-view-tabs" aria-label="${title} view">${tabs.map(([key,label])=>`<button class="btn slim ${screen===key?'selected':''}" data-action="european-view" data-competition="${id}" data-view="${key}" aria-pressed="${screen===key}">${label}</button>`).join('')}</div>${content}${state.awaitingTransfers?'<p>The next round awaits Champions League transfer clubs.</p>':''}${isCL&&state.uefaTransfers.length?`<p>UEFA Cup transfer places: ${state.uefaTransfers.map(cid=>html(clubName(cid))).join(', ')}.</p>`:''}<details class="competition-format"><summary>Competition format</summary><p>${format} ${isCL?'Home and away groups; two-legged knockouts; one neutral final.':'Two legs until one neutral final; there are no group standings.'} Period away-goals rule applies.</p></details></section>`;
}

function worldPanel(){
 const b=career.background;
 if(!b||b.season!==career.season)return '';
 const top=Object.values(b.leaders).sort((a,b)=>b.goals-a.goals).slice(0,5);
 return `<details><summary>Beyond your division · World tables</summary><p class="compact-note">Represented clubs only. ${Date.parse(b.started)-Date.parse(career.seasonStart)>86400000?'Earlier rounds count towards tables only. ':''}Scotland A and B exchange two clubs each season. Smaller nations share a pool.</p>
 ${top.length?'<h4>Leading scorers</h4>'+top.map(x=>`<div class="detail-row"><span>${html(player(x.id)?.name||x.id)}</span><b>${x.goals}</b></div>`).join(''):''}
 ${b.groups.map(g=>`<details><summary>${html(g.name)} · ${g.round}/${g.total}</summary><table style="width:100%;text-align:right"><thead><tr><th style="text-align:left">Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${worldRows(g).map(r=>`<tr><td style="text-align:left">${html(clubName(r.id))}</td><td>${r.p}</td><td>${r.gf-r.ga}</td><td><b>${r.pts}</b></td></tr>`).join('')}</tbody></table></details>`).join('')}</details>`;
}
function organiserSection(){
 const id=competitionId();let content='';
 if(sub===CL_ID)content=cupProgressCard(CL_ID)+championsPanel();
 else if(sub===UC_ID)content=cupProgressCard(UC_ID)+uefaPanel();
 else if(isCup(sub))content=cupProgressCard(sub)+cupPanel(sub);
 else if(sub==='overview')content=competitionSummary()+organiserAside();
 else if(sub==='options')content=audioControls()+'<club-screen-awake></club-screen-awake>'+notificationOptions()+backupControls()+gettingStarted()+leagueRules();
 else if(sub==='season-review')content=seasonReviewArchive();
 else if(sub==='club-history')content=clubHistoryPanel();
 else if(sub==='events')content=clubEventsSection();
 else if(sub==='clubs')content=`<div class="list">${standings(id).map((c,i)=>`<button class="row league-club" data-action="browse-club" data-club="${c.id}"><span><b>${i+1}. ${html(clubName(c.id))}</b><small>${clubShape(c.id)} · ${squadPlayers(c.id).length} players</small></span><span>View →</span></button>`).join('')}</div>`;
 else if(sub==='calendar')content=friendlyInvitationsPanel()+calendarView();
 else if(sub==='fixtures')content=`<div class="list competition-fixtures">${competitionFixtures(id)}</div>`;
 else if(sub==='week-plan')content=matchWeekPanel();
 else if(sub==='news')content=leagueNewsPanel();
 else if(sub==='stories')content=seasonStoriesPanel();
 else content=(id===divisionOf(career)?leagueSituationPanel():'')+leagueTableMarkup(null,id)+`<p class="table-legend">${id==='scot-first'?'Green: champions promoted. No relegation below this playable division.':id==='scot-premier'?'Blue: projected Champions League place · Orange: UEFA league place · Red: one relegation place.':id==='premier'?'Blue: projected CL places · Orange: projected UC league places · Red: relegation. Cup results can change qualification; a cup route may lie elsewhere in the table.':'Green: automatic promotion · Amber: playoffs'+(id==='first'?' · Red: relegation':'. No relegation below the playable Second Division.')}</p>`;
 return `${sub==='overview'?'':'<span class="eyebrow">Season / Competitions</span>'}${!['table','fixtures','clubs'].includes(sub)?'':divisionPicker(id)}${['events','options','calendar'].includes(sub)?'':tabBar([['overview','Your competitions'],['week-plan','Match-week planner'],['news','League newsroom'],['stories','Season stories'],['club-history','Club records & history'],['season-review','Season review archive'],['table','League table'],['fixtures','Fixtures & results'],[CL_ID,'Champions League'],[UC_ID,'UEFA Cup'],[CUP_ID,cupName(CUP_ID)],[FA_ID,cupName(FA_ID)],...(!isStreamlined()?[['clubs','Clubs']]:[])])}${content}${sub==='table'?worldPanel():''}${['table',CL_ID,UC_ID,CUP_ID,FA_ID].includes(sub)?historicalWinnersPanel(isCup(sub)?sub:id):''}`;
}

function positionPlayerPanel(){const panel=document.querySelector('.player-panel');if(!panel)return;if(screenMode()==='landscape'){const top=document.querySelector('.career-topbar')?.getBoundingClientRect().bottom||8,bottom=document.querySelector('.bottom-nav')?.getBoundingClientRect().top||innerHeight-8;panel.style.width=Math.min(370,innerWidth*.43)+'px';panel.style.left=(innerWidth-Math.min(370,innerWidth*.43)-12)+'px';panel.style.top=(Math.min(top+8,innerHeight*.25))+'px';panel.style.maxHeight=Math.max(100,bottom-top-16)+'px';return}panel.style.maxHeight='';const candidates=[...document.querySelectorAll(`.${instructionAnchorType}[data-player="${instructionPlayer}"]`)];const anchor=candidates.find(el=>{const r=el.getBoundingClientRect();return r.height&&r.bottom>0&&r.top<innerHeight})||candidates[0];if(!anchor)return;const rect=anchor.getBoundingClientRect(),width=Math.min(370,innerWidth-24),height=Math.min(panel.scrollHeight,innerHeight*.7);panel.style.width=`${width}px`;panel.style.left=`${Math.max(12,Math.min(innerWidth-width-12,rect.left+rect.width/2-width/2))}px`;panel.style.top=`${Math.max(12,Math.min(innerHeight-height-12,rect.top-height-10>=12?rect.top-height-10:rect.bottom+10))}px`}
function mountMenuFallback(frame){if(!frame?.isConnected||frame.dataset.fallback)return;const index=Number(frame.dataset.menuIndex),shot=menuScenes[index];if(!shot)return;frame.dataset.fallback='engine';frame.innerHTML=sceneSvg(shot.club,shot.site,false,shot.evening,true);frameTitleScene();}
async function readyMenuFrame(frame){const img=frame.querySelector('img');if(!img)return true;try{await img.decode();return true}catch{mountMenuFallback(frame);return frame.isConnected}}
function frameTitleScene(){const screen=document.querySelector('.title-screen');if(!screen||screen.classList.contains('artwork-title'))return;const hero=screen.querySelector('.hero-copy'),backdrop=screen.querySelector('.title-backdrop'),label=screen.querySelector('.menu-scene-label'),portrait=innerHeight>=innerWidth;const top=portrait?hero.getBoundingClientRect().bottom+8:8,bottom=label?.getBoundingClientRect().height||34;backdrop.style.top=top+'px';backdrop.style.bottom=(bottom+16)+'px';backdrop.style.left=portrait?'0':'47%';backdrop.style.right='0';for(const frame of backdrop.querySelectorAll('[data-menu-index]')){const img=frame.querySelector('img'),m=menuFraming.find(m=>m.scene===legacyMenuScenes.indexOf(menuScenes[Number(frame.dataset.menuIndex)])&&m.mode===(portrait?'mobile':'desktop'));if(!img||!m)continue;const [bx,by,bw,bh]=m.box,[x,y,w,h]=m.stadium,[cx,cy]=m.centre,ax=(cx-bx)/bw,ay=(cy-by)/bh,W=backdrop.clientWidth,H=backdrop.clientHeight;const scale=Math.min((W-20)/w,(H*.58-10)/(cy-y),(H*.42-10)/(y+h-cy));if(scale<=0)continue;Object.assign(img.style,{position:'absolute',width:bw*scale+'px',height:bh*scale+'px',left:W/2-bw*scale*ax+'px',top:H*.58-bh*scale*ay+'px',maxWidth:'none'});} for(const svg of backdrop.querySelectorAll('svg[data-title-frame]')){const [cx,fy,x,y,w,h]=svg.dataset.titleFrame.split(' ').map(Number),ratio=backdrop.clientWidth/Math.max(1,backdrop.clientHeight),anchor=.58,pad=12,width=Math.max((Math.max(cx-x,x+w-cx)+pad)*2,(fy-y+pad)*ratio/anchor,(y+h-fy+pad)*ratio/(1-anchor));svg.setAttribute('viewBox',`${cx-width/2} ${fy-width/ratio*anchor} ${width} ${width/ratio}`);svg.setAttribute('preserveAspectRatio','xMidYMid meet')}}

function advanceTitleScene(){
 if(view!=='title')return;
 const nextIndex=(titleSceneIndex+1)%menuScenes.length;
 const backdrop=document.querySelector('.title-backdrop');
 if(!backdrop)return;
 const previous=backdrop.querySelector('.scene.is-visible');
 backdrop.insertAdjacentHTML('beforeend',menuFrame(nextIndex));
 const incoming=backdrop.lastElementChild;
 readyMenuFrame(incoming).then(ready=>{if(!ready)return;return requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(view!=='title'||!incoming.isConnected)return;
  titleSceneIndex=nextIndex;
  const shot=menuScenes[nextIndex],c=shot.club,label=backdrop.parentElement.querySelector('[data-menu-scene-label]');
  frameTitleScene();incoming.classList.add('is-visible');previous?.classList.remove('is-visible');
  if(label)label.textContent=`${c.name} · ${c.ground} · ${fixedSurroundings(c.id)?.name||SITES.find(x=>x[0]===shot.site)?.[1]||shot.site} · ${shot.evening?'Evening':'Day'}`;
  setTimeout(()=>{if(previous?.parentElement===backdrop)previous.remove()},1800);
 }));}).catch(()=>incoming.remove());
 titleSceneTimer=setTimeout(advanceTitleScene,14000);titleSceneTimer?.unref?.();
}

function rememberCareerPanel(){
 if(view!=='career')return;
 const pane=document.querySelector('.section-content'),area=document.querySelector('.dash-grid');
 careerPanelStates.set(section,{sub,scrollTop:area?.scrollTop||0,paneScroll:pane?.scrollTop||0,workspaceScroll:root.querySelector('.workspace-body')?.scrollTop||0});
 if(pane)careerPanelNodes.set(section,pane);
}
function syncCareerPanelVisibility(){
 const screen=document.querySelector('.career-screen');if(!screen)return;
 screen.classList.toggle('panel-open',careerPanelOpen);syncWorkspaceControls();screen.querySelector('.stadium-manager-card')?.remove();screen.querySelector('.stadium-dashboard')?.remove();if(!careerPanelOpen&&!match)screen.insertAdjacentHTML('beforeend',stadiumDashboard()+stadiumManagerCard());syncSpotlight();
 const grid=screen.querySelector('.dash-grid'),dock=screen.querySelector('.advance-dock');
 if(grid)grid.hidden=!careerPanelOpen;if(dock)dock.hidden=!careerPanelOpen;
 screen.querySelectorAll('[data-action="section"]').forEach(button=>{const active=careerPanelOpen&&button.dataset.section===section;button.classList.toggle('active',active);button.setAttribute('aria-expanded',String(active));});
}
function toggleCareerPanel(next){
 if(!['hub','squad','facilities','finances','organiser','club','inbox','calendar','settings'].includes(next))return;
 if(section===next&&careerPanelOpen){careerPanelOpen=false;instructionPlayer=null;render();return;}
 openRoute(next,careerPanelStates.get(next)?.sub||(next==='organiser'?'overview':'lineup'));
}

function frameCareerScene(){
 const screen=document.querySelector('.career-screen'),svg=screen?.querySelector(':scope>.scene svg[data-career-frame]');if(!screen||!svg)return;
 const top=screen.querySelector('.career-topbar')?.getBoundingClientRect().height||0;
 const nav=screen.querySelector('.bottom-nav')?.getBoundingClientRect().height||0,ticker=screen.querySelector('.results-ticker')?.getBoundingClientRect().height||0;
 const notice=screen.querySelector('.notification-stack')?.getBoundingClientRect().height||0;
 for(const [label,value] of [['notice',notice],['nav',nav],['top',top],['bottom',nav+ticker]]){
  const name='--career-'+label+'-height';
  if(screen.style.getPropertyValue(name)!==value+'px')screen.style.setProperty(name,value+'px');
 }
 const [cx,fy,fw,fh,paintTop,paintBottom]=svg.dataset.careerFrame.split(' ').map(Number);
 const ratio=svg.parentElement.clientWidth/Math.max(1,svg.parentElement.clientHeight);
 // The scene already lives between the header and bottom controls. Fit its
 // complete geometry in both dimensions; rotation must never crop roofs.
 const width=Math.max(fw*1.12,fw+18,(fh+18)*ratio),height=width/ratio;
 const y=height<=paintBottom-paintTop?Math.max(paintTop,Math.min(paintBottom-height,fy-height/2)):fy-height/2;
 const box=`${cx-width/2} ${y} ${width} ${height}`;
 if(svg.getAttribute('viewBox')!==box)svg.setAttribute('viewBox',box);
 if(svg.getAttribute('preserveAspectRatio')!=='xMidYMid meet')svg.setAttribute('preserveAspectRatio','xMidYMid meet');
}
function render(){const previous=panelSquads,previousTables=renderTables;panelSquads=new Map();renderTables=new Map();try{return renderContent();}finally{panelSquads=previous;renderTables=previousTables;}}
function syncGameAudio(){setAudioContext({view,career,match,panelOpen:careerPanelOpen,section,sub,trainingFocus:career?trainingMode(career,source,nextFixture()):null,matchExitOpen});}
function queueStadiumSurface(svg){
 if(preparedSurfaces.has(svg))return;
 preparedSurfaces.add(svg);
 const prepare=()=>{
  if(svg.isConnected)prepareStadiumSurface(svg);
  else preparedSurfaces.delete(svg);
 };
 if(typeof requestIdleCallback==='function')requestIdleCallback(prepare,{timeout:250});
 else setTimeout(prepare,50);
}
function renderContent(){
 if(view==='career'&&career?.employment?.dismissal&&!calendarBatch){
  disposeStadiumLife();
  clearInterval(tickerTimer);tickerTimer=null;clearInterval(timer);timer=null;
  const scroll=root.querySelector('.employment-desk')?.scrollTop??0;
  root.innerHTML=employmentDesk();
  const desk=root.querySelector('.employment-desk');
  if(desk)desk.scrollTop=scroll;
  return;
 }
 if(view==='career'&&match?.phase==='live'&&match.pitch&&root.querySelector('[data-career-pitch]')){
  syncMatchExit();
  syncNavigation();
  return;
 }
 if(calendarBatch)return;
 if(calendarAdvancing&&calendarRunTarget){setAudioContext({view,career,match:null,panelOpen:true,section:'calendar'});disposeStadiumLife();root.innerHTML=calendarProgressScreen();return;}
 syncGameAudio();
 if(match?.phase==='report'&&!notifyEnabled('post-report')){closeMatchReport();return;}
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(paintMatchHighlights);
 if(calendarBatch)return;
 if(view==='career'&&careerPanelOpen){career.ui.destinationRoutes??={};const group=navigationGroup();if(['team','club','competitions','inbox'].includes(group))career.ui.destinationRoutes[group]={section,sub};}
 if(trackManagerVisits())save();
 const drawScroll=root.querySelector('.draw-event-overlay .day-event')?.scrollTop;captureRotationScroll();clearTouchDrag();if(drawScroll!==undefined)requestAnimationFrame(()=>{const el=root.querySelector('.draw-event-overlay .day-event');if(el)el.scrollTop=drawScroll;});
 if(view==='career'&&match?.phase==='live'&&document.querySelector('.live-modal [data-live-minute]')){refreshLiveInterface();positionPlayerPanel();syncMatchExit();syncNavigation();return;}
 disposeStadiumLife();
 const scrollKey=view==='career'?section+'/'+sub:null,area=document.querySelector('.dash-grid');
 const scrollTop=lastScrollSection===scrollKey?(area?.scrollTop||0):(careerPanelStates.get(section)?.sub===sub?careerPanelStates.get(section).scrollTop:0)||0;
 if(tickerState.animation){tickerState.elapsed=tickerState.animation.currentTime||0;tickerState.animation.cancel();tickerState.animation=null;}
 clearInterval(tickerTimer);tickerTimer=null;clearInterval(timer);timer=null;clearTimeout(titleSceneTimer);titleSceneTimer=null;
 if(view==='career'){
  const fixture=dashboardFixture();
  const key=JSON.stringify([career.clubId,career.site,myColour(),career.stadium,career.construction,!!match,fixture?inferredVenueId(fixture):null,fixture?.home,fixture?.away,fixture?.phase,fixture?.kickoff>='17:30',stadiumPhase(),activeStadiumEvent(career)?.id,clubName(career.clubId),myClub().ground]);
  const screen=root.querySelector('.career-screen'),cachedScene=sceneNodeCache.get(key),template=document.createElement('template');template.innerHTML=dashboard(screen&&careerSceneKey===key||cachedScene?'<div class="scene"></div>':undefined,fixture);const next=template.content.firstElementChild;
  if(screen){
   const oldScene=screen.querySelector(':scope>.scene'),newScene=next.querySelector(':scope>.scene');
   const oldMatch=screen.querySelector(':scope>.overlay[aria-label="Matchday"]'),newMatch=next.querySelector(':scope>.overlay[aria-label="Matchday"]');
   let keepMatch=false;
   if(oldMatch&&newMatch&&careerSceneKey===key&&!oldMatch.querySelector('.live-modal')&&match?.phase!=='live'){const head=oldMatch.querySelector('.modal-head');head.replaceWith(newMatch.querySelector('.modal-head'));keepMatch=true;newMatch.remove();}
   if(careerSceneKey!==key){if(cachedScene){sceneNodeCache.delete(key);newScene.replaceWith(cachedScene);}if(oldScene&&careerSceneKey){sceneNodeCache.set(careerSceneKey,oldScene);while(sceneNodeCache.size>4)sceneNodeCache.delete(sceneNodeCache.keys().next().value);}oldScene?.replaceWith(cachedScene||newScene);}else newScene.remove();
   for(const child of [...screen.children])if(!child.classList.contains('scene')&&!(keepMatch&&child===oldMatch))child.remove();
   for(const child of [...next.children])if(!child.classList.contains('scene'))screen.append(child);
   screen.className=next.className;screen.style.setProperty('--club',myColour());
  }else{if(cachedScene){sceneNodeCache.delete(key);next.querySelector(':scope>.scene')?.replaceWith(cachedScene);}root.replaceChildren(next);}
  careerSceneKey=key;careerPanelNodes.clear();const panel=document.querySelector('.section-content');if(panel)careerPanelNodes.set(section,panel);
 }else{careerSceneKey=null;careerPanelNodes.clear();root.innerHTML=view==='title'?titleView():setupView();}
 const scrollArea=document.querySelector('.dash-grid');if(scrollArea)scrollArea.scrollTop=scrollTop;lastScrollSection=scrollKey;
 updateRenewalPreview();syncWorkspaceControls();frameCareerScene();frameTitleScene();restoreRotationScroll();positionPlayerPanel();document.querySelectorAll('.career-screen>.scene svg,.match-ground svg,.live-stage svg').forEach(queueStadiumSurface);document.querySelectorAll('.pitch-action[data-paused]').forEach(g=>g.ownerSVGElement?.pauseAnimations?.());
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('[data-stadium-event]').forEach(g=>g.ownerSVGElement.pauseAnimations());
 if(view==='career'){syncNewsTicker();prewarmClubBackground();showContractPrompt();}
 if(view==='title'&&!document.querySelector('.artwork-title')){const frame=document.querySelector('.title-backdrop .scene');frame?.classList.add('is-visible');if(frame)readyMenuFrame(frame);titleSceneTimer=setTimeout(advanceTitleScene,14000);titleSceneTimer?.unref?.();}
 if(match?.phase==='live'){syncLiveScene();if(!match.paused)startClock();}
 syncAudioControls();syncMatchExit();syncNavigation();syncSpotlight();
 if(swapFeedback&&swapFeedback.until>Date.now())for(const el of root.querySelectorAll('[data-player]'))if(swapFeedback.ids.includes(el.dataset.player))el.classList.add('swap-complete');
}
const rotationScroll=new Map();let rotationMode=screenMode();
function screenMode(){return matchMedia('(orientation:landscape) and (min-width:600px) and (max-height:650px)').matches?'landscape':'portrait'}
function rotationKey(el){if(el.dataset.rotationScroll?.startsWith('workspace-'))return `${rotationMode}:career:${el.dataset.rotationScroll}`;return `${rotationMode}:${view}:${section}:${sub}:${el.dataset.rotationScroll||el.className}:${!!el.closest('.overlay')}`}
function captureRotationScroll(){if(screenMode()!==rotationMode)return;document.querySelectorAll('[data-rotation-scroll],.dash-grid,.club-table-wrap,.live-commentary').forEach(el=>rotationScroll.set(rotationKey(el),el.scrollTop))}
function restoreRotationScroll(){document.querySelectorAll('[data-rotation-scroll],.dash-grid,.club-table-wrap,.live-commentary').forEach(el=>{const saved=rotationScroll.get(rotationKey(el));if(saved!==undefined)el.scrollTop=saved})}
document.addEventListener('scroll',event=>{if(screenMode()===rotationMode&&event.target.matches?.('[data-rotation-scroll],.dash-grid,.club-table-wrap,.live-commentary'))rotationScroll.set(rotationKey(event.target),event.target.scrollTop)},true);
window.addEventListener('resize',()=>requestAnimationFrame(()=>{const next=screenMode();if(next!==rotationMode){clearTouchDrag();rotationMode=next;restoreRotationScroll()}frameCareerScene();frameTitleScene();positionPlayerPanel()}));

function formationMarkings(){return `<svg class="formation-markings" viewBox="0 0 300 460" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 12H288V448H12ZM12 230H288M62 12V80H238V12M110 12V38H190V12M62 448V380H238V448M110 448V422H190V448"/><circle cx="150" cy="230" r="34"/><path d="M124 80a34 34 0 0 0 52 0M124 380a34 34 0 0 1 52 0M12 18a6 6 0 0 0 6-6M282 12a6 6 0 0 0 6 6M12 442a6 6 0 0 1 6 6M282 448a6 6 0 0 1 6-6"/></g><g fill="currentColor"><circle cx="150" cy="230" r="2"/><circle cx="150" cy="60" r="2"/><circle cx="150" cy="400" r="2"/></g></svg>`}
function lineupIssues(){
 const issues=[],positions=slotsFor(career.formation),ids=[...career.lineup,...career.bench].filter(Boolean);
 if(career.lineup.length!==11||career.lineup.some(id=>!id))issues.push('Fill all eleven starting places.');
 if(career.bench.length!==7)issues.push('Restore the seven bench places; places can be empty.');
 if(new Set(ids).size!==ids.length)issues.push('A player is selected in more than one place.');
 if(!career.lineup.some((id,i)=>positions[i]==='GK'&&player(id)?.primary==='GK'))issues.push('Select a goalkeeper in the goalkeeper position.');
 for(const id of [...new Set(ids)])if(!eligible(id))issues.push((player(id)?.name||'Selected player')+' — '+(cupTiedBadge(id)?'Cup-tied':clubAvailability(id))+'.');
 return issues;
}
function lineupReadiness(){const issues=lineupIssues();return issues.length?`<section class="lineup-blockers" role="status"><b>Before you can confirm</b><ul>${issues.map(x=>`<li>${html(x)}</li>`).join('')}</ul><button class="btn slim" data-action="auto-lineup">Auto pick available XI & bench</button></section>`:'';}
function tacticsSignature(){return JSON.stringify([career.formation,career.style,career.order]);}
function preparationSummary(){
 if(isStreamlined())return '';
 const reviewed=validLineup()&&career.ui.managerChecklist?.lineup?.checked,tactics=career.ui.tacticsReviewed===tacticsSignature();
 return `<section class="preparation-summary" aria-label="Match preparation"><span class="${validLineup()?'ready':'blocked'}">${validLineup()?'✓ XI available':'! XI needs changes'}</span><span>${reviewed?'✓ XI reviewed':'XI review available'}</span><button class="preparation-tactics" data-action="${match?'match-tactics':'route'}" data-section="squad" data-sub="tactics">${tactics?'✓ Tactics reviewed':'Tactics · optional review'} →</button></section>`;
}
function validLineup(){const ids=[...career.lineup,...career.bench].filter(Boolean);return career.lineup.length===11&&career.bench.length===7&&career.lineup.every(Boolean)&&new Set(ids).size===ids.length&&career.lineup.some((id,i)=>slotsFor(career.formation)[i]==='GK'&&player(id)?.primary==='GK')&&ids.every(id=>eligible(id))}
function settleOtherFixtures(forceCurrent=false,includeFormerClub=false){for(const r of career.schedule){if(r.date>career.date||r.date===career.date&&!forceCurrent&&!career.matchdaySeen?.includes(career.date))continue;for(const f of r.fixtures){if(f.homeGoals!==null||!includeFormerClub&&(f.home===career.clubId||f.away===career.clubId))continue;[f.homeGoals,f.awayGoals]=scoreBackgroundFixture(f);resolvePlayoff(career,f,quickScore);resolveCup(career,f,quickScore);resolveFA(career,f,quickScore);resolveCL(career,f,quickScore);resolveUC(career,f,quickScore);statsCompetition=f.competition;recordSimulatedTeam(f.home,f.homeGoals,f.awayGoals,fixtureSelections.get(f)?.home);recordSimulatedTeam(f.away,f.awayGoals,f.homeGoals,fixtureSelections.get(f)?.away);f.simulatedStats=true;statsCompetition=null;}}progressPlayoffs(career,source,clubName);progressCup(career,source,clubName);progressFA(career,source,clubName);progressCL(career,source,clubName);progressUC(career,source,clubName);}
function advance(){
 if(career.employment?.dismissal){render();return;}
 if(firstWeekEventPending()&&!match){render();return;}
 if(calendarBoardReview()&&!match){boardReviewOpen=calendarBoardReview().id;render();return;}
 if(mediaToStop()&&!match){boardReviewOpen=null;mediaOpen=mediaToStop().key;render();return;}

 drawFlowOpen=true;
 announceDraws(career);processMutedDraws();
 if(match){toast('Finish matchday first.');return}if(career.matchday){continueMatchday();return}if(pendingDraw(career)){if(career.ui.ownerWelcome?.open)career.ui.ownerWelcome.open=false;save();render();return}if(prepareMatchday(career)){save();render();return}
 settleOtherFixtures();const next=nextFixture();
 if(!next){const pending=!seasonReady(career)||career.clubLife?.bookings.some(b=>['accepted','completed'].includes(b.status)&&bookingWindow(b).end>career.date);if(!pending){toast('The season is complete. Start the next season from the Home hub.');return}career.date=addDays(career.date,1);advanceClubInvestments(career);career.time='09:00';for(const state of Object.values(career.players)){state.injuryDays=Math.max(0,(state.injuryDays||0)-1);if(!state.injuryDays)state.injuryType=null}advanceConstruction(career);advanceClubLife(career,source,{generate:false});announceDraws(career);processMutedDraws();prepareMatchday(career);settleOtherFixtures();if(new Date(career.date+'T12:00:00Z').getUTCDay()===1){const wages=weeklyWages(),income=commercialIncome(career,myClub()),costs=runningCosts(myClub(),career);career.balance+=income-wages-costs;career.news.push({date:career.date,kind:'running-costs',amount:costs,text:`Weekly club running costs: ${fmtMoney(costs)}.`});career.news.push({date:career.date,kind:'commercial',amount:income,text:`Weekly sponsorship and broadcasting income: ${fmtMoney(income)}.`});career.news.push({date:career.date,kind:'wages',amount:wages,balance:career.balance,text:`Weekly wages processed: ${fmtMoney(wages)}.`})}runManagerDay();save();render();return}
 if(!calendarBatch)playAdvance();
 if(career.date===next.date&&career.time==='09:00'){startScheduledMatch(next);return}
 dateFlashUntil=Date.now()+1400;career.date=addDays(career.date,1);advanceClubInvestments(career);career.time='09:00';tickerIndex=0;expireFriendlies(career);advanceConstruction(career);const trainingEffects=beginTrainingDay(career,source,nextFixture());
 for(const p of source.players.filter(p=>!playerState(p.id).retired)){
  const state=career.players[p.id];if(!state)continue;const recovery=owner(p.id)===career.clubId?(career.medical?.recovery||0):0;if(state.injuryDays>0){state.injuryDays=Math.max(0,state.injuryDays-1-(recovery&&new Date(career.date+'T12:00:00Z').getUTCDate()%(4-recovery)===0?1:0));if(!state.injuryDays){career.news.push({date:career.date,kind:'recovery',playerId:p.id,clubId:owner(p.id),text:`${p.name} has recovered from a ${(state.injuryType||'knock').toLowerCase()} and is available again.`});state.injuryType=null}}
  state.fitness=Math.min(100,state.fitness+(state.injuryDays?1:Math.max(1,Math.max(2,Math.round((100-state.fitness)*.18))+(owner(p.id)===career.clubId&&!state.unregistered?trainingEffects.recovery:0))));
 }
 if(Math.random()<.012*(1-.2*(career.medical?.prevention||0))&&squadPlayers(career.clubId).filter(p=>career.players[p.id].injuryDays>0).length<2){const fit=squadPlayers(career.clubId).filter(p=>!career.players[p.id].injuryDays);const p=rand(fit);if(p){applyInjury(p.id,'Training injury')}}
 if(new Date(career.date+'T12:00:00Z').getUTCDay()===1){const wages=weeklyWages();const commercial=commercialIncome(career,myClub()),costs=runningCosts(myClub(),career);career.balance+=commercial-wages-costs;career.news.push({date:career.date,kind:'running-costs',amount:costs,text:`Weekly club running costs: ${fmtMoney(costs)}.`});career.news.push({date:career.date,kind:'commercial',amount:commercial,text:`Weekly sponsorship and broadcasting income: ${fmtMoney(commercial)}.`});career.news.push({date:career.date,kind:'wages',amount:wages,balance:career.balance,text:`Weekly wages processed: ${fmtMoney(wages)}. Balance: ${fmtMoney(career.balance)}.`})}
 transferOfferDay(career,source);
 for(const c of source.clubs.filter(c=>c.id!==career.clubId)){const pool=squadPlayers(c.id);if(Math.random()<.012&&pool.filter(p=>playerState(p.id).injuryDays>0).length<2){const p=rand(pool.filter(p=>eligible(p.id)));if(p)applyInjury(p.id,'Training injury')}}
 settleFutureTransfers();loanEnquiries();recruitmentBulletin();announceDraws(career);processMutedDraws();prepareMatchday(career);settleOtherFixtures();processLoanReports();worldTransferDay(career,source);developmentDay(career,source,nextFixture());trainingDay(career,source,nextFixture());advanceClubLife(career,source,{automaticOnly:isStreamlined()});advanceClubInvestments(career);prepareScoutingReport();prepareManagementReminders();updateExpectations(career,ownLeague(),standings());runManagerDay();section='hub';save();render();
}
function resolveTransfer(id,newClub,fee,terms){
 if(terms&&!validTerms(terms)||!Number.isFinite(fee)||fee<0)return;
 if(newClub===career.clubId&&career.balance<fee){toast('Your club cannot afford that fee.');return;}

 const p=player(id),oldClub=owner(id);if(career.futureTransfers?.some(x=>x.id===id&&x.status==='agreed')){toast('This player has an agreed future move.');return;}if(p?.academy){toast('Permanently promote this youth player before a transfer.');return;}if(!p||!oldClub||oldClub===newClub||playerState(id).retired)return;
 if(career.loans[id]){toast('A season loan must finish before a permanent transfer.');return}if(newClub===career.clubId&&!canRegister(career,source,p)){toast('All active squad places are occupied.');return}
 if(newClub===career.clubId){const stance=sellingPosition(p);if(stance.blocked||fee<stance.askingPrice){toast(stance.blocked?stance.reason:'The club asking price has changed. Review the transfer again.');return;}}
 let buyerTerms=null;if(oldClub===career.clubId&&newClub!==career.clubId){const interest=buyerAssessment(career,source,p,newClub,fee);if(!interest.acceptable){const offer=career.offers.find(o=>o.id===id&&o.clubId===newClub&&!o.incoming&&['new','counter'].includes(o.status));if(offer){offer.status='rejected';offer.feedback=interest.reason;save();render();}toast(interest.reason);return;}buyerTerms={wage:interest.wage,years:3};}
 settleClubFee(career,source,oldClub,newClub,fee);
 if(p.freeAgent){p.freeAgent=false;career.playerChanges[id]={...(career.playerChanges[id]||{}),freeAgent:false};const generated=career.generatedPlayers.find(x=>x.id===id);if(generated)generated.freeAgent=false;career.contracts[id]={end:`${Number(career.date.slice(0,4))+2}-06-30`};}
 career.owners[id]=newClub;registerNumber(career,source,p,newClub);if(newClub===career.clubId){initialisePlayerProgress(career,source);trackPlayer(career,p,'joined');career.players[p.id].joinedHere=career.date;}if(terms&&newClub===career.clubId)commitTerms(career,p,terms);if(buyerTerms)commitTerms(career,p,buyerTerms);if(oldClub===career.clubId&&newClub!==career.clubId)delete career.squadRoles?.[id];career.transferList=career.transferList.filter(x=>x!==id);
 career.offers=career.offers.filter(o=>o.id!==id);
 if(career.marketLead?.id===id)delete career.marketLead;
 if(career.players[id]){delete career.players[id].lastBlockedBid;career.players[id].request=null;}
 career.balance+=newClub===career.clubId?-fee:fee;
 recordTransfer(career,id,oldClub,newClub,fee);
 if(oldClub===career.clubId||newClub===career.clubId){const picks=bestLineup(career.clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench}
 career.news.push({date:career.date,kind:'transfer',playerId:p.id,clubId:career.clubId,text:`Transfer: ${p.name} moves from ${clubName(oldClub)} to ${clubName(newClub)} for ${fmtMoney(fee)}.`});if(oldClub===career.clubId||newClub===career.clubId)outcomeCard={title:newClub===career.clubId?'Player signed':'Player sold',rows:[['Player',p.name],['Transfer fee',fmtMoney(fee)],['Weekly wage',fmtMoney(p.wage)],['Remaining balance',fmtMoney(career.balance)]],note:newClub===career.clubId?'Review your XI and bench to include your new signing.':'Your XI and bench have been updated. Review them before the next match.'};save();render();
}
function startScheduledMatch(next){if(isStreamlined()&&career.delegation?.lineup){const picks=bestLineup(career.clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench;}const stage=next.competition===CL_ID?career.championsLeague?.stages[next.clStage]:null,clTableBefore=stage?.type==='groups'?Object.fromEntries(stage.groups.flatMap(g=>clGroupTable(career,g,stage.index).map((t,i)=>[t.id,i+1]))):null;assignVenue(next);next.venue=fixtureVenue(next,source,career,usableCapacity(career,myClub())).name;dateFlashUntil=Date.now()+1400;preMatchBriefOpen=false;career.time=next.kickoff?`${String(Math.floor((Number(next.kickoff.slice(0,2))*60+Number(next.kickoff.slice(3))-15)/60)).padStart(2,'0')}:${String((Number(next.kickoff.slice(0,2))*60+Number(next.kickoff.slice(3))-15)%60).padStart(2,'0')}`:'14:45';match={leagueContextBefore:next.kind==='league'?leagueSnapshot(leagueSituation(career,source)):null,clTableBefore,phase:'choice',friendly:!!next.friendly,neutral:!!next.neutral,kind:next.kind,competition:next.competition,clStage:next.clStage,ucRound:next.ucRound,group:next.group,cupRound:next.cupRound,replay:!!next.replay,venue:next.venue,venueId:inferredVenueId(next),fixtureDate:next.date,kickoff:next.kickoff||'15:00',home:next.home,away:next.away,homeGoals:0,awayGoals:0,minute:0,added:2,events:[],assistant:isStreamlined()&&career.delegation?.matchday!==false,paused:false,speed:4,subCount:0,ratings:{},goalCounts:{},assistCounts:{},cardCounts:{},injured:[],participants:{},lineup:[...career.lineup],bench:[...career.bench]};save();render();return}
function beginMatch(mode,{defer=false,opponentLineup=null}={}){
 if(mode==='simulate'&&!validLineup()){toast('The saved lineup needs changes. Use Auto pick or confirm a watched lineup.');return}
 scoutedPlayer=null;opponentScoutExpanded=false;preMatchBriefOpen=false;ensureAttendance();match.assistant=mode==='simulate'?true:!!match.assistant;match.speed=4;match.stadiumView=true;match.phase=mode==='watch'?'confirm':'live';match.lineup=[...career.lineup];match.bench=[...career.bench];
 match.roleUnavailable=[...new Set([...Object.keys(career.squadRoles||{}),...squadPlayers(career.clubId).map(p=>p.id)])].filter(id=>owner(id)!==career.clubId||!eligible(id));match.oppLineup=opponentLineup??bestLineup(opposition(match,career.clubId),club(opposition(match,career.clubId)).formation).lineup;match.oppStarters=[...match.oppLineup];match.startConditions=Object.fromEntries([...match.lineup,...match.oppLineup].filter(Boolean).map(id=>[id,playerFitness(id)]));ensureMatchStats(match);
 match.events.push({minute:0,type:'info',text:`${match.friendly?'Pre-season friendly. ':''}Kick-off approaches: ${clubName(match.home)} v ${clubName(match.away)}.`});
 if(mode==='simulate'){match.participants=Object.fromEntries(match.lineup.map(id=>[id,{start:0,end:null}]));captureMatchTactics();while(match&&match.phase==='live'&&match.minute<96)simulateMinute();if(match?.phase!=='report')finishMatch();}
 if(!defer){save();render();}
}
function startClock(){clearInterval(timer);timer=null;if(match?.pitch)return;if(!match||match.phase!=='live'||match.paused||match.drawerOpen)return;const duration=(MATCH_PACES.includes(match.speed)?match.speed:4)*60*1000/45;timer=setInterval(()=>tickMatch(false),duration)}
function clockLabel(n){return n>90?`90+${n-90}′`:`${n}′`}
function teamIds(id){return id===career.clubId?match.lineup:match.oppLineup}
function onPitch(id,roles){const all=teamIds(id).map(x=>player(x)).filter(Boolean),narrow=all.filter(p=>roles.includes(p.primary));return rand(narrow.length?narrow:all)}
function teamPower(id,phase){
 const c=club(id),base=phase==='attack'?c.attack:c.defence;
 if(id!==career.clubId){const ids=match?.oppLineup||bestLineup(id,clubShape(id)).lineup;return base+ids.filter(Boolean).reduce((n,pid)=>n+attributeImpact(player(pid),phase),0)/11;}
 const positions=slotsFor(career.formation),active=match?.phase==='live'?match.lineup:career.lineup;
 const chosen=active.map((pid,i)=>pid?effectivePosition(player(pid),match?.slotOverrides?.[i]||positions[i]):0);
 const fitness=active.reduce((n,pid)=>n+(pid?playerFitness(pid):40),0)/11;
 let modifier=Math.max(-2,Math.min(2,((career.clubLife?.morale??50)-50)*.04))+(chosen.reduce((n,x)=>n+x,0)/11-(Number(c.id.slice(1))<=20?77:originalLeague.players.filter(p=>p.clubId===id).sort((a,b)=>b.overall-a.overall).slice(0,11).reduce((n,p)=>n+p.overall,0)/11))*.48+(fitness-85)*.08;
 for(const pid of active){const instruction=career.players[pid]?.instruction;
  if(instruction==='Get forward')modifier+=phase==='attack'?.55:-.18;
  if(instruction==='Hold position')modifier+=phase==='defence'?.55:-.16;
  if(instruction==='Press more')modifier+=phase==='attack'?.25:-.12;
  if(instruction==='Stay wide')modifier+=phase==='attack'?.28:0;
  if(instruction==='Cut inside')modifier+=phase==='attack'?.33:-.12;
 }
 if(phase==='attack'&&career.order==='Attack')modifier+=5;
 if(phase==='defence'&&(match?.phase==='live'&&match.orderOverride||career.order)==='Protect lead')modifier+=5;
 if(career.style==='High press')modifier+=phase==='attack'?3:-2;
 if(career.style==='Counter')modifier+=phase==='defence'?2:-1;
 if(career.style==='Possession')modifier+=phase==='attack'?1:1;
 return base+modifier+active.filter(Boolean).reduce((n,pid)=>n+attributeImpact(player(pid),phase),0)/11;
}
function addMoment(moment,important=false){match.events.push(moment);if(important){match.paused=true;match.pauseReason=moment.type;match.flash=moment;if(moment.team===career.clubId&&['red','injury'].includes(moment.type)){match.drawerOpen=true;clearTimeout(autoResumeTimer);}}}
function chanceEvent(attackerId,shotFrequencyMultiplier){
 const defenderId=attackerId===match.home?match.away:match.home;
 const attacker=onPitch(attackerId,['ST','LW','RW','AM','CM']);const creator=onPitch(attackerId,['CM','AM','LW','RW']);const keeper=onPitch(defenderId,['GK']);
 const atk=teamPower(attackerId,'attack'),def=teamPower(defenderId,'defence');
 const conversion=Math.max(.12,Math.min(.37,.22+(atk-def)*.008+((attributes(attacker).Finishing??attacker.overall)-(attributes(keeper).Reflexes??keeper.overall))*.0015));
 const time=clockLabel(match.minute);
 const goal=Math.random()<conversion/shotFrequencyMultiplier,onTarget=goal||Math.random()<.35;recordShot(ensureMatchStats(match),attackerId===match.home,onTarget);
 if(goal){
  if(attackerId===match.home)match.homeGoals++;else match.awayGoals++;
  match.goalCounts[attacker.id]=(match.goalCounts[attacker.id]||0)+1;
  const assistId=creator.id!==attacker.id&&Math.random()<.83?creator.id:null;
  if(assistId){match.assistCounts??={};match.assistCounts[assistId]=(match.assistCounts[assistId]||0)+1}
  const descriptions=assistId
   ? [`${creator.name} slips a pass into the area and ${attacker.name} finishes beyond ${keeper.name}.`,
      `${attacker.name} meets ${creator.name}'s cross at the far post and beats ${keeper.name}.`]
   : [`${attacker.name} drives forward and finds the corner despite ${keeper.name}'s dive.`,
      `${attacker.name} picks up a loose ball and makes the chance count.`];
  addMoment({minute:match.minute,type:'goal',team:attackerId,playerId:attacker.id,assistId,onTarget,keeperId:keeper.id,text:`GOAL! ${attacker.name} ${time}. ${rand(descriptions)}`},true);
 }else{
  const descriptions=[`${attacker.name} goes close with a looping header. Saved by ${keeper.name}.`,`${creator.name} finds ${attacker.name} in space, but the shot skims wide.`,`${attacker.name} strikes from the edge of the box. ${keeper.name} gets down to save.`,`${attacker.name} reaches a deep cross and sends the effort over the bar.`];
  addMoment({minute:match.minute,type:'chance',team:attackerId,playerId:attacker.id,onTarget,keeperId:keeper.id,text:`Chance for ${clubName(attackerId)}: ${onTarget?rand([descriptions[0],descriptions[2]]):rand([descriptions[1],descriptions[3]])}`});
 }
}
function assistantSubstitute(index,reason){
 if(match.subCount>=SUBSTITUTION_LIMIT||index<0||index>=11||!canFillMatchSlot(index))return false;
 const role=match.slotOverrides?.[index]||slotsFor(career.formation)[index],availableBench=match.bench.filter(id=>id&&eligible(id));
 if(!availableBench.length)return false;
 availableBench.sort((a,b)=>effectivePosition(player(b),role)-effectivePosition(player(a),role));
 const id=availableBench[0],out=match.lineup[index];match.bench.splice(match.bench.indexOf(id),1);
 if(out&&match.participants[out])match.participants[out].end=match.minute;
 match.lineup[index]=id;match.participants[id]={start:match.minute,end:null};match.subCount++;
 match.events.push({minute:match.minute,type:'info',text:`Assistant: ${player(id).name} ${out?'replaces '+player(out).name:'fills the vacant '+role+' slot'} — ${reason}.`});return true
}
function assistantDecision(type,at){
 if(!match.assistant||simulationBatch)return;
 if(type==='injury'){
  if(!assistantSubstitute(at,'injury replacement'))match.events.push({minute:match.minute,type:'info',text:'Assistant: no eligible substitute remains. The team continues a player short.'});
 }else if(type==='red'){
  const role=slotsFor(career.formation)[at];match.orderOverride='Protect lead';
  if(['GK','CB','LB','RB','DM'].includes(role)){
   const i=match.lineup.findIndex((id,index)=>id&&index!==at&&slotsFor(career.formation)[index]!=='GK'&&positionRatio(player(id),role)>=.75);
   if(i>=0){match.lineup[at]=match.lineup[i];match.lineup[i]=null;match.events.push({minute:match.minute,type:'info',text:`Assistant: ${player(match.lineup[at]).name} drops into ${role}. The side regroups with ten players.`})}
   else match.events.push({minute:match.minute,type:'info',text:'Assistant: the side drops into a compact shape with ten players.'});
  }else match.events.push({minute:match.minute,type:'info',text:'Assistant: the side drops into a compact shape with ten players.'});
 }
 if(match.phase==='live')match.paused=true;
}
function cardEvent(teamId){const offender=onPitch(teamId,['CB','DM','CM','LB','RB']);const time=clockLabel(match.minute),previous=match.cardCounts[offender.id]||0;match.cardCounts[offender.id]=previous+1;const red=previous>0||Math.random()<.07;
 ensureMatchStats(match)[teamId===match.home?'home':'away'][red?'red':'yellow']++;if(red&&previous>0)ensureMatchStats(match)[teamId===match.home?'home':'away'].yellow++;
 addMoment({minute:match.minute,type:red?'red':'yellow',secondYellow:red&&previous>0,team:teamId,playerId:offender.id,text:`${red?(previous>0?'SECOND YELLOW — RED':'RED'):'YELLOW'} CARD! ${offender.name} ${time}. ${rand(['Late challenge near the touchline.','The referee punishes a mistimed tackle.','A foul stops a promising move.'])}`},true);
 if(red&&teamId===career.clubId){const vacantAt=match.lineup.indexOf(offender.id);match.lineup=match.lineup.map(id=>id===offender.id?null:id);if(match.participants[offender.id])match.participants[offender.id].end=match.minute;career.news.push({date:career.date,kind:'suspension',playerId:offender.id,clubId:career.clubId,text:`${offender.name} was sent off against ${clubName(opposition(match,career.clubId))}.`});assistantDecision('red',vacantAt)}
 if(red&&teamId!==career.clubId)match.oppLineup=match.oppLineup.map(id=>id===offender.id?null:id);
}
function injuryEvent(teamId){if(teamId===career.clubId&&(squadPlayers(career.clubId).filter(p=>career.players[p.id].injuryDays>0).length>=2||Math.random()<.2*(career.medical?.prevention||0)))return;const injured=onPitch(teamId,['ST','LW','RW','CM','CB','LB','RB']);const time=clockLabel(match.minute);match.injured.push(injured.id);
 addMoment({minute:match.minute,type:'injury',team:teamId,playerId:injured.id,text:`INJURY! ${injured.name} ${time}. Play stops while ${injured.name} receives treatment.`},true);
 applyInjury(injured.id,'Match injury');if(teamId!==career.clubId)match.oppLineup=match.oppLineup.map(id=>id===injured.id?null:id);
 if(teamId===career.clubId){const vacantAt=match.lineup.indexOf(injured.id);match.lineup=match.lineup.map(id=>id===injured.id?null:id);if(match.participants[injured.id])match.participants[injured.id].end=match.minute;assistantDecision('injury',vacantAt)}
}
function tickMatch(quick){
 if(!match||match.phase!=='live'||(match.paused&&!quick))return;
 ensureMatchStats(match);captureMatchTactics();
 match.paused=false;match.flash=null;
 if(match.minute===45&&!quick&&!match.halfTimeTaken){match.halfTimeTaken=true;match.paused=true;match.pauseReason='half';match.drawerOpen=true;match.events.push({minute:45,type:'info',text:`Half-time. ${clubName(match.home)} ${match.homeGoals}–${match.awayGoals} ${clubName(match.away)}.`});save();render();return}
 match.minute++;
 const m=match.minute;if(m===46)match.halfTimeTaken=true;
 if(m>90+match.added){finishMatch();save();render();return}
 recordPossession(ensureMatchStats(match),m,teamPower(match.home,'attack')-teamPower(match.away,'attack'),career.style,match.home===career.clubId);
 if(m===90)match.events.push({minute:m,type:'info',text:`${match.added} minutes of added time.`});
 {
  const chosen=Math.random()<.5?match.home:match.away;
  const pressure=(teamPower(chosen,'attack')-teamPower(opposition(match,chosen),'defence'))*.003;
  // Keep disciplinary and injury opportunities at their existing rates
  // while sampling more lower-quality attempts per minute.
  const shotFrequencyMultiplier=2.35;
  const previousShotRate=Math.max(.035,.085+pressure);
  const roll=Math.random();
  const cardRate=(1-previousShotRate)*.021;
  const injuryRate=(1-previousShotRate)*(1-.021)*.0025;
  if(roll<cardRate)cardEvent(chosen);
  else if(roll<cardRate+injuryRate)injuryEvent(chosen);
  else if(roll<cardRate+injuryRate+previousShotRate*shotFrequencyMultiplier)chanceEvent(chosen,shotFrequencyMultiplier);
  else if(m%2===0){const other=opposition(match,chosen),event=passageOfPlay({minute:m,team:chosen,opponent:other,players:teamIds(chosen).map(player).filter(Boolean),defenders:teamIds(other).map(player).filter(Boolean),name:clubName});if(event)match.events.push(event);}
  if(match.assistant&&m>=64&&m<90&&m%13===0&&match.subCount<SUBSTITUTION_LIMIT){const options=match.lineup.map((id,i)=>({id,i,score:id?playerFitness(id)+effectivePosition(player(id),slotsFor(career.formation)[i])*.12:999})).filter(x=>x.id&&slotsFor(career.formation)[x.i]!=='GK').sort((a,b)=>a.score-b.score);const target=options.find(x=>match.bench.some(pid=>pid&&positionRatio(player(pid),slotsFor(career.formation)[x.i])>=.75));if(target)assistantSubstitute(target.i,'fresh legs')};
 }
 recordTacticalMinute(match);
 if(!quick){
  save();if(match?.paused){if(['red','injury'].includes(match.pauseReason)&&match.events.findLast(e=>e.type===match.pauseReason)?.team===career.clubId)match.drawerOpen=true;render()}else updateLiveMatch();
  if(match?.paused&&(['goal','yellow'].includes(match.pauseReason)||match.assistant&&['red','injury'].includes(match.pauseReason))){
   const pausedAt=match.minute,reason=match.pauseReason;
   clearTimeout(autoResumeTimer);
   autoResumeTimer=setTimeout(()=>{if(match?.phase==='live'&&!match.drawerOpen&&match.paused&&match.minute===pausedAt&&match.pauseReason===reason){match.paused=false;match.flash=null;save();render()}},reason==='goal'?3500:1800);
  }
 }
}

const leagueScoreBalance={
 premier:{home:-.09,away:-.14,lowScoreDraws:.19,strengthEdge:.01},
 'scot-premier':{home:-.11,away:.06,lowScoreDraws:.17,strengthEdge:.013}
};
function quickScore(home,away,competition,homeClub=club(home),awayClub=club(away)){
 const balance=Object.hasOwn(leagueScoreBalance,competition)?leagueScoreBalance[competition]:null;
 const strengthGap=homeClub.attack+homeClub.defence-awayClub.attack-awayClub.defence;
 const strengthEdge=balance?strengthGap*balance.strengthEdge:0;
 const homeMean=Math.max(.2,1.25+(homeClub.attack-awayClub.defence)*.024+.2+(balance?.home??0)+strengthEdge);
 const awayMean=Math.max(.2,1.12+(awayClub.attack-homeClub.defence)*.024+(balance?.away??0)-strengthEdge);
 const poisson=mean=>{
  let n=0,p=1;
  const threshold=Math.exp(-mean);
  do{n++;p*=Math.random()}while(p>threshold);
  return n-1;
 };
 const h=poisson(homeMean),a=poisson(awayMean);
 // Move equal probability from 1–0 and 0–1 to 0–0 and 1–1.
 // This increases draws without changing either team's goal distribution.
 if(balance&&h+a===1){
  const adjustment=Math.min(balance.lowScoreDraws,1/homeMean,1/awayMean);
  if(Math.random()<adjustment*(h===1?awayMean:homeMean)){
   const goals=Math.random()<.5?0:1;
   return [goals,goals];
  }
 }
 return [h,a];
}
// Anchor each club to its opening XI. Only changes in personnel and ability
// move the calibrated ratings. Keep temporary selections out of saved fixtures.
const openingStrengths=new Map(),fixtureSelections=new WeakMap();
function unitRatings(slots,players){
 let front=0,back=0,fw=0,bw=0;
 slots.forEach((pos,i)=>{
  const p=players[i],value=p?effectivePosition(p,pos):35;
  const weight=({GK:0,LB:.25,RB:.25,CB:.05,DM:.35,CM:.5,AM:.8,LW:.85,RW:.85,ST:1})[pos]??.5;
  front+=weight*value;back+=(1-weight)*value;fw+=weight;bw+=1-weight;
 });
 return {attack:front/fw,defence:back/bw};
}
function currentStrength(id,picks){
 const team=club(id),slots=slotsFor(team.formation),key=id+'|'+team.formation;
 if(!openingStrengths.has(key)){
  const pool=originalLeague.players.filter(p=>p.clubId===id&&!p.freeAgent&&!p.academy);
  const xi=assignSquad(pool,slots,(p,pos)=>effectivePosition(p,pos)+(p.primary===pos?5:0)-(positionRatio(p,pos)<.75?80:0));
  openingStrengths.set(key,unitRatings(slots,xi.map(pid=>pool.find(p=>p.id===pid))));
 }
 const base=openingStrengths.get(key),now=unitRatings(slots,picks.lineup.map(pid=>pid?player(pid):null));
 const shift=k=>Math.max(-12,Math.min(12,(now[k]-base[k])*.8));
 return {attack:team.attack+shift('attack'),defence:team.defence+shift('defence')};
}
function scoreBackgroundFixture(f){
 const home=bestLineup(f.home,club(f.home).formation),away=bestLineup(f.away,club(f.away).formation);
 fixtureSelections.set(f,{home,away});
 return quickScore(f.home,f.away,f.kind==='league'?f.competition:undefined,currentStrength(f.home,home),currentStrength(f.away,away));
}
function finishMatch(){
 if(!match||match.phase==='report')return;
 sealTacticalRecord(match);
 const tableBefore=Object.fromEntries(standings().map((t,i)=>[t.id,i+1]));
 const round=career.schedule.find(r=>r.date===match.fixtureDate&&r.fixtures.some(f=>f.home===match.home&&f.away===match.away&&f.competition===match.competition));
 const fixture=round.fixtures.find(f=>f.home===match.home&&f.away===match.away&&f.competition===match.competition);
 fixture.homeGoals=match.homeGoals;fixture.awayGoals=match.awayGoals;resolvePlayoff(career,fixture,quickScore);resolveCup(career,fixture,quickScore);resolveFA(career,fixture,quickScore);resolveCL(career,fixture,quickScore);resolveUC(career,fixture,quickScore);match.homeGoals=fixture.homeGoals;match.awayGoals=fixture.awayGoals;match.decision=fixture.decision;match.penalties=fixture.penalties;match.replayRequired=fixture.replayRequired;match.replayDate=fixture.replayDate;if(fixture.decision&&fixture.decision!=='full time')match.events.push({type:'info',minute:fixture.extraTime?120:90,text:fixture.replayRequired?`${cupName(fixture.competition)} replay arranged for ${fmtDate(fixture.replayDate)}.`:`${fixture.kind==='cup'?cupName(fixture.competition)+' tie':'Playoff'} decided by ${fixture.decision}: ${clubName(fixture.winner)} advance.`});
 for(const f of round.fixtures)if(f.homeGoals===null){[f.homeGoals,f.awayGoals]=scoreBackgroundFixture(f);resolvePlayoff(career,f,quickScore);resolveCup(career,f,quickScore);resolveFA(career,f,quickScore);resolveCL(career,f,quickScore);resolveUC(career,f,quickScore);}
 for(const f of round.fixtures){if(f.simulatedStats)continue;statsCompetition=f.competition;if(f.home!==career.clubId&&f.home!==opposition(match,career.clubId))recordSimulatedTeam(f.home,f.homeGoals,f.awayGoals,fixtureSelections.get(f)?.home);if(f.away!==career.clubId&&f.away!==opposition(match,career.clubId))recordSimulatedTeam(f.away,f.awayGoals,f.homeGoals,fixtureSelections.get(f)?.away);f.simulatedStats=true;statsCompetition=null;}
 statsCompetition=fixture.competition;
 const home=match.home===career.clubId&&!match.neutral,us=match.home===career.clubId?match.homeGoals:match.awayGoals,them=match.home===career.clubId?match.awayGoals:match.homeGoals;
 const venue=matchVenue(),venueCapacity=venue.capacity;
 ensureAttendance(venue);const attendance=match.attendance;
 const tickets=home?Math.round(attendance*(myClub().ticketPrice||18)*(match.friendly?.55:1)):0,concessions=home?Math.round(attendance*2.8):0,shop=home?Math.round(attendance*.9):0;
 const operating=home?Math.round((tickets+concessions+shop)*.46):match.friendly?3500:2000;
 const income=tickets+concessions+shop-operating;
 career.balance+=income;
 const performances=[];
 for(const [id,participation] of Object.entries(match.participants)){
  const p=player(id),minutes=Math.max(1,(participation.end??90)-participation.start),goals=match.goalCounts[id]||0,assists=match.assistCounts?.[id]||0,cards=match.cardCounts[id]||0;
  let rating=playerMatchInsight(match,id,career.clubId,p.primary,playerFitness(id)).rating??6.5;
  rating=Math.round(rating*10)/10;career.players[id].form=[...career.players[id].form.slice(-4),rating];
  career.players[id].fitness=match.pitchFitness?.[id]??Math.max(34,career.players[id].fitness-Math.max(3,Math.round((12+Math.floor(Math.random()*9))*minutes/90)));
  if(!match.friendly)recordStats(id,{start:participation.start===0,minutes,goals,assists,conceded:Math.round(them*minutes/90),cleanSheet:them===0,rating});
  if(career.players[id].positionTrial&&slotsFor(career.formation)[match.lineup.indexOf(id)]===career.players[id].positionTrial)career.players[id].trialMinutes=(career.players[id].trialMinutes||0)+minutes;
  performances.push({id,rating,minutes,goals,assists,cards,fitness:career.players[id].fitness,injuryDays:career.players[id].injuryDays||0});
 }
 const opponentId=opposition(match,career.clubId),opponentPerformances=[];
 const opponentPlayers=match.pitchOpposition?Object.keys(match.pitchOpposition):[...new Set([...(match.oppStarters||match.oppLineup||[]),...match.events.filter(e=>e.playerId&&owner(e.playerId)===opponentId).map(e=>e.playerId)])].filter(Boolean);
 for(const id of opponentPlayers){const off=match.events.find(e=>e.playerId===id&&['red','injury'].includes(e.type)),entry=match.pitchOpposition?.[id],minutes=entry?(entry.end??90)-entry.start:off?off.minute:90,goals=match.goalCounts[id]||0,assists=match.assistCounts?.[id]||0,cards=match.cardCounts[id]||0;
  const rating=playerMatchInsight(match,id,opponentId,player(id).primary,playerFitness(id)).rating??6.5;
  if(entry&&match.pitchFitness[id]!==undefined)career.players[id].fitness=match.pitchFitness[id];
  if(!match.friendly)recordStats(id,{start:!entry||entry.start===0,minutes,goals,assists,conceded:Math.round(us*minutes/90),cleanSheet:us===0,rating});opponentPerformances.push({id,rating,minutes,goals,assists,cards});
 }
 const playerOfMatch=[...performances,...opponentPerformances].sort((a,b)=>b.rating-a.rating)[0];
 updateHappiness();
 statsCompetition=null;progressPlayoffs(career,source,clubName);progressCup(career,source,clubName);progressFA(career,source,clubName);progressCL(career,source,clubName);progressUC(career,source,clubName);
 const report={...(match.tacticalRecord?{tacticalRecord:structuredClone(match.tacticalRecord)}:{}),leagueContextBefore:match.kind==='league'?(career.matchday?.leagueContextBefore||match.leagueContextBefore):null,leagueContextAfter:match.kind==='league'?leagueSnapshot(leagueSituation(career,source)):null,cupContextAfter:isCup(match.competition)?competitionProgress(career,match.competition):null,clStage:match.clStage,group:match.group,clTableBefore:match.clTableBefore||null,roleStarts:Object.entries(match.participants).filter(([,x])=>x.start===0).map(([id])=>id),roleUnavailable:[...new Set([...(match.roleUnavailable||[]),...match.injured.filter(id=>owner(id)===career.clubId)])],venueId:venue.id,venueName:venue.name,replayRequired:fixture.replayRequired,replayDate:fixture.replayDate,winner:fixture.winner,competition:match.competition,cupRound:match.cupRound,kind:match.kind,neutral:match.neutral,decision:match.decision,penalties:match.penalties,friendly:!!match.friendly,playerOfMatch:playerOfMatch?{id:playerOfMatch.id,rating:playerOfMatch.rating,clubId:owner(playerOfMatch.id)}:null,opponentPerformances,stats:structuredClone(ensureMatchStats(match)),homeId:match.home,awayId:match.away,usableCapacity:venueCapacity,date:career.date,opponent:opposition(match,career.clubId),home,us,them,attendance,tickets,concessions,shop,operating,income,tableBefore:career.matchday?.tableBefore||tableBefore,performances,events:[...match.events]};
 career.reports.push(report);
 recordLocalReaction(career,report,source);
 if(isCup(match.competition)&&!match.friendly&&(fixture.winner===career.clubId||(!fixture.winner&&us>them))){
  const rival=club(opposition(match,career.clubId)),ours=myClub();
  const upset=rival&&rival.attack+rival.defence>=ours.attack+ours.defence+16;
  const trophy=[career.leagueCup,career.faCup,career.championsLeague,career.uefaCup].some(cup=>cup?.winner===career.clubId&&cup.rounds?.at(-1)?.ties?.some(t=>t.id===fixture.tie&&fixture.tie));
  const track=career.managerTrack??={};
  track.cupCredit=Math.min(10,(track.cupCredit||0)+(upset?2:0)+(trophy?4:0));
 }
 settleMediaResults(career);const postPress=postMatchMedia(career,source,report);if(postPress)mediaOpen=postPress.key;recordPlayerProgress(career,source,report);career.news.push({date:career.date,kind:'result',reportDate:report.date,text:`${match.kind==='cup'?cupName(match.competition)+': ':match.neutral?'Playoff final: ':match.friendly?'Friendly: ':''}${clubName(match.home)} ${match.homeGoals}–${match.awayGoals} ${clubName(match.away)}.`});
 if(!match.friendly)for(const teamId of [match.home,match.away]){const bans=completeDisciplineFixture(career,squadPlayers(teamId).map(p=>p.id),match.events,`${match.fixtureDate}:${teamId}`);for(const ban of bans)career.news.push({date:career.date,kind:'suspension',playerId:ban.id,clubId:teamId,text:`${player(ban.id).name}: ${ban.reason}. Suspended for the next competitive fixture.`});}
 career.lineup=career.lineup.map(id=>id&&(playerState(id).injuryDays||(!nextFixture()?.friendly&&playerState(id).suspensionMatches))?null:id);career.bench=career.bench.map(id=>id&&(playerState(id).injuryDays||(!nextFixture()?.friendly&&playerState(id).suspensionMatches))?null:id);


 prepareManagementReminders();updateExpectations(career,ownLeague(),standings());delete match.pitch;delete match.pitchOpposition;delete match.pitchFitness;match.phase='report';match.paused=true;const finishMinutes=Number(match.kickoff.slice(0,2))*60+Number(match.kickoff.slice(3))+110;career.time=String(Math.floor(finishMinutes/60)%24).padStart(2,'0')+':'+String(finishMinutes%60).padStart(2,'0');save();
}

function matchVenue(f=match){
 const venue=fixtureVenue(f,source,career,usableCapacity(career,myClub()));
 if(f.phase!=='report')return venue;
 const report=career.reports.at(-1);
 const sameFixture=report&&report.date===f.fixtureDate&&report.homeId===f.home&&report.awayId===f.away&&
  report.competition===f.competition&&report.venueId===venue.id;
 return sameFixture&&Number.isFinite(report.usableCapacity)?{...venue,capacity:report.usableCapacity}:venue;
}
function matchCapacityLabel(venue){
 const limited=venue.host?.europeanMatchCapacity===venue.capacity;
 const capacity=venue.capacity.toLocaleString('en-GB');
 return limited?'European capacity '+capacity:capacity+' seats';
}
function venueSceneSvg(close='match',phase='live',fixture=match){
 const v=matchVenue(fixture),host=v.national?(v.host||WEMBLEY_CLUB):v.host,ownHost=v.id===career.clubId;
 const colour=v.national?host.colour:fixedSurroundings(host.id)?.seatColour||host.colour;
 const current={...host,colour},site=v.national?(v.host?fixedSurroundings(host.id).id:WEMBLEY_SITE.id):ownHost?career.site:fixedSurroundings(host.id)?.id||'aberdeen';
 const homeManaged=fixture.home===career.clubId;
 const capacityShare=host.europeanMatchCapacity?Math.min(1,v.capacity/host.capacity):1;
 const occupancy=Number.isFinite(fixture.attendance)?Math.min(1,fixture.attendance/v.capacity):fixture.occupancy??.7;
 const motion={ambient:true,occupancy:occupancy*capacityShare,phase,paused:fixture.paused,neutral:!!fixture.neutral,
  homeColour:homeManaged?myColour():club(fixture.home).colour,awayColour:homeManaged?club(fixture.away).colour:myColour(),
  homeCount:homeManaged?fixture.lineup?.filter(Boolean).length??11:fixture.oppLineup?.filter(Boolean).length??11,
  awayCount:homeManaged?fixture.oppLineup?.filter(Boolean).length??11:fixture.lineup?.filter(Boolean).length??11,
  scoringTeam:fixture.flash?.type==='goal'?(fixture.flash.team===fixture.home?0:1):null};
 return sceneSvg(current,site,true,fixture.kickoff>='17:30',close,ownHost?career.stadium:v.national?host.stadium:null,null,motion,ownHost?career.construction||[]:[]);
}
function matchdayScene(fixture=match){return `<div class="scene">${venueSceneSvg('career',{report:'postmatch',live:'live'}[fixture.phase]||'prematch',fixture)}</div>`;}



function matchInsight(id,team,pos){return playerMatchInsight(match,id,team,pos,match.startConditions?.[id]??playerFitness(id))}
function livePaceControls(){const level=paceLevel(match.speed);return `<div class="match-toolbar live-toolbar"><div class="playback-row"><button class="btn slim" data-action="pace-down" ${level===0?'disabled':''} aria-label="Slower">‹ Slower</button><button class="btn slim primary" data-action="${match.paused?'resume-match':'pause-match'}">${halfTimeReady()?'▶ Start second half':match.paused?'▶ Play':'Ⅱ Pause'}</button><button class="btn slim" data-action="pace-up" ${level===3?'disabled':''} aria-label="Faster">Faster ›</button></div><small class="pace-label">${level===0?'Normal speed':2**level+'× speed'} · ${match.lineup.filter(Boolean).length} on pitch</small><div class="match-view-row"><button class="btn slim" data-action="match-drawer" aria-expanded="${!!match.drawerOpen}">Substitutes · ${Math.max(0,SUBSTITUTION_LIMIT-match.subCount)} left ↑</button><button class="btn slim ${!match.stadiumView?'selected':''}" data-action="show-lineups" aria-pressed="${!match.stadiumView}">Line-ups</button><button class="btn slim ${match.stadiumView?'selected':''}" data-action="show-stadium" aria-pressed="${!!match.stadiumView}">Stadium</button></div><div class="live-skip-controls"><button class="btn slim" data-action="sim-next">Next event</button><button class="btn slim" data-action="sim-half" ${match.minute>=45?'hidden':''}>Half-time</button><button class="btn slim" data-action="sim-full">Full-time</button></div></div>`;}
function liveOverview(){const team=(id,away)=>{const own=id===career.clubId,formation=own?career.formation:clubShape(id),ids=own?match.lineup:match.oppLineup,rows=FORMATIONS[formation],positions=slotsFor(formation);let at=0;const mapped=rows.map(row=>row.map(pos=>({pos,id:ids[at++]})));if(!away)mapped.reverse();return `<section class="overview-team ${away?'overview-away':'overview-home'}"><h3>${html(clubName(id))} <small>${formation} · ${ids.filter(Boolean).length} players${ensureMatchStats(match)[id===match.home?'home':'away'].red?' · 🟥 '+ensureMatchStats(match)[id===match.home?'home':'away'].red:''}</small></h3><div class="overview-half">${mapped.map(row=>`<div class="overview-row">${row.map(({pos,id:pid})=>{if(!pid)return '<span class="overview-vacant">—</span>';const p=player(pid),info=matchInsight(pid,id,pos);return `<button class="overview-player ${info.status}" data-action="match-inspect" data-player="${pid}" data-live-player="${pid}" data-team="${id}" data-role="${pos}" aria-label="${html(p.name)} · ${pos} · match details"><span class="overview-kit period-overview-kit"><img src="${kitAsset(id,pos==='GK',id===match.away)}" alt=""><b>${p.number||p.squadNumber||''}</b></span><b>${html(p.name.split(' ').at(-1))}</b><span class="overview-numbers"><span class="suit-${suitabilityColour(p,pos)}">${pos}</span> <strong data-player-rating>${info.rating===null?'—':info.rating.toFixed(1)}</strong></span><small data-player-condition>CND ${info.condition}%</small><span data-player-icons>${info.red?'🟥':info.yellow?'🟨':''}${info.injured?' ✚':''}</span></button>`}).join('')}</div>`).join('')}</div></section>`};const st=ensureMatchStats(match),pos=possessionPercent(st);return `<div class="live-overview" ${match.stadiumView?'hidden':''}><div class="opposing-lineups">${team(match.home,false)}${team(match.away,true)}</div><div class="live-team-stats" aria-label="Live team statistics"><span><b data-total-pos>${pos}% – ${100-pos}%</b>Possession</span><span><b data-total-shots>${st.home.shots} – ${st.away.shots}</b>Shots</span><span><b data-total-target>${st.home.onTarget} – ${st.away.onTarget}</b>On target</span><small>Ratings: green ≥7 · amber 6–6.9 · red &lt;6. Tap a player for details.</small></div></div>`}
function updateMatchOverview(){const current=[...root.querySelectorAll('[data-live-player]')].map(e=>e.dataset.livePlayer),expected=[...(match.home===career.clubId?match.lineup:match.oppLineup),...(match.away===career.clubId?match.lineup:match.oppLineup)].filter(Boolean);if(current.length!==expected.length||current.some(id=>!expected.includes(id))){const old=root.querySelector('.live-overview');if(old){const holder=document.createElement('div');holder.innerHTML=liveOverview();old.replaceWith(holder.firstElementChild)}}for(const el of root.querySelectorAll('[data-live-player]')){const x=matchInsight(el.dataset.livePlayer,el.dataset.team,el.dataset.role);el.classList.remove('neutral','good','steady','poor');el.classList.add(x.status);el.querySelector('[data-player-rating]').textContent=x.rating===null?'—':x.rating.toFixed(1);el.querySelector('[data-player-condition]').textContent=`CND ${x.condition}%`;el.querySelector('[data-player-icons]').textContent=(x.red?'🟥':x.yellow?'🟨':'')+(x.injured?' ✚':'')}const st=ensureMatchStats(match),pos=possessionPercent(st);for(const [selector,value] of [['[data-total-pos]',`${pos}% – ${100-pos}%`],['[data-total-shots]',`${st.home.shots} – ${st.away.shots}`],['[data-total-target]',`${st.home.onTarget} – ${st.away.onTarget}`]]){const el=root.querySelector(selector);if(el)el.textContent=value}}
function matchPlayerDetails(){const id=match.inspectPlayer,p=player(id);if(!id||!p)return '';const own=owner(id)===career.clubId,team=own?career.clubId:opposition(match,career.clubId),ids=own?match.lineup:match.oppLineup,i=ids.indexOf(id),pos=i>=0?(own?slotsFor(career.formation):slotsFor(clubShape(team)))[i]:p.primary,x=matchInsight(id,team,pos),form=career.players[id]?.form||[];return `<section class="match-insight-card" role="dialog" aria-label="Player match performance"><button class="panel-close" data-action="close-match-inspect" aria-label="Close player match performance">×</button><h3>${namedPlayer(p)}</h3><p>${pos} · ${html(clubName(team))} · ${p.overall} OVR</p><div class="insight-grid">${[['Match rating',x.rating===null?'Awaiting play':x.rating.toFixed(1)],['Recent form',form.length?(form.reduce((a,b)=>a+b,0)/form.length).toFixed(1):'No matches'],['Condition',x.condition+'%'],['Played',x.minutes+' min'],['Goals',x.goals],['Assists',x.assists],['Shots / on target',x.shots+' / '+x.onTarget],['Shot conversion',x.shotSuccess===null?'No shots':x.shotSuccess+'%'],...(pos==='GK'?[['Saves',x.saves]]:[])].map(([label,value])=>`<div><small>${label}</small><b>${value}</b></div>`).join('')}</div><p class="compact-note">Match rating uses recorded goals, assists, shots, saves and cards. Condition shows estimated match fatigue. ${x.red?'Sent off.':x.injured?'Injured.':x.yellow?'Booked.':''}</p><button class="btn slim" data-action="match-drawer">Manage team →</button></section>`}
function halfTimeReady(){return match?.phase==='live'&&match.paused&&match.minute===45&&match.pauseReason==='half';}
function resumeLiveMatch(){
 if(!match||match.phase!=='live')return;
 clearTimeout(autoResumeTimer);
 // Finish the whole transition before saving or rendering. Rendering a still-paused
 // half-time used to reopen the drawer, which prevented startClock from running.
 if(halfTimeReady())match.halfTimeTaken=true;
 match.drawerOpen=false;match.inspectPlayer=null;match.pendingSubIndex=null;
 selectedPlayer=null;selectedSlot=null;match.subNotice=null;
 match.paused=false;match.pauseReason=null;match.flash=null;
 save();render();
}
function setMatchDrawer(open){if(!match||match.phase!=='live')return;clearTimeout(autoResumeTimer);match.drawerOpen=open;match.inspectPlayer=null;match.paused=true;if(!['red','injury','half'].includes(match.pauseReason))match.pauseReason='manual';save();render();if(open){const drawer=root.querySelector('.live-decisions');if(drawer)drawer.scrollTop=0;root.querySelector('[data-action="close-match-drawer"]')?.focus({preventScroll:true});}else root.querySelector('[data-action="match-drawer"]')?.focus({preventScroll:true})}
let matchPanelGesture=null;
root.addEventListener('pointerdown',event=>{const handle=event.target.closest('[data-action="match-drawer"],.drawer-handle');if(!handle||match?.phase!=='live')return;matchPanelGesture={x:event.clientX,y:event.clientY,id:event.pointerId,open:!!match.drawerOpen,handle};handle.setPointerCapture?.(event.pointerId)});
root.addEventListener('pointerup',event=>{const g=matchPanelGesture;matchPanelGesture=null;if(!g||g.id!==event.pointerId)return;const landscape=innerWidth>innerHeight,delta=landscape?event.clientX-g.x:event.clientY-g.y;if((!g.open&&delta< -35)||(g.open&&delta>35)){suppressDragClick=true;setTimeout(()=>suppressDragClick=false,250);setMatchDrawer(!g.open)}});
root.addEventListener('pointercancel',()=>matchPanelGesture=null);

function liveMatchBody(includeStage=true){ensureAttendance();const home=match.home===career.clubId,last=match.flash,decision=match.paused&&['red','injury'].includes(match.pauseReason),score=`${match.homeGoals} : ${match.awayGoals}`;
 const stage=includeStage&&match.stadiumView?venueSceneSvg('match','live'):'';
 return `<div class="live-head"><span class="eyebrow">${html(matchVenue().name)}${match.neutral?' · Neutral venue':''} · <span data-live-minute>${clockLabel(match.minute)}</span> <span data-live-status>${match.paused?'· Paused':''}</span></span><div class="scoreline"><span>${html(clubName(match.home))}</span><strong data-live-score>${score}</strong><span>${html(clubName(match.away))}</span></div></div><div class="live-stage ${match.stadiumView?'stadium-view':'overview-backdrop'} ${last?.type==='goal'&&last.team===career.clubId&&home?'goal-celebration':''}">${stage}</div>${last?`<div class="live-event ${last.type}">${last.type==='goal'?'GOAL!':last.type==='red'?'RED CARD':last.type==='injury'?'INJURY':last.type==='yellow'?'YELLOW CARD':'HALF-TIME'} · ${last.playerId?html(player(last.playerId).name):''} ${clockLabel(last.minute)}</div>`:''}${liveActionFeed()}${possessionBar()}${decision?`<div class="decision-alert" role="alert">${match.pauseReason==='injury'?'An injury needs your decision.':'A player has been sent off.'} Review substitutions or tactics before resuming.</div>`:''}${liveOverview()}${livePaceControls()}<details class="live-commentary-toggle" ${match.commentaryOpen?'open':''}><summary>Commentary · passages & key moments</summary><div class="commentary live-commentary ${match.paused?'paused':''}" id="commentary" data-event-count="${match.events.length}">${match.events.slice(-40).map(e=>`<div class="comment ${e.type}"><small>${clockLabel(e.minute)} ${e.team?html(clubName(e.team)):''}</small><br>${html(e.text)}</div>`).join('')}</div></details><section class="live-decisions" role="dialog" aria-label="Match management" ${match.drawerOpen?'':'hidden'}>${match.drawerOpen?`<div class="drawer-header"><button class="drawer-handle btn slim" data-action="close-match-drawer" aria-label="Close match management">Substitutes · ${SUBSTITUTION_LIMIT-match.subCount} left · Close ↓</button><button class="btn slim primary match-resume" data-action="resume-match">${halfTimeReady()?'Start second half ▶':'Resume match ▶'}</button></div><div class="drawer-shortcuts"><button class="btn slim assistant-toggle ${match.assistant?'selected':''}" data-action="toggle-assistant">${match.assistant?'Take control':'Delegate to assistant'}</button><button class="btn slim" data-action="sim-next">Next event</button><button class="btn slim" data-action="sim-half">End of half</button><button class="btn slim" data-action="finish-sim">Sim match</button></div><div class="live-decisions-body">${match.minute===45?`<details class="half-time-report-fold" open><summary>Half-time assistant report</summary>${halfTimeAdvice()}</details>`:''}${substitutionPicker()}<details><summary>Tactics</summary>${isStreamlined()?streamlinedTeamControls(true):''}</details><details class="live-tactics" ${isStreamlined()?'hidden':match.tacticsOpen?'open':''}><summary>Tactics · formation, style & orders</summary><div class="touchline-tactics"><label>Formation<select class="select" data-match-setting="formation">${formationOptions()}</select></label><label>Style<select class="select" data-match-setting="style">${STYLES.map(x=>`<option ${x===career.style?'selected':''}>${x}</option>`).join('')}</select></label><label>Orders<select class="select" data-match-setting="order">${ORDERS.map(x=>`<option ${x===career.order?'selected':''}>${x}</option>`).join('')}</select></label></div>${formationGuide()}</details><details class="live-subs" ${match.playersOpen?'open':''}><summary>Full XI & bench · player details</summary><small>Tap a sub, then a starter. Confirm the change.</small>${lineupViewControls()}<h4 class="table-section-title">Substitutes</h4><div class="bench">${career.ui?.lineupView==='table'?compactPlayers(match.bench.filter(Boolean),{mode:'live-bench'}):match.bench.filter(Boolean).map(id=>livePlayerCard(id,null,'match-bench')).join('')}</div><h4 class="table-section-title">On the pitch</h4><div class="live-xi">${career.ui?.lineupView==='table'?compactPlayers(match.lineup,{mode:'live-xi',positions:slotsFor(career.formation)}):match.lineup.map((id,i)=>livePlayerCard(id,i,'match-replace')).join('')}</div></details></div>`:''}</section><div class="live-player-info">${playerPanel()}${matchPlayerDetails()}</div>`;
}
function possessionBar(){const value=possessionPercent(ensureMatchStats(match),5);return `<div class="live-possession" aria-label="Possession over the last five match minutes"><small>${match.minute?'Possession · Last '+Math.min(5,match.minute)+' mins':'Possession · Awaiting play'}</small><div class="possession-labels"><span>${html(clubName(match.home))} <b data-pos-home>${value}%</b></span><span><b data-pos-away>${100-value}%</b> ${html(clubName(match.away))}</span></div><div class="possession-track"><span data-pos-fill style="width:${value}%;background:${club(match.home)?.colour||'#d4454d'}"></span><span style="flex:1;background:${club(match.away)?.colour||'#d8e2e9'}"></span></div></div>`}
function syncLiveScene(){const svg=document.querySelector('.live-stage svg');if(!svg)return;const moment=match.events.findLast(e=>['goal','chance','yellow','red','injury'].includes(e.type));syncStadiumLife(svg,{hidePitch:!match.stadiumView,paused:match.paused||!match.stadiumView,action:moment&&moment.minute===match.minute?{key:career.date+':'+moment.minute+':'+moment.type+':'+moment.playerId,type:moment.type,onTarget:moment.onTarget,team:moment.team===match.home?0:1}:null,minute:match.minute,speed:match.speed,homeCount:(match.home===career.clubId?match.lineup:match.oppLineup)?.filter(Boolean).length??11,awayCount:(match.away===career.clubId?match.lineup:match.oppLineup)?.filter(Boolean).length??11,goal:match.flash?.type==='goal'?{key:match.flash.minute+':'+match.flash.team,team:match.flash.team===match.home?0:1}:null});}
function patchLiveDrawer(old,next){
 old.hidden=next.hidden;
 if(next.hidden){if(old.childNodes.length)old.replaceChildren();return;}
 if(!old.querySelector('.live-decisions-body')){old.replaceChildren(...next.childNodes);return;}
 for(const selector of ['.drawer-header','.drawer-shortcuts']){const a=old.querySelector(selector),b=next.querySelector(selector);if(a&&b&&a.outerHTML!==b.outerHTML)a.replaceWith(b);}
 const a=old.querySelector('.live-decisions-body'),b=next.querySelector('.live-decisions-body');
 if(a.children.length!==b.children.length){a.replaceChildren(...b.childNodes);return;}
 for(let i=0;i<b.children.length;i++){const x=a.children[i],y=b.children[i];if(x.outerHTML!==y.outerHTML)x.replaceWith(y.cloneNode(true));}
}
function refreshLiveInterface(){
 clearInterval(timer);timer=null;
 const holder=document.createElement('div');holder.innerHTML=liveMatchBody(false);
 const container=document.querySelector('.live-modal .modal-head>div');
 const oldDetails=container.querySelector('.live-decisions'),drawerScroll=oldDetails?.scrollTop||0,focused=document.activeElement,focusAction=oldDetails?.contains(focused)?focused.dataset.action:null,focusPlayer=focused?.dataset.player,focusIndex=focused?.dataset.index;const folds=[...container.querySelectorAll('.live-decisions details')].map(el=>el.open);
 for(const selector of ['.live-head','.live-action-feed','.live-possession','.live-overview','.live-toolbar','.live-commentary-toggle','.live-decisions','.live-player-info']){
  const old=container.querySelector(selector),next=holder.querySelector(selector);if(old&&next){if(selector==='.live-decisions')next.querySelectorAll('details').forEach((el,i)=>{if(folds[i]!==undefined)el.open=folds[i]});if(selector==='.live-decisions')patchLiveDrawer(old,next);else if(old.outerHTML!==next.outerHTML)old.replaceWith(next);}
 }
 const details=container.querySelector('.live-decisions');if(details){details.querySelectorAll('details').forEach((el,i)=>{if(folds[i]!==undefined)el.open=folds[i]});details.scrollTop=drawerScroll;if(focusAction&&focused&&!focused.isConnected){const selector=`[data-action="${focusAction}"]`+(focusPlayer?`[data-player="${focusPlayer}"]`:focusIndex!==undefined?`[data-index="${focusIndex}"]`:'');details.querySelector(selector)?.focus({preventScroll:true});}}
 container.querySelector('.decision-alert')?.remove();const alert=holder.querySelector('.decision-alert');if(alert)container.querySelector('.live-toolbar').before(alert);
 const stage=container.querySelector('.live-stage');container.querySelector('.live-event')?.remove();const event=holder.querySelector('.live-event');if(event)container.append(event);
 // Event emphasis is a label, never a white screen flash.
 if(match.stadiumView&&!stage.querySelector('svg')){stage.innerHTML=venueSceneSvg('match','live');const svg=stage.querySelector('svg');if(svg){prepareStadiumSurface(svg);preparedSurfaces.add(svg);}}stage.classList.remove('goal-celebration');stage.classList.toggle('overview-backdrop',!match.stadiumView);stage.classList.toggle('stadium-view',!!match.stadiumView);syncLiveScene();
 if(!match.paused)startClock();
}
function updateLiveMatch(){syncGameAudio();if(!match||match.phase!=='live')return;const halfButton=root.querySelector('.live-toolbar [data-action="sim-half"]');if(halfButton)halfButton.hidden=match.minute>=45;const feed=root.querySelector('.live-action-feed');if(feed&&Number(feed.dataset.liveActionCount)!==match.events.length){const holder=document.createElement('div');holder.innerHTML=liveActionFeed();feed.replaceWith(holder.firstElementChild);}const minute=document.querySelector('[data-live-minute]');if(!minute)return;minute.textContent=clockLabel(match.minute);const score=document.querySelector('[data-live-score]');if(score)score.textContent=`${match.homeGoals} : ${match.awayGoals}`;const comments=document.querySelector('#commentary');if(comments&&Number(comments.dataset.eventCount)!==match.events.length){comments.dataset.eventCount=match.events.length;comments.innerHTML=match.events.slice(-40).map(e=>`<div class="comment ${e.type}"><small>${clockLabel(e.minute)} ${e.team?html(clubName(e.team)):''}</small><br>${html(e.text)}</div>`).join('');comments.scrollTop=comments.scrollHeight}const value=possessionPercent(ensureMatchStats(match),5);const label=document.querySelector('.live-possession>small');if(label)label.textContent=match.minute?'Possession · Last '+Math.min(5,match.minute)+' mins':'Possession · Awaiting kick-off';document.querySelector('[data-pos-home]').textContent=value+'%';document.querySelector('[data-pos-away]').textContent=(100-value)+'%';document.querySelector('[data-pos-fill]').style.width=value+'%';updateMatchOverview();syncLiveScene();paintMatchHighlights();}
const keyReportMoment=e=>['goal','yellow','red','injury','chance','substitution','penalty','corner'].includes(e.type);
function reportBar(x,label,y){
 const parse=v=>/^\d+%?$/.test(String(v))?parseInt(v,10):NaN;
 const a=parse(x),b=parse(y),share=a+b>0?Math.round(100*a/(a+b)):null;
 return `<div class="stat-comparison"><b>${x??'–'}</b><span>${label}</span><b>${y??'–'}</b>${share===null?'':`<i aria-hidden="true" style="--share:${share}%"></i>`}</div>`;
}
function reportStatistics(r){
 if(!r.stats)return '';
 const home=r.homeId||(r.home?career.clubId:r.opponent),away=r.awayId||(r.home?r.opponent:career.clubId);
 const h=r.stats.home,a=r.stats.away,pos=possessionPercent(r.stats);
 const homeIsUs=home===career.clubId;
 const rows=[[pos+'%','Possession',100-pos+'%'],[h.shots,'Shots',a.shots],[h.onTarget,'On target',a.onTarget],
  [homeIsUs?r.us:r.them,'Goals',homeIsUs?r.them:r.us],[h.yellow,'Yellow cards',a.yellow],[h.red,'Red cards',a.red]];
 for(const [key,label] of [['passes','Passes'],['completed','Completed passes'],['corners','Corners'],
  ['cornerShots','Shots from corners'],['cornerGoals','Goals from corners'],['penalties','Penalties awarded'],
  ['fouls','Fouls'],['offsides','Offsides'],['saves','Saves'],['blocks','Shot blocks'],['woodwork','Hit post']]){
  if(Number.isFinite(h[key])&&Number.isFinite(a[key]))rows.push([h[key],label,a[key]]);
 }
 const ratio=(n,d)=>d?Math.round(100*n/d)+'%':'—';
 const extra=[];
 for(const [num,den,label] of [['onTarget','shots','Shot accuracy'],['completed','passes','Pass accuracy']]){
  if([h,a].every(t=>Number.isFinite(t[num])&&Number.isFinite(t[den])))extra.push([ratio(h[num],h[den]),label,ratio(a[num],a[den])]);
 }
 for(const [k,label] of [['crosses','Crosses'],['cutbacks','Cutbacks'],['longBalls','Long balls'],['takeOns','Take-ons']]){
  if([h,a].every(t=>Number.isFinite(t[k])))extra.push([h[k],label,a[k]]);
 }
 for(const [k,label] of [['throughBalls','Through balls'],['oneTwos','One-twos']]){
  if([h,a].every(t=>Number.isFinite(t[k])&&Number.isFinite(t[k+'Completed'])))extra.push([h[k+'Completed']+'/'+h[k],label,a[k+'Completed']+'/'+a[k]]);
 }
 return `<div class="match-statistics"><h3>Match statistics</h3>${r.stats.possessionStartMinute?`<p class="muted">Possession recorded from ${clockLabel(r.stats.possessionStartMinute)} after updating this saved match.</p>`:''}
  <div class="stat-team-head"><b>${html(clubName(home))}</b><b>${html(clubName(away))}</b></div>
  ${rows.map(([x,label,y])=>reportBar(x,label,y)).join('')}${extra.length?`<details class="attack-details"><summary>Passing &amp; attacking play</summary>${extra.map(([x,label,y])=>reportBar(x,label,y)).join('')}${Number.isFinite(h.throughBalls)?'<p class="compact-note">Through balls and one-twos · completed / attempted</p>':''}</details>`:''}</div>`;
}
function reportHeadline(r){const best=r.playerOfMatch||r.performances.slice().sort((a,b)=>b.rating-a.rating)[0];return `${r.replayRequired?`<p class="decision-note">Replay arranged: ${fmtDate(r.replayDate)}.</p>`:r.decision&&r.decision!=='full time'?`<p class="decision-note">Decided by ${html(r.decision)}${r.penalties?' · '+r.penalties.home+'–'+r.penalties.away+' on penalties':''}.</p>`:''}<p class="report-highlight">${best?(r.playerOfMatch?'Player of the match: ':'Your standout: ')+html(player(best.id)?.name)+(best.clubId?' ('+html(clubName(best.clubId))+')':'')+' · '+Number(best.rating).toFixed(1):''}${r.home?' · '+Math.round(r.attendance/(r.usableCapacity||myClub().capacity)*100)+'% of available seats filled':''}</p>`}
function matchOverlay(includeGround=true){
 if(match.phase==='live'&&match.pitch)return '<div class="career-pitch-overlay" role="dialog" aria-modal="true" aria-label="Career pitch match"><iframe data-career-pitch title="Career pitch match" src="match-lab.html?career=1&amp;v=1.260.0"></iframe></div>';
 const other=opposition(match,career.clubId),home=match.home===career.clubId;
 let body='';
 if(match.phase==='choice'&&!isStreamlined())body=`<span class="eyebrow date-pill ${Date.now()<dateFlashUntil?'date-flash':''}">${match.kind==='cup'?cupStage(match):match.friendly?'Pre-season friendly':'Matchday'} / ${fmtDate(career.date)} · ${career.time}</span><h2>${match.neutral?(match.kind==='cup'?cupStage(match)+' · ':'Neutral playoff final · '):match.friendly?'Friendly · ':''}${match.neutral?html(matchVenue().name):home?'Home at '+html(matchVenue().name):'Away at '+html(matchVenue().name)}</h2><div class="scoreline"><span>${html(clubName(match.home))}</span><strong>v</strong><span>${html(clubName(match.away))}</span></div>${!career.matchday?fixtureDayMarkup(match.fixtureDate):''}${matchReadinessBrief()}${isStreamlined()?'':preMatchBrief()}<p>Watch or simulate. Choose who handles injuries, cards and subs.</p><label class="assistant-choice"><input type="checkbox" data-assistant-choice ${match.assistant?'checked':''}> Delegate in-match decisions to assistant manager</label>${!validLineup()?'<div class="empty-note">Your XI or bench needs an available replacement. Auto pick an available side or review it before kick-off.</div>':''}<div class="modal-actions"><button class="btn primary arrow" data-action="watch-match">Watch match</button>${pitchCommentaryChoice()}<button class="btn" data-action="simulate-match" ${!validLineup()?'disabled':''}>Simulate</button><button class="btn" data-action="auto-lineup">Auto pick available XI</button><button class="btn ghost" data-action="close-choice">Back to club</button></div>`;
 if(match.phase==='choice'&&isStreamlined())body=streamlinedMatchChoice();
 if(match.phase==='confirm')body=`<span class="eyebrow">${match.kind==='cup'?cupStage(match):match.friendly?'Pre-season friendly':'Matchday'} / Lineup confirmation</span><h2>Pick your eleven</h2><p>Set your formation, play style, team orders and player instructions here before kick-off.</p><label class="assistant-choice"><input type="checkbox" data-assistant-choice ${match.assistant?'checked':''}> Delegate substitutions and sending offs to assistant manager</label>${matchReadinessBrief()}${isStreamlined()?'':preMatchBrief()}${lineupEditor(true)}<button class="btn ghost" data-action="choice-back" style="margin-top:12px">← Match options</button>`;
 if(match.phase==='live')body=liveMatchBody();
 if(match.phase==='report'){
  const report=career.reports.at(-1);body=`<span class="eyebrow">Full-time / ${fmtDate(report.date)}</span><div class="scoreline"><span>${html(clubName(match.home))}</span><strong>${match.homeGoals} : ${match.awayGoals}</strong><span>${html(clubName(match.away))}</span></div>${reportScoreEvents(report)}${reportHeadline(report)}${matchQuickSummary(report)}<details class="report-details"><summary>Match statistics</summary>${reportStatistics(report)}</details><details class="report-details"><summary>Match finances</summary><div class="report-grid"><div><small>${html(report.venueName||'Attendance')}</small><strong>${report.attendance.toLocaleString('en-GB')}</strong></div><div><small>Ticket sales</small><strong>${fmtMoney(report.tickets)}</strong></div><div><small>Food & drink</small><strong>${fmtMoney(report.concessions)}</strong></div><div><small>Club shop</small><strong>${fmtMoney(report.shop)}</strong></div></div><p>Gross revenue: ${fmtMoney(report.tickets+report.concessions+report.shop)} · Operational costs: ${fmtMoney(report.operating)} · Net club match income: ${fmtMoney(report.income)}</p></details><details class="report-details"><summary>Player ratings & key moments</summary><div class="match-columns"><div><h3>Your players</h3><div class="report-list list">${report.performances.sort((a,b)=>(b.rating||0)-(a.rating||0)).map(x=>`<div class="row"><span><b>${html(player(x.id).name)}</b><br><small>${player(x.id).primary} · ${x.minutes} min · ${x.goals?x.goals+' goal'+(x.goals>1?'s':'')+' · ':''}${x.assists?x.assists+' assist'+(x.assists>1?'s':'')+' · ':''}${x.cards?'Card · ':''}${x.injuryDays?'Injured · ':''}Condition ${x.fitness}%</small></span><strong>${x.rating??'—'}</strong></div>`).join('')}</div></div><div><h3>Key moments</h3><div class="commentary">${report.events.filter(keyReportMoment).map(e=>`<div class="comment ${e.type}"><small>${clockLabel(e.minute)}</small><br>${html(e.text)}</div>`).join('')||'<div class="muted">A quiet game.</div>'}</div></div></div></details><div class="modal-actions report-continue"><button class="btn primary arrow" data-action="close-report">${notifyEnabled('post-results')?'Other results →':notifyEnabled('post-table')&&matchdayTableContext({date:report.date})?'View table →':'Continue career'}</button></div>`;
 }
 return `<div class="overlay" role="dialog" aria-modal="true" aria-label="Matchday"><div class="modal ${match.phase==='live'?'live-modal':''}">${includeGround&&!isStreamlined()&&match.phase!=='live'?`<div class="match-ground" aria-label="${html(matchVenue().name)}">${venueSceneSvg('match',match.phase==='report'?'postmatch':'prematch')}<span>${html(matchVenue().name)} · ${matchCapacityLabel(matchVenue())}${match.neutral?' · Neutral venue':''}</span></div>`:''}<div class="modal-head"><div style="flex:1">${body}</div></div></div></div>`;
}

function swapPlayers(a,b){let target=career.lineup.indexOf(b)>=0?career.lineup.indexOf(b):career.bench.indexOf(b)>=0?11+career.bench.indexOf(b):-1;let incoming=a;if(target<0){target=career.lineup.indexOf(a)>=0?career.lineup.indexOf(a):career.bench.indexOf(a)>=0?11+career.bench.indexOf(a):-1;incoming=b}if(target<0)return false;swapLineup(target,incoming);return true}
function swapLineup(target,id){
 if(match?.phase==='live'||!id||!Number.isInteger(target)||target<0||target>=18||owner(id)!==career.clubId)return;
 if(!eligible(id)){toast('This player is injured or suspended for the next match.');return}
 const list=target<11?career.lineup:career.bench,offset=target<11?target:target-11;
 const old=list[offset];const oldXi=career.lineup.indexOf(id),oldBench=career.bench.indexOf(id);
 if(oldXi>=0)career.lineup[oldXi]=old;
 if(oldBench>=0)career.bench[oldBench]=old;
 list[offset]=id;reservesExpanded=true;career.ui.reservesExpanded=true;selectedPlayer=null;selectedSlot=null;swapFeedback={ids:[id,old].filter(Boolean),until:Date.now()+2000};save();render();toast(`${player(id).name} ${old?'swapped with '+player(old).name:'selected'}.`);
}
function rearrangeLineup(ids,shape){
 const selected=ids.map(player).filter(Boolean),lineup=assignSquad(selected,slotsFor(shape),(p,pos)=>selectionScore(p,pos,false));
 // Keep manually selected players, including unavailable ones. A shape
 // change never calls anyone off the bench or fills a sending-off vacancy.
 const unused=selected.filter(p=>!lineup.includes(p.id));
 for(let i=0;i<lineup.length;i++)if(!lineup[i]&&unused.length)lineup[i]=unused.shift().id;
 return lineup;
}
function setFormation(shape){
 if(!FORMATIONS[shape]||!career)return;
 career.lineup=rearrangeLineup(career.lineup,shape);
 if(match?.phase==='live'){clearTimeout(autoResumeTimer);match.paused=true;match.lineup=rearrangeLineup(match.lineup,shape);match.pendingSubIndex=null;match.subNotice='Formation changed to '+formationLabel(shape)+'. No substitution used.';}
 career.formation=shape;selectedPlayer=null;selectedSlot=null;save();render();
}
function skipMatch(kind){
 if(!match||match.phase!=='live')return;
 clearTimeout(autoResumeTimer);
 const startEvents=match.events.length,stop=kind==='full'?96:match.minute<45||match.minute===45&&!match.halfTimeTaken?45:96;
 match.paused=false;match.flash=null;
 while(match?.phase==='live'&&match.minute<stop){
  const before=match.events.length;simulateMinute();
  if(match?.phase!=='live')break;const newEvents=match.events.slice(before);
  if(newEvents.some(e=>e.team===career.clubId&&['red','injury'].includes(e.type))||kind==='next'&&newEvents.some(e=>['goal','yellow','red','injury','chance'].includes(e.type)))break;
 }
 if(match?.phase==='live'){
  const last=match.events.slice(startEvents).findLast(e=>['red','injury','goal','yellow','chance'].includes(e.type))||match.events.at(-1);match.paused=true;match.pauseReason=last?.minute===match.minute&&last?.team===career.clubId&&['red','injury'].includes(last?.type)?last.type:'skip';
  if(!['red','injury'].includes(match.pauseReason)&&match.minute===45&&!match.halfTimeTaken){match.halfTimeTaken=true;match.pauseReason='half';match.drawerOpen=true;match.events.push({minute:45,type:'info',text:`Half-time. ${clubName(match.home)} ${match.homeGoals}–${match.awayGoals} ${clubName(match.away)}.`});}
 }
 save();render();
}
function canFillMatchSlot(index){return !!match.lineup[index]||match.lineup.filter(Boolean).length<11-match.events.filter(e=>e.type==='red'&&e.team===career.clubId).length;}
function queueSubstitution(index){if(!match||match.phase!=='live'||!Number.isInteger(index)||index<0||index>10||!canFillMatchSlot(index))return;const open=match.drawerOpen;match.subNotice=null;match.pendingSubIndex=index;match.paused=true;match.drawerOpen=true;save();if(open)refreshSubstitutionPicker();else render();}
function substitute(index){
 if(!match||match.phase!=='live'||!selectedPlayer)return;
 const id=selectedPlayer;if(!match.bench.includes(id)){toast('Choose a bench player first.');return}
 if(match.subCount>=SUBSTITUTION_LIMIT){toast('You have used all three substitutions.');return}
 if(!Number.isInteger(index)||index<0||index>=11||!eligible(id)||!canFillMatchSlot(index)){toast('A sent-off player cannot be replaced. Choose an eligible player and slot.');return}
 const outgoing=match.lineup[index];match.bench.splice(match.bench.indexOf(id),1);
 if(outgoing&&match.participants[outgoing])match.participants[outgoing].end=match.minute;
 match.lineup[index]=id;match.subCount++;match.participants[id]={start:match.minute,end:null};
 match.events.push({minute:match.minute,type:'info',text:`Substitution: ${player(id).name} ${outgoing?'replaces '+player(outgoing).name:'comes on'}.`});
 match.subNotice=player(id).name+' on'+(outgoing?' for '+player(outgoing).name:'')+'. '+(SUBSTITUTION_LIMIT-match.subCount)+' substitutions left.';selectedPlayer=null;match.pendingSubIndex=null;match.paused=true;save();render();
}

root.addEventListener('error',event=>{if(event.target.matches?.('.menu-scene img'))mountMenuFallback(event.target.closest('.menu-scene'));},true);
root.addEventListener('click',event=>{
 if(event.isTrusted&&touchActionReplay){event.preventDefault();event.stopImmediatePropagation();return;}
 if(suppressDragClick&&event.target.closest('.shirt-slot,.player-card,.selection-row,.live-player-card')){suppressDragClick=false;return}
 const el=event.target.closest('[data-action]');if(!el)return;
 const action=el.dataset.action;
 if(action==='deal-open'||action==='deal-close'){respondToDeals(action==='deal-open');return;}
 if(Date.now()<spotlightClickUntil&&el.closest('[data-spotlight]')){event.preventDefault();return;}
 if(handleEmploymentAction(el)||handleManagerTools(el))return;
 if(handleExpiryAction(el)||handleLoanTools(el))return;
 if(handlePlayerTools(el))return;
 if(handleStreamlinedAction(el))return;
 if(handleNegotiationTools(el))return;
 if(el.disabled||calendarAdvancing&&action!=='calendar-stop')return;
 if(['spotlight-prev','spotlight-next','spotlight-pause'].includes(action)){if(action==='spotlight-pause'){career.ui.spotlightPaused=!career.ui.spotlightPaused;save();const target=root.querySelector('[data-spotlight]');if(target)target.innerHTML=spotlightMarkup();syncSpotlight();}else moveSpotlight(action==='spotlight-next'?1:-1);return;}
 if(action==='spotlight-player'){const p=player(el.dataset.player);if(!p)return;openRoute('squad','lineup');instructionPlayer=p.id;instructionAnchorType='shirt-slot';render();return;}
 if(action==='match-week-range'){matchWeekDays=el.dataset.days==='30'?30:14;render();return;}
 if(action==='league-news-filter'){const field=el.dataset.field,value=el.dataset.value;if(field==='category'&&Object.hasOwn(NEWS_CATEGORIES,value)||field==='scope'&&['all','division','club'].includes(value)||field==='days'&&['7','30','0'].includes(value)){leagueNewsView[field]=field==='days'?Number(value):value;leagueNewsView.limit=40;render();}return;}
 if(action==='league-news-search'){leagueNewsView.query=root.querySelector('[data-league-news-query]')?.value?.slice(0,100)||'';leagueNewsView.limit=40;render();return;}
 if(action==='league-news-more'){leagueNewsView.limit=Math.min(1000,leagueNewsView.limit+40);render();return;}
 if(action==='stadium-planning'){if(match){toast('Finish the match before planning works.');return;}openStadiumPlanning();return;}
 if(['list-player','offer-loan'].includes(action)&&player(el.dataset.id)?.academy){toast('Permanently promote a temporary youth call-up before arranging a loan or sale.');return;}
 if(action==='read-routine-digest'){career.noticeRead=[...new Set([...(career.noticeRead||[]),...routineUpdateGroups().flatMap(n=>n.keys)])];save();render();toast('Routine digest marked read.');return;}
 if(action==='cancel-substitution'){selectedPlayer=null;match.pendingSubIndex=null;save();refreshSubstitutionPicker();return;}
 if(action==='confirm-substitution'){substitute(match.pendingSubIndex);return;}
 if(action==='choice-filter'){filterChoices(el);return;}
 if(action==='choose-slot-player'){if(match?.phase==='live'||selectedSlot===null||Number(el.dataset.index)!==selectedSlot)return;swapLineup(selectedSlot,el.dataset.player);return;}
 if(action==='cancel-selection'){const at=selectedSlot;selectedPlayer=null;selectedSlot=null;syncSelectionUI();if(at!==null)root.querySelector('[data-drop-slot="'+at+'"]')?.focus({preventScroll:true});return;}
 if(action==='match-tactics'){const pane=root.querySelector('.pre-match-tactics');if(pane){pane.open=true;pane.scrollIntoView({block:'nearest'});}return;}
 if(action==='review-tactics'){career.ui.tacticsReviewed=tacticsSignature();save();render();toast('Tactics reviewed.');return;}
 if(action==='outcome-close'){outcomeCard=null;render();return;}
 if(action==='calendar-skip-prompt'){skipCalendarPrompt(el);return;}
 if(action==='simulation-report-close'){career.ui.simulationReport.open=false;save();render();return;}
 if(action==='calendar-resume'){requestCalendarAdvance(career.ui.calendarJourney?.target);return;}
 if(action==='recommendation-viewed'||action==='recommendation-dismiss'){setRecommendationState(el.dataset.key,action==='recommendation-dismiss'?'dismissed':'viewed');markRecruitmentViewed();refreshRecommendationPanel();return;}
 if(action==='bid'&&el.dataset.recommendationKey){setRecommendationState(el.dataset.recommendationKey,'viewed');markRecruitmentViewed();}
 if(action==='view-own-league'){browsedDivision=divisionOf(career);openRoute('organiser','table');return;}
 if(action==='calendar-clear-target'){stopCalendarAdvancement();save();render();return;}
 if(action==='calendar-review-stop'){if(isStreamlined()){streamlinedContinue(career.ui.calendarJourney?.target);return;}if(match||career.matchday||pendingDraw(career)||career.date===nextFixture()?.date){advance();}else openRoute('inbox');return;}
 if(action==='destination'){
 if(isStreamlined()){const id=el.dataset.destination;if(id==='stadium'){careerPanelOpen=false;section='hub';sub='lineup';render();}else openRoute(id==='team'?'squad':'organiser',id==='team'?'lineup':'overview');return;}
  const id=el.dataset.destination;if(id==='stadium'){careerPanelOpen=false;instructionPlayer=null;render();return;}
  const savedRoute=career.ui.destinationRoutes?.[id];openRoute(savedRoute?.section||(id==='team'?'squad':id==='competitions'?'organiser':id),savedRoute?.sub||(id==='competitions'?'overview':'lineup'));return;
 }
 if(action==='stadium-cycle'){if(editing&&cycleStadiumField(editing,selectedStands,el.dataset.field,Number(el.dataset.direction)))render();return;}
 if(action==='stadium-simple'){stadiumAdvanced=false;render();return;}if(action==='stadium-advanced'){stadiumAdvanced=true;render();return;}
 if(action==='stadium-review-back'){stadiumBuildReview=false;render();return;}
 if(action==='assistant-stadium-preview'){const option=stadiumAssistantOption();if(!option){toast('No small expansion fits the current site, bookings and four-payroll reserve. Use the designer or revisit later.');return;}editing=option.draft;selectedStand=option.id;selectedStands=new Set([option.id]);stadiumBuildReview=false;openRoute('facilities','designer');return;}
 if(action==='blueprint-area'){const ids=SECTIONS.filter(x=>x.side===el.dataset.area).map(x=>x.id),remove=ids.every(id=>selectedStands.has(id));for(const id of ids)remove?selectedStands.delete(id):selectedStands.add(id);selectedStand=[...selectedStands][0]||'N4';render();return;} if(action==='blueprint-clear'){selectedStands.clear();render();return;} if(action==='select-corner'){const id=el.dataset.corner;if(!['NW','NE','SE','SW'].includes(id))return;if([...selectedStands].some(s=>!['NW','NE','SE','SW'].includes(s)))selectedStands=new Set([id]);else if(selectedStands.has(id)&&selectedStands.size>1)selectedStands.delete(id);else selectedStands.add(id);selectedStand=selectedStands.has(id)?id:[...selectedStands][0];render();return;}
 if(['call-up-youth','return-youth','permanent-youth'].includes(action)){if(match?.phase==='live'||match?.phase==='report'){toast('Manage youth call-ups between matches.');return;}const error=(action==='return-youth'?returnProspect:action==='permanent-youth'?promoteProspect:callUpProspect)(career,source,el.dataset.id);if(error){toast(error);return;}reservesExpanded=true;career.ui.reservesExpanded=true;save();render();toast(action==='return-youth'?'Returned to youth; review any vacant selection.':action==='permanent-youth'?'Permanently promoted.':'Called up; available in reserves.');return;}
 if(action==='roster-tab'){career.ui.rosterTab=el.dataset.tab;benchExpanded=true;reservesExpanded=true;career.ui.benchExpanded=true;career.ui.reservesExpanded=true;render();return;}
 if(action==='european-view'){const id=el.dataset.competition,screen=el.dataset.view;if(![CL_ID,UC_ID].includes(id)||!['tables','fixtures','results','clubs'].includes(screen)||id===UC_ID&&screen==='tables')return;career.ui.europeanViews??={};career.ui.europeanViews[id]=screen;save();render();return;}
 if(action==='season-story-scope'){if(['club','division'].includes(el.dataset.scope)){seasonStoryScope=el.dataset.scope;render();}return;}
 if(action==='stadium-visual'){if(['built','preview','target'].includes(el.dataset.view)&&(el.dataset.view!=='target'||career.stadiumBlueprint)){stadiumVisual=el.dataset.view;render();}return;}
 if(action==='route'){openRoute(el.dataset.section,el.dataset.sub||'lineup');return;}
 if(action==='open-calendar'){if(isStreamlined()){openRoute('calendar');return;}calendarDay??=career.date;calendarMonth??=calendarDay.slice(0,7);openRoute('calendar');return;}
 if(action==='open-settings'){openRoute('settings');return;}
 if(action==='calendar-advance'||action==='calendar-next-match'){requestCalendarAdvance(action==='calendar-next-match'?nextFixture()?.date:el.dataset.date);return;}
 if(action==='calendar-start-advance'){confirmCalendarAdvance();return;}if(action==='calendar-cancel-advance'){calendarAdvanceTarget=null;render();return;}
 if(action==='calendar-stop'){stopCalendarAdvancement();return;}
 if(['cl-review-draw','uc-review-draw','review-cup-draw','cl-draw-watch','cl-draw-next','cl-draw-group','cl-draw-end'].includes(action))drawFlowOpen=true;
 if(action==='matchday-continue'){continueMatchday();return}
 if(action==='draw-watch-choice'||action==='draw-complete-choice'){const e=pendingDraw(career);if(!e)return;e.round.watchAccepted=true;if(document.querySelector('[data-suppress-draw]')?.checked){career.ui.skipDrawPrompts??={};career.ui.skipDrawPrompts[e.competition]=true;}if(action==='draw-complete-choice')e.round.revealed=e.round.selections?.length??e.round.ties.length;save();render();return;}
 if(action==='restore-draw-prompts'){career.ui.skipDrawPrompts={};save();render();return;}
 if(action==='draw-event-finish'){finishDrawEvent();return}
 if(action==='cl-draw-watch'){watchCLDraw();return}
 if(action==='cl-draw-next'||action==='cl-draw-group'||action==='cl-draw-end'){const e=pendingDraw(career);if(![CL_ID,UC_ID].includes(e?.competition))return;const r=e.round;if(action==='cl-draw-end')stopCLDraw();if(action==='cl-draw-next'&&r.type!=='groups'){revealDrawTeam(r);save();render();return;}r.partialReveal=false;r.revealed=action==='cl-draw-end'?r.selections.length:action==='cl-draw-group'&&r.type==='groups'?Math.min(r.selections.length,(Math.floor(r.revealed/4)+1)*4):Math.min(r.selections.length,r.revealed+1);save();render();return}
 if(action==='cl-review-draw'||action==='uc-review-draw'){stopCLDraw();const r=action==='uc-review-draw'?career.uefaCup?.rounds[Number(el.dataset.stage)]:career.championsLeague?.stages[Number(el.dataset.stage)];if(!r)return;r.eventSeen=false;r.revealed=0;careerPanelOpen=true;save();render();return}
 if(action==='open-uefa-cup'){careerPanelOpen=true;section='organiser';sub=UC_ID;navOpen=false;noticesOpen=false;render();return}
 if(action==='open-champions-league'){careerPanelOpen=true;section='organiser';sub=CL_ID;navOpen=false;noticesOpen=false;render();return}
 if(action==='draw-event-next'||action==='draw-event-skip'){const e=pendingDraw(career);if(!e)return;if(action==='draw-event-skip'){e.round.revealed=e.round.ties.length;e.round.partialReveal=false;}else revealDrawTeam(e.round);save();render();return}
 if(action==='open-league-cup'||action==='open-fa-cup'){careerPanelOpen=true;navOpen=false;noticesOpen=false;section='organiser';sub=action==='open-fa-cup'?FA_ID:CUP_ID;cupSelectedRound=null;render();return}
 if(action==='cup-round'){cupSelectedRound=Number(el.dataset.round);render();return}
 if(action==='cup-reveal'||action==='cup-reveal-all'){const cup=cupState(sub),r=cup.rounds[cupSelectedRound??cup.current]||cup.rounds.at(-1);if(r.drawDate>career.date)return;if(action==='cup-reveal-all'){r.revealed=r.ties.length;r.partialReveal=false;}else revealDrawTeam(r);save();render();return}
 if(action==='open-club-events'){careerPanelOpen=true;navOpen=false;noticesOpen=false;section='organiser';sub='events';markClubLifeRead();save();render();return}
 if(action==='story-choice'){if(match)return;const error=resolveClubStory(career,source,el.dataset.id,el.dataset.choice);if(error){toast(error);return}save();render();return}
 if(action==='booking-response'){if(match)return;const error=respondToBooking(career,el.dataset.id,el.dataset.accept==='true');save();render();if(error)toast(error);return}
 if(action==='cancel-booking'){if(match)return;const b=career.clubLife.bookings.find(x=>x.id===el.dataset.id);if(!b||b.status!=='accepted'||career.date>=bookingWindow(b).start){toast('Setup has started; this booking can no longer be cancelled.');return}b.status='cancelled';b.completedOn=career.date;b.result='Cancelled by the club before setup. No event income or costs charged.';career.news.push({date:career.date,kind:'stadium-booking',bookingId:b.id,text:b.title+': '+b.result});save();render();return}
 if(action==='view-event-stadium'){careerPanelOpen=false;navOpen=false;noticesOpen=false;render();return}
 if(action==='dismiss-owner-welcome'){career.ui.ownerWelcome.dismissed=true;career.ui.ownerWelcome.open=false;career.ui.ownerWelcome.returnTo=false;save();render();return}
 if(action==='checklist-open'){const item=managerItems().find(x=>x.id===el.dataset.item);if(!item)return;careerPanelOpen=true;section=item.section;sub=item.sub;navOpen=false;noticesOpen=false;render();return}
 if(action==='owner-welcome'){career.ui.ownerWelcome??={open:false,visited:[]};career.ui.ownerWelcome.stage='letter';career.ui.ownerWelcome.open=true;career.ui.ownerWelcome.returnTo=false;save();render();return}
 if(action==='welcome-briefing'||action==='welcome-letter'){career.ui.ownerWelcome.stage=action==='welcome-briefing'?'briefing':'letter';save();render();return}
 if(action==='close-owner-welcome'){career.ui.ownerWelcome.open=false;career.ui.ownerWelcome.returnTo=false;careerPanelOpen=false;save();render();return}
 if(action==='welcome-stop'){openWelcomeStop(el.dataset.stop);return}
 if(handleAudioAction(el))return;
 if(action==='open-cover-transfers'){section='squad';sub='transfers';render();return}
 if(action==='renew-player'){if(match){toast('Finish matchday before negotiating.');return}renewalPlayer=el.dataset.id;const p=player(renewalPlayer),role=career.squadRoles?.[p.id]?.role==='prospect'&&p.age>23?expectedRole(career,source,p):career.squadRoles?.[p.id]?.role||expectedRole(career,source,p);renewalDraft={id:p.id,years:2,role,wage:renewalDemand(career,p,2,role,source)};streamDecisionOpen=null;instructionPlayer=null;careerPanelOpen=true;section='finances';sub='contracts';render();document.querySelector('.renewal-panel')?.scrollIntoView({block:'nearest'});return}
 if(action==='close-renewal'){renewalPlayer=null;renewalDraft=null;render();return}
 if(action==='match-contract-counter'){const p=player(renewalPlayer);if(p){root.querySelector('[data-renew-wage]').value=renewalDemand(career,p,Number(root.querySelector('[data-renew-years]').value),root.querySelector('[data-renew-role]').value,source);updateRenewalPreview();}return;}
 if(['accept-friendly','decline-friendly'].includes(action)){if(match)return;const error=respondToFriendly(career,el.dataset.id,action==='accept-friendly');save();render();if(error)toast(error);return}
 if(action==='submit-renewal'){if(match)return;const result=renewContract(career,source,renewalPlayer,Number(root.querySelector('[data-renew-wage]')?.value),Number(root.querySelector('[data-renew-years]')?.value),root.querySelector('[data-renew-role]')?.value);if(result.error){save();render();toast(result.error);return}const renewed=player(renewalPlayer);renewalPlayer=null;outcomeCard={title:'Contract renewed',rows:[['Player',renewed.name],['Weekly wage',fmtMoney(renewed.wage)],['Contract ends',fmtDate(contractEnd(career,renewed))],['Club balance',fmtMoney(career.balance)]],note:'The new wage applies to the next Monday payroll.'};save();render();return}
 if(action==='nav-toggle'){navOpen=!navOpen;syncWorkspaceControls();syncNavigation();return}
 if(action==='focus-toggle'){focusMode=!focusMode;navOpen=false;syncWorkspaceControls();syncNavigation();return}
 if(action==='header-details'){headerOpen=!headerOpen;syncWorkspaceControls();return}
 if(action==='notice-toggle'){noticesOpen=!noticesOpen;syncWorkspaceControls();syncNavigation();return}
 if(action==='welcome-back'){appBack();return}
 if(action==='confirm-lineup-review'){if(!validLineup()){toast('Select an eligible starting XI first.');return}updateChecklist(career,managerItems());setChecklistChecked(career,'lineup',true);save();render();toast('Starting XI review confirmed.');return}
 if(action==='close-workspace'){if(career.ui.ownerWelcome?.returnTo){appBack();return}careerPanelOpen=false;focusMode=false;navOpen=false;instructionPlayer=null;document.querySelector('.player-panel')?.remove();syncCareerPanelVisibility();syncNavigation();return}
 if(action==='open-guide'){careerPanelOpen=true;section='settings';sub='lineup';render();const guide=document.querySelector('.getting-started');if(guide){guide.open=true;guide.scrollIntoView({block:'nearest'})}return}
 if(action==='title-options'){titleOptionsOpen=true;render();return}
 if(action==='close-title-options'){titleOptionsOpen=false;render();return}
 if(action==='news-player'){const id=el.dataset.player;if(owner(id)!==career.clubId){browsedClub=owner(id);scoutedPlayer=id;render();return}careerPanelOpen=true;section='squad';sub='squad-list';instructionPlayer=id;instructionAnchorType='squad-table-row';render();const row=root.querySelector(`.squad-table-row[data-player="${id}"]`);row?.scrollIntoView({block:'nearest'});positionPlayerPanel();return}
 if(action==='news-report'){const date=el.dataset.date,index=clubFixtures().findIndex(f=>f.date===date);if(index>=0&&career.reports.some(r=>r.date===date)){reportIndex=index;archivedReport=null;render();return}const old=career.archives.flatMap(a=>a.reports).find(r=>r.date===date);if(old){archivedReport=old;reportIndex=null;render()}else toast('Report is not available.');return}
 if(action==='news-review'){openNewsTarget(el.dataset.target);return}
 if(action==='notification'){noticesOpen=false;openNotification(el.dataset.group);syncWorkspaceControls();return}
 if(action==='backup-export'){exportCareer();return}
 if(action==='backup-previous'){exportCareer(true);return}
 if(action==='backup-import'){root.querySelector('[data-career-import]').click();return}
 if(action==='backup-cancel'){pendingRestore=null;render();return}
 if(action==='backup-confirm'){restoreCareer();return}
 if(action==='notification-dismiss'){const n=notificationGroups().find(x=>x.group===el.dataset.group);if(n){career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];save();const stack=document.querySelector('.notification-stack');stack.outerHTML=notificationStack();syncWorkspaceControls();frameCareerScene();}return}
 if(action==='notifications-more'){notificationsExpanded=!notificationsExpanded;document.querySelector('.notification-stack').outerHTML=notificationStack();frameCareerScene();return}
 if(action==='match-return'){returnToMatch();return}
 if(action==='match-menu'){if(!save()){toast(saveWarning||'Could not save the match.');return}matchExitOpen=false;view='title';render();return}
 if(action==='browse-club'){if(!club(el.dataset.club))return;clubReturnFixture=opponentOpen;opponentOpen=false;browsedClub=el.dataset.club;scoutedPlayer=null;render();return}
 if(action==='close-club'){closeClubBrowser();return}
 if(action==='scout-player'){scoutedPlayer=scoutedPlayer===el.dataset.player?null:el.dataset.player;const report=el.closest('[data-scout-team]'),panel=report?.querySelector('[data-club-detail]');if(panel){panel.innerHTML=scoutPlayerProfile(scoutedPlayer,report.dataset.scoutTeam);if(scoutedPlayer)panel.scrollIntoView({block:'nearest'});}syncNavigation();return}
 if(action==='scouting-invest'){const level=career.scoutingFunding||0,price=scoutingPrice(level);if(level>=3||career.balance<price)return;career.balance-=price;career.scoutingFunding=level+1;career.news.push({date:career.date,text:`Scouting increased to ${SCOUT_LEVELS[level+1].name}. Funding lasts until the end of this season.`});save();render();return}
 if(action==='promote-youth'){const error=promoteProspect(career,source,el.dataset.id);if(error)toast(error);else{save();render();toast('Promoted to the first-team squad.')}}
 else if(action==='open-youth'){careerPanelOpen=true;section='squad';sub='youth';render()}
 else if(action==='open-development'){careerPanelOpen=true;section='squad';sub='development';render()}
 else if(action==='open-conversations'){careerPanelOpen=true;section='squad';sub='conversations';render()}
 else if(action==='review-investment'){if(match)return;fundingReview=el.dataset.kind;render()}
 else if(action==='close-investment'){fundingReview=null;render()}
 else if(action==='confirm-investment'){if(match||!fundingReview)return;const result=investInClub(career,source,fundingReview);if(result.error){toast(result.error);return}fundingReview=null;outcomeCard={title:result.quote.title+' work scheduled',rows:[['On completion',result.quote.target.toFixed(1)+'★'],['Completion',result.quote.completion],['One-off cost',fmtMoney(result.quote.cost)],['Remaining balance',fmtMoney(career.balance)]],note:'Benefits develop through future training or youth intake. No additional weekly charge.'};save();render()}
 
 else if(action==='conversation-reply'){const conversation=career.conversations.find(c=>c.key===el.dataset.key&&c.status==='new');if(!conversation)return;conversation.status=el.dataset.reply;if(conversation.type==='position'&&conversation.status==='agree'){career.players[conversation.id].positionTrial=conversation.position;career.players[conversation.id].trialMinutes=0;career.players[conversation.id].trialStartMinutes=0;career.players[conversation.id].reason='Pleased to have a trial in '+conversation.position+'.'}career.news.push({date:career.date,kind:'conversation',text:player(conversation.id).name+': '+(conversation.status==='agree'?'positional trial agreed.':conversation.status==='decline'?'positional request declined for now.':'retirement plans acknowledged.')});save();render()}
 else if(action==='register-senior'){if(playerState(el.dataset.id).academyOnly){toast('Use Call up from the youth squad.');return;}const p=player(el.dataset.id);if(!p||!career.players[p.id].unregistered)return;if(!canRegister(career,source,p)){toast('Free an appropriate squad place first, for example by arranging a loan.');return}career.players[p.id].unregistered=false;save();render()}
 else if(action==='new-season'||action==='season-summary'){settleOtherFixtures();if(!seasonReady(career)||nextFixture()||match||postMatchTable){toast('Complete all divisions, playoffs and cup competitions first. Advance time from Home.');return}openSeasonReview(career.season)}
 else if(action==='open-season-review'){openSeasonReview(Number(el.dataset.season)||career.season)}
 else if(action==='season-review-close'){career.ui.seasonReview.open=false;save();render()}
 else if(action==='season-review-continue'){if(career.ui.seasonReview?.open&&career.ui.seasonReview.season===career.season){if(!showContractPrompt(true))beginNextSeason()}}
 else if(action==='archived-report'){archivedReport=career.archives[Number(el.dataset.season)]?.reports[Number(el.dataset.report)];render()}
 else if(action==='new-game'){setup={division:'premier',clubId:'C01',site:'aberdeen',names:{},colour:null,managementMode:'streamlined'};view='setup';render()}
 else if(action==='continue'){if(load()){if(!career.employment?.dismissal)prepareScoutingReport();save();view='career';render()}else toast('Could not resume this career. You can restore a compatible backup from Options.');}
 else if(action==='check-update')checkForUpdates();
 else if(action==='load-update'&&availableVersion){const url=new URL(location.href);url.searchParams.set('update',availableVersion);url.searchParams.set('t',Date.now());location.assign(url.href)}
 else if(action==='back-title'||action==='menu'){opponentOpen=false;browsedClub=null;scoutedPlayer=null;instructionPlayer=null;view='title';render()}
 else if(action==='opponent'){opponentOpen=true;fixtureCursor=null;render()}
 else if(action==='close-opponent'){opponentOpen=false;render()}
 else if(action==='fixture-step'){const at=clubFixtures().findIndex(f=>f.homeGoals===null);fixtureCursor=Math.max(0,Math.min(clubFixtures().length-1,(fixtureCursor??(at<0?clubFixtures().length-1:at))+Number(el.dataset.step)));render()}
 else if(action==='calendar-month'){calendarMonth=shiftMonth(calendarMonth||career.date.slice(0,7),Number(el.dataset.delta));calendarDay=calendarMonth+'-01';render()}
 else if(action==='calendar-today'){calendarDay=career.date;calendarMonth=career.date.slice(0,7);render()}
 else if(action==='calendar-day'){calendarDay=el.dataset.date;calendarMonth=calendarDay.slice(0,7);render()}
 else if(action==='calendar-fixture'){fixtureCursor=Number(el.dataset.index);if(clubFixtures()[fixtureCursor].homeGoals!==null)reportIndex=fixtureCursor;else opponentOpen=true;render()}
 else if(action==='open-report'){reportIndex=Number(el.dataset.index);opponentOpen=false;render()}
 else if(action==='close-history'){reportIndex=null;archivedReport=null;render()}
 else if(action==='change-country'){setup.country=null;render()}
 else if(action==='setup-country'){setup.country=el.dataset.country==='scotland'?'scotland':'england';setup.division=setup.country==='scotland'?'scot-premier':'premier';setup.clubId=setupClubsAlphabetically()[0].id;render()}
 else if(action==='setup-division'){setup.division=el.dataset.division;setup.clubId=setupClubsAlphabetically()[0].id;render()}
 else if(action==='browse-division'){browsedDivision=el.dataset.division;render()}
 else if(action==='choose-club'){setup.clubId=el.dataset.id;setup.colour=null;if(!availableSites(club(setup.clubId)).some(x=>x[0]===setup.site))setup.site='aberdeen';render()}
 else if(action==='rename-all'){setup.showNames=!setup.showNames;render()}
 else if(action==='site'){if(availableSites(club(setup.clubId)).some(x=>x[0]===el.dataset.site))setup.site=el.dataset.site;render()}
 else if(action==='start-season')newCareer();
 else if(action==='section'){navOpen=false;noticesOpen=false;toggleCareerPanel(el.dataset.section);syncWorkspaceControls()}
 else if(action==='save-stadium-blueprint'){if(!editing)return;saveStadiumBlueprint(career,editing);save();render();toast('Blueprint saved. No construction started.');}
 else if(action==='restore-stadium-blueprint'){const draft=restoreStadiumBlueprint(career);if(!draft)return;editing=draft;stadiumBuildReview=false;save();render();}
 else if(action==='clear-stadium-blueprint'){delete career.stadiumBlueprint;save();render();}
 else if(action==='choose-stadium-phase'){if(!editing||career.construction?.length)return;const phase=stadiumPhases(career,myClub(),editing).phases.find(p=>p.id===el.dataset.phase);if(!phase)return;saveStadiumBlueprint(career,editing);editing=phase.draft;stadiumBuildReview=true;save();render();}
 else if(action==='resume-stadium-blueprint'||action==='open-designer'){
  const draft=action==='resume-stadium-blueprint'?restoreStadiumBlueprint(career):normaliseLayout(career.stadium,myClub());
  if(!draft)return;
  careerPanelOpen=true;section='facilities';navOpen=false;noticesOpen=false;stadiumVisual='preview';stadiumAdvanced=false;stadiumBuildReview=false;blueprintScrollLeft=0;stadiumSectionPickerOpen=false;editing=draft;selectedStands=new Set([selectedStand]);sub='designer';render()}
 else if(action==='select-stand'){selectedStand=el.dataset.id;selectedStands=new Set([selectedStand]);render()}
 else if(action==='toggle-stand'){const id=el.dataset.id;if(selectedStands.has(id)){selectedStands.delete(id)}else selectedStands.add(id);selectedStand=selectedStands.has(id)?id:[...selectedStands][0]||'N4';render()}
 else if(action==='select-scope'){const key=el.dataset.scope;selectedStands=new Set(SECTIONS.filter(s=>key==='all'||key==='corners'&&s.corner||s.side===key).map(s=>s.id));selectedStand=[...selectedStands][0];render()}
 else if(action==='cancel-stadium'){stadiumBuildReview=false;editing=null;sub='lineup';render()}
 else if(action==='commit-stadium'){if(!editing)return;document.querySelector('.toast')?.remove();stadiumBuildReview=true;render();return;}
 else if(action==='confirm-stadium-build'){if(!editing||!stadiumBuildReview)return;const newCap=capacity(editing,myClub());if(newCap<Math.min(10000,myClub().capacity)||newCap>siteLimit(career.site)){toast('Check the proposed capacity first.');return}const error=startConstruction(career,myClub(),editing);if(error){toast(error);return}stadiumBuildReview=false;editing=null;sub='lineup';save();render();toast('Stadium work scheduled. Affected sections are closed until completion.')}

 else if(action==='sub'){sub=el.dataset.sub;instructionPlayer=null;render()}
 else if(action==='open-offers'){careerPanelOpen=true;section='squad';sub='transfers';render()}
 else if(action==='reset-transfer-filters'){
  transferFilters=blankTransferFilters();transferLimit=50;
  const panel=el.closest('.league-search');
  if(!panel){render();return}
  for(const field of panel.querySelectorAll('[data-transfer-filter]')){
   const value=transferFilters[field.dataset.transferFilter];
   if(field.type==='checkbox')field.checked=!!value;else field.value=value;
  }
  panel.querySelector('.market-extra').open=false;
  refreshTransferResults();
  panel.querySelector('[data-transfer-filter="name"]').scrollIntoView({block:'nearest'});
 }
 else if(action==='more-transfer-results'){transferLimit+=50;refreshTransferResults()}
 else if(action==='list-player'){const id=el.dataset.id;if(career.transferList.includes(id))career.transferList=career.transferList.filter(x=>x!==id);else{career.transferList.push(id);career.players[id].request=null}save();render()}
 else if(action==='player-instructions'||action==='player-happiness'||action==='focus-player'){if(!instructionPlayer)playerReturnRoute={section,sub};instructionPlayer=el.dataset.player;instructionAnchorType=el.closest?.('.stats-player-row')?'stats-player-row':el.closest?.('.squad-table-row')?'squad-table-row':el.closest?.('.live-player-card')?'live-player-card':el.closest?.('.profile-row')?'profile-row':el.closest?.('.player-card')?'player-card':'shirt-slot';if(!match){section='squad';if(!['profiles','squad-list','statistics'].includes(sub))sub='lineup'}render()}
 else if(action==='close-player-panel'){closePlayerDetails()}
 else if(action==='offer-loan'){loanReviewPlayer=el.dataset.player;render();}
 else if(action==='lineup-view'){career.ui??={};career.ui.lineupView=el.dataset.view==='table'?'table':'shirts';save();render()}
 else if(action==='squad-filter'){squadFilter=el.dataset.filter;render()}
 else if(action==='squad-sort'){squadDescending=el.dataset.sort==='position'?false:squadSort===el.dataset.sort?!squadDescending:el.dataset.sort!=='name';squadSort=el.dataset.sort;render()}
 else if(action==='stats-competition'){career.ui??={};career.ui.statsCompetition=el.dataset.competition;save();render()}
 else if(action==='stats-scope'){statsScope=el.dataset.scope;render()}
 else if(action==='stats-sort'){statsDescending=statsSort===el.dataset.sort?!statsDescending:true;statsSort=el.dataset.sort;render()}
 else if(action==='inquire'){const p=player(el.dataset.id);toast(`${clubName(owner(p.id))} value ${p.name} around ${fmtMoney(transferValue(p))}.`)}
 else if(action==='bid'){transferReview={id:el.dataset.id,clubId:owner(el.dataset.id),incoming:true,fee:estimatedBid(player(el.dataset.id),career),role:el.dataset.role,bid:true};render()}
 else if(action==='retain-player'){retainPlayer(transferReview)}
 else if(action==='review-offer'){transferReview=career.offers.find(o=>o.id===el.dataset.id&&o.clubId===el.dataset.club&&['new','counter'].includes(o.status))||null;render()}
 else if(action==='close-transfer-review'){transferReview=null;render()}
 else if(action==='submit-bid'){const p=player(el.dataset.id),o=transferReview;if(!validIncomingQuote(o,p)){toast('Agree personal terms before confirming a signing.');return;}const terms=o.personalTerms,fee=estimatedBid(p,career),stance=sellingPosition(p);if(stance.blocked){toast(stance.reason);return;}if(owner(p.id)!==o.clubId||career.loans[p.id]){toast('The player is no longer available on these terms.');return;}if(career.balance<fee||!canRegister(career,source,p)){toast('Check the transfer fee and an available squad place.');return;}transferReview=null;if(stance.multiplier>1){const requested=Math.round(fee*stance.multiplier/10000)*10000;let offer=career.offers.find(x=>x.id===p.id&&x.incoming&&x.status==='counter');if(!offer){offer={id:p.id,clubId:owner(p.id),fee:requested,status:'counter',incoming:true};career.offers.push(offer);}else offer.fee=requested;offer.personalTerms=terms;career.news.push({date:career.date,kind:'offer',playerId:p.id,clubId:career.clubId,text:`${clubName(owner(p.id))}: ${stance.reason} Asking ${fmtMoney(requested)} for ${p.name}.`});transferReview=offer;save();render();}else resolveTransfer(p.id,career.clubId,fee,terms);}
 else if(['accept-offer','counter-offer','reject-offer'].includes(action)){const id=el.dataset.id,clubId=el.dataset.club,o=career.offers.find(x=>x.id===id&&x.clubId===clubId&&(x.status==='new'||x.status==='counter'));if(!o)return;if(action==='accept-offer'&&(o.incoming||o.pull||career.offers.some(x=>x!==o&&x.id===id&&x.status==='new'))&&!el.dataset.confirm&&transferReview!==o){transferReview=o;render();return}if(action==='reject-offer'){transferReview=null;declineBid(career,source,o);save();render();return}if(action==='counter-offer'){if(o.incoming){toast('The selling club is waiting on your decision.');return}const fee=Number(root.querySelector('[data-counter-fee]')?.value||Math.round(o.fee*1.2/10000)*10000);if(!Number.isFinite(fee)||fee<o.fee){toast('Enter a counter-offer at least as high as the current offer.');return}o.fee=Math.round(fee/1000)*1000;transferReview=null;o.counterSent=career.date;o.status='pending';save();render();toast(`Counter sent · ${fmtMoney(o.fee)}. Check Transfers on ${fmtDate(addDays(career.date,1))}.`);return}if(o.incoming){if(!validIncomingQuote(transferReview,player(id))){toast('Agree personal terms before confirming a signing.');return;}const terms=transferReview.personalTerms;if(owner(id)!==o.clubId){toast('This player has moved clubs. Please make a new enquiry.');return;}const stance=sellingPosition(player(id));if(stance.blocked){toast(stance.reason);return}if(o.fee<stance.askingPrice){o.fee=stance.askingPrice;transferReview=o;save();render();toast('Selling club terms updated. Review the fee before confirming.');return;}if(owner(id)!==o.clubId){toast('This player has moved clubs. Please make a new enquiry.');return}if(career.balance<o.fee){toast('Your club cannot afford that fee.');return}if(!canRegister(career,source,player(id))){toast('All active squad places are occupied.');return}transferReview=null;resolveTransfer(id,career.clubId,o.fee,terms)}else{if(squadPlayers(career.clubId).length<=18){toast('Keep at least 18 players in your squad.');return}transferReview=null;resolveTransfer(id,clubId,o.fee)}}
 else if(action==='medical-invest'){const kind=el.dataset.kind,level=career.medical[kind],cost=(level+1)*(kind==='prevention'?150000:120000);if(!['prevention','recovery'].includes(kind)||level>=3||career.balance<cost)return;career.balance-=cost;career.medical[kind]++;career.news.push({date:career.date,action:'finances',text:`Medical ${kind} funded to level ${career.medical[kind]} for ${fmtMoney(cost)}.`});outcomeCard={title:kind==='prevention'?'Injury prevention improved':'Recovery support improved',rows:[['New level',career.medical[kind]+'/3'],['One-off cost',fmtMoney(cost)],['Remaining balance',fmtMoney(career.balance)]],note:'The benefit applies to future injury handling.'};save();render()}
 else if(action==='toggle-squad-list'){if(el.dataset.list==='bench')benchExpanded=!benchExpanded;else reservesExpanded=!reservesExpanded;career.ui={...career.ui,benchExpanded,reservesExpanded};save();render()}
 else if(action==='close-table'){postMatchTable=false;section='hub';careerPanelOpen=true;save();render()}
 else if(action==='advance'){if(isStreamlined())streamlinedContinue(career.ui.calendarJourney?.target>career.date?career.ui.calendarJourney.target:null);else advance();}
 else if(action==='selection-preview'){if(match?.phase==='live')return;selectionPreview=el.dataset.scope;render()}
 else if(action==='close-selection'){selectionPreview=null;render()}
 else if(action==='apply-selection'){if(!selectionPreview||match?.phase==='live')return;const a=selectionProposal(selectionPreview);if(!a.valid){toast('Review unavailable players first.');return}career.lineup=a.picks.lineup;career.bench=a.picks.bench;career.formation=a.formation;if(a.plan){career.style=a.plan.style;career.order=a.plan.order}selectionPreview=null;selectedPlayer=null;selectedSlot=null;save();render();toast('Assistant selection applied.')}
 else if(action==='auto-lineup'){if(match?.phase==='live')return;const picks=bestLineup(career.clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench;save();render()}
 else if(action==='auto-subs'){career.bench=pickBalancedBench(squadPlayers(career.clubId).filter(p=>!career.lineup.includes(p.id)),7,career.formation);save();render();toast('Substitutes picked with goalkeeper, defensive, midfield and attacking cover.')}
 else if(action==='formation'){setFormation(el.dataset.value)}
 else if(action==='style'){career.style=el.dataset.value;save();render()}
 else if(action==='order'){career.order=el.dataset.value;save();render()}
 else if(action==='select-player'){const id=el.dataset.player;if(selectedSlot!==null)swapLineup(selectedSlot,id);else if(selectedPlayer&&selectedPlayer!==id&&swapPlayers(selectedPlayer,id)){}else{selectedPlayer=selectedPlayer===id?null:id;selectedSlot=null;syncSelectionUI()}}
 else if(action==='slot'){const at=Number(el.dataset.index);if(selectedPlayer)swapLineup(at,selectedPlayer);else{selectedSlot=selectedSlot===at?null:at;syncSelectionUI()}}
 else if(action==='close-choice'){match=null;if(career.matchday)career.matchday.phase='await-match';career.time='09:00';save();render()}
 else if(action==='choice-back'){match.phase='choice';save();render()}
 else if(action==='watch-match'||action==='watch-commentary'){
  if(!match||match.phase!=='choice'||preparingCareerPitch)return;
  match.watchPitch=action==='watch-match'&&canWatchOnPitch();
  if(isStreamlined())showTeams(el);
  else beginMatch('watch');
 }
 else if(action==='simulate-match')beginMatch('simulate');
 else if(action==='confirm-lineup'){showTeams(el);}
 else if(action==='toggle-assistant'){if(!match||match.phase!=='live')return;match.assistant=!match.assistant;if(!match.assistant){clearTimeout(autoResumeTimer);if(match.paused&&['red','injury'].includes(match.pauseReason))match.pauseReason='manual';else match.paused=true}match.events.push({minute:match.minute,type:'info',text:match.assistant?'Assistant manager now handles substitutions and sending offs.':'You have taken control of match decisions.'});save();render()}
 else if(action==='speed'){match.speed=Number(el.dataset.speed);save();render()}
 else if(action==='pace-up'||action==='pace-down'){match.speed=stepPace(match.speed,action==='pace-up'?1:-1);save();render()}
 else if(action==='match-drawer'){setMatchDrawer(true)}
 else if(action==='subs-done')resumeLiveMatch()
 else if(action==='close-match-drawer'){setMatchDrawer(false)}
 else if(action==='show-lineups'||action==='show-stadium'){match.stadiumView=action==='show-stadium';save();render()}
 else if(action==='half-sub'){selectedPlayer=el.dataset.player;queueSubstitution(Number(el.dataset.index));}
 else if(action==='match-view'){match.stadiumView=!match.stadiumView;save();render()}
 else if(action==='match-inspect'){match.inspectPlayer=el.dataset.player;clearTimeout(autoResumeTimer);match.paused=true;match.pauseReason='manual';save();render()}
 else if(action==='close-match-inspect'){match.inspectPlayer=null;save();render()}
 else if(action==='sim-next')skipMatch('next');
 else if(action==='sim-half')skipMatch('half');
 else if(action==='sim-full')skipMatch('full');
 else if(action==='pause-match'){clearTimeout(autoResumeTimer);match.paused=true;match.pauseReason='manual';save();render()}
 else if(action==='resume-match')resumeLiveMatch()
 else if(action==='finish-sim')skipMatch('full');
 else if(action==='match-bench'){if(!match.bench.includes(el.dataset.player)||!eligible(el.dataset.player))return;selectedPlayer=el.dataset.player;match.subNotice=null;if(match.drawerOpen)refreshSubstitutionPicker();else render()}
 else if(action==='match-replace')queueSubstitution(Number(el.dataset.index));
 else if(action==='close-report'){closeMatchReport()}
});
root.addEventListener('change',event=>{const el=event.target;if(!el.matches('[data-reserve-picker]')||!el.value)return;selectedPlayer=el.value;selectedSlot=null;reservesExpanded=true;career.ui.reservesExpanded=true;save();render();});
root.addEventListener('input',event=>{if(event.target.matches('[data-transfer-filter]'))handleTransferFilter(event.target)});
root.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches('[data-transfer-filter]')){event.preventDefault();refreshTransferResults();}});
root.addEventListener('change',event=>{
 if(event.target.matches('[data-show-dismissed-recommendations]')){career.ui.showDismissedRecommendations=event.target.checked;save();refreshRecommendationPanel();return;}
 if(event.target.matches('[data-management-mode]')){switchManagementMode(event.target.value);return;}
 if(event.target.matches('[data-delegation]')&&isStreamlined()&&!match&&!calendarAdvancing){
  const key=event.target.dataset.delegation,value=event.target.value==='assistant';
  if(!['training','renewals','matchday','lineup'].includes(key))return;
  career.delegation??={};career.delegation[key]=value;
  if(key==='training')career.training.assistant=value;
  save();render();return;
 }
 if(event.target.matches('[data-stream-approach]')){setStreamApproach(event.target.value);save();render();return;}
 if(event.target.matches('[data-stream-position]')){career.ui.streamline.searchPosition=event.target.value;render();return;}
 if(event.target.matches('[data-calendar-prompt-type]')){const type=event.target.dataset.calendarPromptType;if(!CALENDAR_OPTIONAL_PROMPTS[type])return;career.ui.calendarIgnoredPrompts??={};career.ui.calendarIgnoredPrompts[type]=!event.target.checked;save();return;}
 if(event.target.matches('[data-simulation-mode]')){career.ui.calendarSimulationMode=event.target.value;if(event.target.value==='any')career.ui.calendarStopAll=true;save();render();return;}
 if(event.target.matches('[data-simulation-stop]')){career.ui.simulationStops??={};career.ui.simulationStops[event.target.dataset.simulationStop]=event.target.checked;save();return;}
 if(event.target.matches('[data-calendar-stop-all]')){career.ui.calendarStopAll=event.target.checked;save();render();return;}
 if(event.target.matches('[data-sub-incoming]')){selectedPlayer=event.target.value||null;save();render();return;}
 if(event.target.matches('[data-sub-outgoing]')){match.pendingSubIndex=event.target.value===''?null:Number(event.target.value);save();render();return;}
 if(event.target.matches('[data-real-names]')){
  setRealNames(event.target.checked);applyRealNames(source,realNamesEnabled());applyHistoricalManagers(career,realNamesEnabled());
  applyRealNames({players:[],clubs:[WEMBLEY_CLUB,HAMPDEN_CLUB,...menuScenes.map(s=>s.club)]},realNamesEnabled());
  sceneNodeCache.clear();careerPanelNodes.clear();careerSceneKey=null;panelSquads=null;renderTables=null;
  render();return;
 }
 if(event.target.matches('[data-checklist-visible]')){setChecklistVisible(event.target.checked);render();return}
 if(event.target.matches('[data-checklist-tick]')){setChecklistChecked(career,event.target.dataset.checklistTick,event.target.checked);save();render();return}
 if(event.target.matches('[data-training-mode]')){if(TRAINING_MODES.includes(event.target.value)){career.training.mode=event.target.value;save();render()}return}if(event.target.matches('[data-training-assistant]')){career.training.assistant=event.target.checked;if(isStreamlined()){career.delegation??={};career.delegation.training=event.target.checked;}save();render();return}if(event.target.matches('[data-training-position]')){if(!setPositionTraining(career,source,event.target.dataset.trainingPosition,event.target.value)){toast('That positional programme is not available.');return}save();render();return}if(event.target.matches('[data-recruitment-position]')){recruitmentPosition=event.target.value;const target=root.querySelector('.recruitment-panel');if(target){target.outerHTML=recruitmentPanel(true);markRecruitmentViewed()}return}if(event.target.matches('[data-sub-picker]')){sub=event.target.value;instructionPlayer=null;render();return}if(event.target.matches('[data-career-import]')){readCareerFile(event.target);return}
 const el=event.target;
 if(handleAudioChange(el))return;
 if(el.dataset.noticeSetting||el.dataset.noticeSuppress){const kind=el.dataset.noticeSetting||el.dataset.noticeSuppress;const beforeFlow=career?.matchday?.phase,beforeDraw=career?pendingDraw(career)?.round:null;setNotification(kind,el.dataset.noticeSuppress?!el.checked:el.checked);applyPostMatchPreferences();processMutedDraws();save();if(beforeFlow!==career?.matchday?.phase||beforeDraw!==(career?pendingDraw(career)?.round:null)||kind==='post-report'&&match?.phase==='report'){render();return;}const stack=document.querySelector('.notification-stack');if(stack)stack.outerHTML=notificationStack();frameCareerScene();return}
 if(handleTransferFilter(el))return;
 if(el.dataset.hotPlayer){const id=el.dataset.hotPlayer;career.hotList??=[];career.hotList=el.checked?[...new Set([...career.hotList,id])]:career.hotList.filter(x=>x!==id);save();refreshTransferResults();root.querySelectorAll(`[data-hot-player="${id}"]`).forEach(box=>box.checked=career.hotList.includes(id));return}
 if(el.dataset.stadiumField){if(!editing)return;for(const id of selectedStands){editing.sections[id][el.dataset.stadiumField]=el.value;if(editing.sections[id].stand==='empty')editing.sections[id].roof='none'}render()}
 else if(el.dataset.squadFormation!==undefined){setFormation(el.value)}
 else if(el.dataset.squadStyle!==undefined){career.style=el.value;save();render()}
 else if(el.dataset.squadOrder!==undefined){career.order=el.value;save();render()}
 else if(el.dataset.playerOrder){career.players[el.dataset.playerOrder].instruction=el.value;save();render()}
 else if(el.id==='clubRename'){setup.names[setup.clubId]=el.value.trim().slice(0,32)||club(setup.clubId).name;}
 else if(el.dataset.rename){setup.names[el.dataset.rename]=el.value.trim().slice(0,32)||club(el.dataset.rename).name;}
 else if(el.dataset.assistantChoice!==undefined){match.assistant=el.checked;save();render()}
 else if(el.dataset.matchSetting){if(el.dataset.matchSetting==='formation'){setFormation(el.value);return}career[el.dataset.matchSetting]=el.value;save();render()}
});
root.addEventListener('dragstart',event=>{const card=event.target.closest('[data-player]');if(!card?.draggable)return;event.dataTransfer.setData('text/plain',card.dataset.player);const ghost=card.querySelector('.shirt')?.cloneNode(true);if(ghost){ghost.classList.add('drag-preview');document.body.appendChild(ghost);event.dataTransfer.setDragImage(ghost,20,20);setTimeout(()=>ghost.remove(),0)}});
root.addEventListener('dragover',event=>{const slot=event.target.closest('[data-drop-slot],[data-drop-player],[data-live-drop]');if(slot)event.preventDefault();if(dragTarget!==slot){dragTarget?.classList.remove('drop-highlight');dragTarget=slot;dragTarget?.classList.add('drop-highlight')}});
root.addEventListener('dragleave',event=>{if(!event.relatedTarget?.closest?.('[data-drop-slot],[data-drop-player]')){dragTarget?.classList.remove('drop-highlight');dragTarget=null}});
root.addEventListener('dragend',clearTouchDrag);
root.addEventListener('drop',event=>{const slot=event.target.closest('[data-drop-slot],[data-drop-player],[data-live-drop]');dragTarget?.classList.remove('drop-highlight');dragTarget=null;if(!slot)return;event.preventDefault();const id=event.dataTransfer.getData('text/plain');clearTouchDrag();dropPlayerAt(slot,id)});
root.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('.selection-row[role="button"],.shirt-slot[role="button"],.player-card[role="button"],.live-player-card[role="button"],.designer-hit[role="button"]')){event.preventDefault();event.target.click()}});
let dragFrame=0;
function clearTouchDrag(){const pointer=activeDrag?.pointer;activeDrag=null;cancelAnimationFrame(dragFrame);dragFrame=0;dragGhost?.remove();dragGhost=null;dragTarget=null;document.body.classList.remove('shirt-dragging');document.querySelectorAll('.drag-preview,.touch-drag-ghost').forEach(n=>n.remove());document.querySelectorAll('.drop-highlight').forEach(n=>n.classList.remove('drop-highlight'));if(pointer!==undefined&&root.hasPointerCapture?.(pointer))root.releasePointerCapture(pointer)}
function dragHit(){if(!activeDrag)return;const slot=document.elementFromPoint(activeDrag.cx,activeDrag.cy)?.closest('[data-drop-slot],[data-drop-player],[data-live-drop]');if(slot!==dragTarget){dragTarget?.classList.remove('drop-highlight');dragTarget=slot;slot?.classList.add('drop-highlight')}}
function dragScrollChain(start){const chain=[];for(let el=start;el&&el!==document.body;el=el.parentElement)if(el.scrollHeight>el.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowY))chain.push(el);return chain}
function dragVisibleBounds(panel){const r=panel.getBoundingClientRect();let top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);for(let el=panel.parentElement;el&&el!==document.body;el=el.parentElement)if(/auto|scroll|hidden|clip/.test(getComputedStyle(el).overflowY)){const b=el.getBoundingClientRect();top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom)}return {top,bottom}}
function scrollDrag(){if(!activeDrag?.moved)return;const over=document.elementFromPoint(activeDrag.cx,activeDrag.cy),chain=[...new Set([...dragScrollChain(over),...dragScrollChain(activeDrag.panel)])];for(const panel of chain){const {top,bottom}=dragVisibleBounds(panel);if(bottom-top<16)continue;const edge=Math.min(56,(bottom-top)*.22),cy=activeDrag.cy;let delta=cy<top+edge?-Math.min(16,Math.max(2,(top+edge-cy)/3)):cy>bottom-edge?Math.min(16,Math.max(2,(cy-bottom+edge)/3)):0;if(!delta)continue;const old=panel.scrollTop;panel.scrollTop+=delta;if(panel.scrollTop!==old){dragHit();break}}dragFrame=requestAnimationFrame(scrollDrag)}
root.addEventListener('pointerdown',event=>{if(activeDrag)clearTouchDrag();if(event.pointerType==='mouse'||event.target.closest('.slot-tool,.bench-target'))return;const card=event.target.closest('.player-card[data-player],.shirt-slot[data-player],.live-player-card[draggable="true"],.sub-player[draggable="true"],.selection-row[draggable="true"]');if(!card?.dataset.player||!event.target.closest('.shirt'))return;let panel=card.parentElement;while(panel&&!(panel.scrollHeight>panel.clientHeight+8&&/(auto|scroll)/.test(getComputedStyle(panel).overflowY)))panel=panel.parentElement;activeDrag={id:card.dataset.player,x:event.clientX,y:event.clientY,cx:event.clientX,cy:event.clientY,pointer:event.pointerId,panel,moved:false,handle:!!event.target.closest('.shirt')};});
document.addEventListener('pointermove',event=>{if(!activeDrag||event.pointerId!==activeDrag.pointer)return;activeDrag.cx=event.clientX;activeDrag.cy=event.clientY;if(!activeDrag.moved&&Math.hypot(event.clientX-activeDrag.x,event.clientY-activeDrag.y)<9)return;if(!activeDrag.moved&&!activeDrag.handle&&Math.abs(event.clientY-activeDrag.y)>Math.abs(event.clientX-activeDrag.x)*1.5){clearTouchDrag();return}event.preventDefault();if(!activeDrag.moved){activeDrag.moved=true;try{root.setPointerCapture(event.pointerId)}catch{}document.body.classList.add('shirt-dragging');dragGhost=document.createElement('div');dragGhost.className='touch-drag-ghost';dragGhost.innerHTML=shirt(player(activeDrag.id));document.body.appendChild(dragGhost);dragFrame=requestAnimationFrame(scrollDrag)}dragGhost.style.left=event.clientX+'px';dragGhost.style.top=event.clientY+'px';dragHit();},{passive:false});
function dropPlayerAt(slot,id){if(!slot)return;if(slot.dataset.liveDrop!==undefined){if(!match?.bench.includes(id))return;selectedPlayer=id;queueSubstitution(Number(slot.dataset.liveDrop))}else if(!match||match.phase!=='live'){if(slot.dataset.dropSlot!==undefined)swapLineup(Number(slot.dataset.dropSlot),id);else swapPlayers(id,slot.dataset.dropPlayer)}}
document.addEventListener('pointerup',event=>{if(!activeDrag||event.pointerId!==activeDrag.pointer)return;dragHit();const slot=dragTarget,id=activeDrag.id,moved=activeDrag.moved;clearTouchDrag();if(moved){suppressDragClick=true;setTimeout(()=>suppressDragClick=false,250);dropPlayerAt(slot,id)}});
document.addEventListener('pointercancel',event=>{if(activeDrag?.pointer===event.pointerId)clearTouchDrag()});document.addEventListener('lostpointercapture',event=>{if(event.target===root&&activeDrag?.pointer===event.pointerId&&!root.hasPointerCapture(event.pointerId))clearTouchDrag()});
window.addEventListener('blur',clearTouchDrag);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTouchDrag()});

function notificationGroups(){
 if(!career)return [];const read=new Set(career.noticeRead||[]),groups=new Map();
 const add=(group,key,label,target,id)=>{if(read.has(key)||!notifyEnabled(group))return;let item=groups.get(group);if(!item)groups.set(group,item={group,label,target,id,keys:[]});item.keys.push(key)};
 for(const n of career.news||[])if(isCup(n.action)&&n.important)add(n.action,'cup-news:'+career.news.indexOf(n),cupName(n.action)+(n.kind==='cup-draw'?' draw':' update'),n.action);
 for(const n of career.news||[])if(['club-story','stadium-booking'].includes(n.kind))add('club-life','life-news:'+career.news.indexOf(n),'Club life & stadium events','club-life');
 for(const f of career.friendlyInvitations||[])if(f.status==='offered'&&f.date>=career.date)add('friendlies',f.id,'Pre-season invitations','friendlies');
 for(const o of career.offers||[])if(['new','counter'].includes(o.status))add('offers',`offer:${o.id}:${o.clubId}:${o.fee}:${o.status}`,'Transfer offer','transfers',o.id);
 for(const c of career.conversations||[])if(c.status==='new')add('requests','conversation:'+c.key,'Player request','conversations',c.id);
 for(const p of squadPlayers(career.clubId)){const state=career.players[p.id];if(state.injuryDays>0){const at=career.news.findLastIndex(n=>n.text.includes(p.name)&&/knock|injur|strain|sprain|ligament/i.test(n.text));add('injuries',`injury:${p.id}:${state.injuryType}:${at}`,'Injury update','profiles',p.id)}if(state.suspensionMatches>0){const at=career.news.findLastIndex(n=>n.text.includes(p.name)&&/Suspended/.test(n.text));add('suspensions',`suspension:${p.id}:${at}`,'Suspension update','lineup',p.id)}if(state.request){const at=career.news.findLastIndex(n=>n.text.includes(p.name)&&/loan|transfer/i.test(n.text));add('roles',`request:${p.id}:${state.request}:${at}`,'Squad request','lineup',p.id)}}
 (career.news||[]).forEach((n,i)=>{const key='news:'+i+':'+n.date;if(['club-milestone','former-player'].includes(n.kind))add('club-history',key,'Club history & former players','club-history');if(n.kind==='milestone')add('milestones',key,'Player milestones','development',n.playerId);if(n.kind==='season-summary'&&n.season===career.seasonReviews?.at(-1)?.season)add('season-summary',key,'Season review ready','season-summary',n.season);if(n.important&&['board','supporters','season-review'].includes(n.kind))add(n.action==='finances'?'board-finances':n.kind,key,n.kind==='season-review'?'League and board review':n.kind==='supporters'?'Supporter concern':'Board update',n.action==='finances'?'board-finances':'expectations');if(['contracts','coverage'].includes(n.kind)&&(n.kind==='contracts'?squadPlayers(career.clubId).some(p=>contractStatus(career,p).expiring):squadCover(career,squadPlayers(career.clubId),slotsFor(career.formation)).filled<11)&&i===career.news.findLastIndex(x=>x.kind===n.kind))add(n.kind,key,n.kind==='contracts'?'Contract review':'Squad cover warning',n.kind);if(n.kind==='wages'&&i===career.news.findLastIndex(x=>x.kind==='wages'))add('wages',key,`Weekly wages: ${fmtMoney(n.amount)} · ${fmtDate(n.date)} · Balance ${fmtMoney(n.balance)}`,'finances');if(n.kind==='scouting'&&n.fixtureDate===nextFixture()?.date)add('scouting',key,'Opponent scouting report','scouting',n.clubId);if(['development','youth','stadium','training'].includes(n.kind)&&(n.kind!=='training'||i===career.news.findLastIndex(x=>x.kind==='training')))add(n.kind,key,n.kind==='stadium'?'Stadium update':n.kind==='youth'?'Youth report':n.kind==='training'?'Training report':'Development report',n.kind==='stadium'?'facilities':n.kind);});
 const priority={'league-cup':1,'club-life':2,offers:0,injuries:1,suspensions:1,'board-finances':1,'season-review':1,'season-summary':0,requests:2,roles:2,board:2,supporters:2,stadium:3,development:4,youth:5,scouting:6,wages:7};return [...groups.values()].sort((a,b)=>(priority[a.group]??5)-(priority[b.group]??5));
}
function notificationStack(){return '';}
function openNotification(group){const n=notificationGroups().find(x=>x.group===group);if(!n)return;if(n.target==='club-history'){career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];careerPanelOpen=true;section='organiser';sub='club-history';save();render();return}if(n.target==='season-summary'){career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];openSeasonReview(n.id);return}if(isCup(n.target)){career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];careerPanelOpen=true;section='organiser';sub=n.target;cupSelectedRound=null;save();render();return}if(n.target==='club-life'){markClubLifeRead();careerPanelOpen=true;section='organiser';sub='events';save();render();return}if(['expectations','board-finances','contracts','coverage'].includes(n.target)){career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];save();openNewsTarget(n.target==='board-finances'?'finances':n.target);return}if(n.target==='friendlies'){careerPanelOpen=true;section='hub';career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];save();render();return;}if(n.target==='scouting'){career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];browsedClub=n.id;scoutedPlayer=null;clubReturnFixture=false;save();render();return;}career.noticeRead=[...new Set([...(career.noticeRead||[]),...n.keys])];careerPanelOpen=true;section=['facilities','finances'].includes(n.target)?n.target:'squad';sub=['facilities','finances'].includes(n.target)?'lineup':n.target;instructionPlayer=null;if(n.id)selectedPlayer=n.id;if(n.target==='lineup'&&n.id){instructionPlayer=n.id;instructionAnchorType='shirt-slot'}save();render();const row=n.id?document.querySelector(`[data-action="accept-offer"][data-id="${n.id}"]`):null;row?.scrollIntoView({block:'center'});}
let historyMoving=false;
function baseNavigationDepth(){if(streamDecisionOpen||streamBudgetOpen)return 3;if(view==='career'&&career?.ui?.seasonReview?.open&&!match)return 3;if(view==='career'&&career?.ui?.ownerWelcome?.open&&!match)return 3;if(navOpen||noticesOpen)return (careerPanelOpen?2:1)+1;if(pendingRestore)return view==='title'?2:4;if(view==='title')return titleOptionsOpen?1:0;if(view==='mode'||view==='setup')return 1;if(matchExitOpen)return 3;if(match?.phase==='live'&&(match.inspectPlayer||match.drawerOpen))return match.inspectPlayer&&match.drawerOpen?4:3;if(match||postMatchTable||career.matchday||pendingDraw(career))return 2;let depth=careerPanelOpen?2:1;if(careerPanelOpen&&!['lineup','table'].includes(sub))depth++;if((renewalPlayer&&careerPanelOpen&&section==='finances'&&sub==='contracts')||transferReview||fundingReview||selectionPreview||selectedSlot!==null||instructionPlayer||opponentOpen||reportIndex!==null||archivedReport||browsedClub)depth++;if(scoutedPlayer)depth++;if(focusMode&&careerPanelOpen&&!match)depth++;return depth;}
function navigationDepth(){return baseNavigationDepth()+(comparisonPlayer?1:0)+(loanReportPlayer?1:0);}
function syncNavigation(){if(historyMoving)return;const depth=navigationDepth(),current=history.state?.clublineDepth??0;if(depth<current){historyMoving=true;history.go(depth-current);return}for(let i=current+1;i<=depth;i++)history.pushState({clublineDepth:i},'');history.replaceState({clublineDepth:depth},'');}
function syncMatchExit(){document.querySelector('.match-exit-overlay')?.remove();if(!matchExitOpen||view!=='career')return;root.insertAdjacentHTML('beforeend',`<div class="overlay match-exit-overlay" role="dialog" aria-modal="true" aria-label="Leave match"><div class="modal"><h2>Match paused</h2><p>Your match will be saved if you return to the main menu.</p><div class="modal-actions"><button class="btn primary" data-action="match-return">Return to match</button><button class="btn" data-action="match-menu">Main menu</button></div></div></div>`);}
function pitchNavigation(){return root.querySelector('[data-career-pitch]')?.contentWindow?.clublinePitchNavigation;}
function returnToMatch(){matchExitOpen=false;
 if(match?.pitch){
  pitchNavigation()?.resume(matchReturnState?.pitchPlayback);
  matchReturnState=null;
  render();
  return;
 }if(match?.phase==='live'){match.paused=matchReturnState?.paused||false;match.pauseReason=matchReturnState?.reason||'manual';}save();render();}
function appBack(){if(root.querySelector('.deal-overlay')){if(contractPrompt?.finalCheck){contractPrompt=null;root.querySelector('.deal-overlay').remove();}else respondToDeals(false);return;}if(view==='career'&&career?.employment?.dismissal){save();view='title';render();return;}if(calendarAdvanceTarget){calendarAdvanceTarget=null;render();return;}
 if(loanReportPlayer){loanReportPlayer=null;render();return;}
 if(comparisonPlayer){comparisonPlayer=null;renderComparisonOverlay();return;}
 if(boardReviewOpen){boardReviewOpen=null;render();return;}

 if(streamDecisionOpen){streamDecisionOpen=null;render();return;}if(streamBudgetOpen){streamBudgetOpen=false;render();return;}if(view==='mode'){view='title';render();return;}
 if(outcomeCard){outcomeCard=null;render();return;}
 if(view==='career'&&career?.ui?.seasonReview?.open&&!match){career.ui.seasonReview.open=false;save();render();return}
 if(view==='career'&&!match&&career.matchday&&career.matchday.phase!=='await-match'){continueMatchday();return}
 if(view==='career'&&!isStreamlined()&&!match&&!career.matchday&&pendingDraw(career)&&drawFlowOpen&&!career.ui.ownerWelcome?.open&&!career.ui.ownerWelcome?.returnTo){finishDrawEvent();return}
 if(view==='career'&&career?.ui?.ownerWelcome?.open&&!match){if(career.ui.ownerWelcome.stage==='briefing'){career.ui.ownerWelcome.stage='letter';save();render();return;}career.ui.ownerWelcome.open=false;career.ui.ownerWelcome.returnTo=false;careerPanelOpen=false;save();render();return}
 if(navOpen||noticesOpen){navOpen=false;noticesOpen=false;syncWorkspaceControls();syncNavigation();return}
 if(pendingRestore){pendingRestore=null;render();return}
 if(renewalPlayer&&careerPanelOpen&&section==='finances'&&sub==='contracts'){renewalPlayer=null;render();return}
 if(selectedSlot!==null){selectedSlot=null;selectedPlayer=null;syncSelectionUI();return}
 if(selectionPreview){selectionPreview=null;render();return}
 if(fundingReview){fundingReview=null;render();return}
 if(transferReview){transferReview=null;render();return}
 if(titleOptionsOpen){titleOptionsOpen=false;render();return}
 if(scoutedPlayer){scoutedPlayer=null;const panel=document.querySelector('[data-club-detail]');if(panel)panel.innerHTML='';syncNavigation();return}
 if(browsedClub){closeClubBrowser();return}
 if(matchExitOpen){returnToMatch();return}
 if(view==='career'&&match?.phase==='live'&&match.pitch){
  matchReturnState={pitchPlayback:pitchNavigation()?.pause()};
  matchExitOpen=true;
  render();
  return;
 }
 if(match?.phase==='live'&&match.inspectPlayer){match.inspectPlayer=null;save();render();return}
 if(match?.phase==='live'&&match.drawerOpen){setMatchDrawer(false);return}
 if(instructionPlayer){closePlayerDetails();return}
 if(reportIndex!==null||archivedReport){reportIndex=null;archivedReport=null;render();return}
 if(opponentOpen){opponentOpen=false;render();return}
 if(view==='career'&&match){if(match.phase==='live'){matchReturnState={paused:match.paused&&!['goal','yellow'].includes(match.pauseReason),reason:match.pauseReason};clearTimeout(autoResumeTimer);match.paused=true;match.pauseReason='manual';matchExitOpen=true;save();render();return}if(match.phase==='report'){closeMatchReport();return}if(match.phase==='confirm'){match.phase='choice';render();return}match=null;if(career.matchday)career.matchday.phase='await-match';career.time='09:00';save();render();return}
 if(view==='career'&&!match&&career.ui.ownerWelcome?.returnTo){career.ui.ownerWelcome.returnTo=false;career.ui.ownerWelcome.open=true;careerPanelOpen=false;navOpen=false;noticesOpen=false;save();render();return}
 if(postMatchTable){postMatchTable=false;section='hub';careerPanelOpen=true;render();return}
 if(focusMode&&careerPanelOpen&&!match){focusMode=false;syncWorkspaceControls();syncNavigation();return}
 if(view==='career'&&careerPanelOpen){const group=navigationGroup();if(group==='club'&&section!=='club'){openRoute('club');return;}if(group==='inbox'&&section!=='inbox'){openRoute('inbox');return;}if(section==='organiser'&&sub!=='overview'){openRoute('organiser','overview');return;}if(section==='squad'&&sub!=='lineup'){openRoute('squad','lineup');return;}careerPanelOpen=false;render();return}
 if(view!=='title'){view='title';render();}
}
history.replaceState({clublineDepth:0},'');
window.addEventListener('popstate',event=>{if(!historyMoving&&view==='title'&&!titleOptionsOpen&&event.state?.clublineDepth!=null){history.back();return}if(historyMoving){historyMoving=false;history.replaceState({clublineDepth:navigationDepth()},'');return}appBack();});

render();

if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=1.99.0').then(reg=>reg.update()).catch(()=>{}));

function cashForecastMarkup(payroll=weeklyWages(),balance=career.balance){
 const q=cashOutlook(career,myClub(),payroll,{balance});
 return `<div class="detail-row"><span>Weekly balance change before match income</span><b>${fmtMoney(q.net)}</b></div><div class="detail-row"><span>Four-week balance before match income</span><b class="${q.forecast<0?'status-red':''}">${fmtMoney(q.forecast)}</b></div><p class="compact-note">Includes wages, club running costs, facility upkeep and current-division commercial income. Excludes match receipts, prizes, future deals and other spending. ${q.balance<0?'The club is already below zero.':q.weeksCovered===null?'Regular commercial income covers these weekly bills at current rates.':`${q.weeksCovered} full weekly bills covered at current rates before further income.`}</p>`;
}
function financeOutlook(){
 const weekly=weeklyWages(),next=new Date(career.date+'T12:00:00Z');next.setUTCDate(next.getUTCDate()+((8-next.getUTCDay())%7||7));
 const commercial=commercialIncome(career,myClub());
 const wageBills=(career.news||[]).filter(n=>['wages','offseason-finance'].includes(n.kind)),home=career.reports.filter(r=>r.home),revenue=home.reduce((n,r)=>n+(r.tickets||0)+(r.concessions||0)+(r.shop||0),0),costs=home.reduce((n,r)=>n+(r.operating||0),0);
 return `<div class="detail-row"><span>Home gross revenue · season</span><b>${fmtMoney(revenue)}</b></div><div class="detail-row"><span>Home operating costs · season</span><b>${fmtMoney(costs)}</b></div><h3>Payroll and outlook</h3>${cashForecastMarkup(weekly)}<p class="compact-note">Cash is available club money, not club wealth or annual turnover. Transfer guidance retains four weekly payrolls; running costs and future income still affect your balance.</p><div class="detail-row"><span>Transfer funds after payroll reserve</span><b>${fmtMoney(transferFunds(career.balance,weekly))}</b></div><div class="detail-row"><span>Weekly club running costs</span><b>${fmtMoney(runningCosts(myClub(),career))}</b></div><div class="detail-row"><span>Weekly commercial income</span><b>${fmtMoney(commercial)}</b></div><p>Wages are deducted every Monday when time advances. Next payroll: ${fmtDate(next.toISOString().slice(0,10))} · ${fmtMoney(weekly)}.</p><div class="detail-row"><span>Four weekly payrolls</span><b>${fmtMoney(4*weekly)}</b></div><p>Funding and upgrades are paid on confirmation; they are not charged again each Monday. Matchday operating costs are deducted from home revenue in each report.</p>${wageBills.length?`<details><summary>Recent wage payments</summary>${wageBills.slice(-6).reverse().map(n=>`<p>${fmtDate(n.date)} · ${fmtMoney(n.amount)} paid${n.kind==='offseason-finance'?' in wages and running costs':''}${Number.isFinite(n.balance)?` · Balance ${fmtMoney(n.balance)}`:''}</p>`).join('')}</details>`:''}`;
}

function simulateMinute(){simulationBatch=true;try{tickMatch(true)}finally{simulationBatch=false}}

function ensureAttendance(venue=null){
 if(!match)return;
 venue??=matchVenue();
 if(!Number.isFinite(match.occupancy)){
  const host=club(match.home);
  const demand=host.europeanMatchCapacity===venue.capacity?
   {...host,capacity:venue.capacity,averageAttendance:host.averageAttendance||host.capacity*.685}:host;
  match.occupancy=match.friendly?.25+Math.random()*.15:match.neutral?
   (venue.national?.9+Math.random()*.09:.78+Math.random()*.15):attendanceShare(demand);
 }
 const attendance=Number.isFinite(match.attendance)?match.attendance:Math.round(venue.capacity*match.occupancy);
 match.attendance=Math.max(0,Math.min(venue.capacity,attendance));
}

function isClubNews(n){if(n.kind==='manager-change')return n.clubId===career.clubId;if(n.kind==='scouting'||n.reportDate)return true;if(n.playerId)return n.clubId?n.clubId===career.clubId:owner(n.playerId)===career.clubId;return !!n.kind||n.text.includes(clubName(career.clubId))||squadPlayers(career.clubId).some(p=>n.text.includes(p.name))}
function openNewsTarget(target){if(target==='loans'){openRoute('squad',isStreamlined()?'stream-market':'transfers');const loans=root.querySelector('.loan-management');if(loans)loans.open=true;return;}if(!['expectations','finances','contracts','coverage','training'].includes(target))return;careerPanelOpen=true;renewalPlayer=null;section=['coverage','training'].includes(target)?'squad':['finances','contracts'].includes(target)?'finances':'hub';sub=['contracts','coverage','training'].includes(target)?target:'lineup';instructionPlayer=null;render();if(target==='expectations'){const card=document.querySelector('.season-expectations');if(card){card.open=true;card.scrollIntoView({block:'nearest'})}}}
function boardFinanceOutlook(a){return `<details class="board-finance-outlook"><summary>Four-week cash forecast · ${fmtMoney(a.forecast)}</summary><div class="detail-row"><span>Weekly wages, including loan shares</span><b>${fmtMoney(a.weekly)}</b></div><div class="detail-row"><span>Weekly running costs, including facility upkeep</span><b>${fmtMoney(a.runningCosts)}</b></div><div class="detail-row"><span>Weekly commercial income</span><b>${fmtMoney(a.commercial)}</b></div><p>Current cash ${fmtMoney(career.balance)} plus four weeks at ${a.weeklyNet>=0?'+':'−'}${fmtMoney(Math.abs(a.weeklyNet))} per week.</p><p class="compact-note">Uses your current division and commitments. Future match income, prizes, transfers and new spending are excluded; this is a cash planning estimate.</p></details>`;}
function expectationsCard(){
 const a=assessSeason(career,ownLeague(),standings()),latest=career.boardReviews.at(-1);
 const indicator=(label,band,score,reasons)=>`<details class="confidence-detail"><summary><span>${label}</span><b class="status-chip ${band.tone}">${band.label}</b></summary><p>${score}/100 · ${reasons.map(html).join(' ')}</p></details>`;
 const review=r=>`<div class="season-review"><h3>Season ${r.season} review</h3><p>Finished ${r.position} · ${r.points} points · Balance ${fmtMoney(r.balance)}</p>${r.objectives.map(o=>`<div class="objective-row"><span>${html(o.title)}</span><b class="status-chip ${o.tone}">${html(o.status)}</b></div>`).join('')}<p>Board: ${r.boardBand.label} · Supporters: ${r.supporterBand.label}</p></div>`;
 return `<details class="season-expectations"><summary><span>Season ${career.season} expectations</span><small>Top ${career.expectations.targetPosition} · Healthy finances</small></summary><p>Targets are set from your club’s starting strength and stay fixed for this season. Your confidence is advisory; other clubs can change managers. Formal board reports arrive quarterly, or monthly while concerns persist.</p>${a.objectives.map(o=>`<div class="objective-row"><span><b>${html(o.title)}</b><small>${html(o.detail)}</small></span><b class="status-chip ${o.tone}">${html(o.status)}</b></div>` ).join('')}${boardFinanceOutlook(a)}<div class="hero-actions"><button class="btn slim ghost" data-action="news-review" data-target="finances">Review finances →</button><button class="btn slim ghost" data-action="section" data-section="squad">Review squad →</button></div>${a.complete&&latest?.season===career.season?review(latest):''}${career.boardReviews.filter(r=>r.season!==career.season).length?`<details><summary>Previous season reviews</summary>${career.boardReviews.filter(r=>r.season!==career.season).slice().reverse().map(review).join('')}</details>`:''}</details><div class="confidence-grid">${indicator('Board',a.boardBand,a.board,a.boardReasons)}${indicator('Supporters',a.supporterBand,a.supporters,a.supporterReasons)}</div>`;
}

function friendlyInvitationsPanel(){const invites=(career.friendlyInvitations||[]).filter(x=>x.status==='offered'&&x.date>=career.date);if(!invites.length)return '';return `<section class="friendly-invitations"><h3>Pre-season invitations</h3>${invites.map(f=>{const estimate=friendlyEstimate(career,myClub(),f);return `<article class="friendly-invitation"><b>${html(clubName(f.opponent))} · ${f.home?'Home':'Away'}</b><p>${fmtDate(f.date)} · 15:00 · Friendly</p><small>${f.home?'Estimated net match income '+fmtMoney(estimate.income):'Travel cost '+fmtMoney(estimate.travel)} · Condition and injury risk apply</small><div class="friendly-actions"><button class="btn slim" data-action="accept-friendly" data-id="${f.id}">Accept</button><button class="btn slim ghost" data-action="decline-friendly" data-id="${f.id}">Decline</button></div></article>`}).join('')}</section>`;}

function beginNextSeason(){settleOtherFixtures();if(!seasonReady(career)||nextFixture()||match||postMatchTable){toast('Complete all divisions, playoffs and cup competitions first. Advance time from Home.');return;}const seasonEnd=Number(career.seasonStart.slice(0,4))+1;const restart=seasonEnd+(scottishClub(career.clubId)?'-07-27':'-08-03');if(career.clubLife.bookings.some(b=>b.status==='accepted'&&bookingWindow(b).end>=restart)){toast('Complete or cancel stadium bookings that extend into the new season first.');return}save();career.ui.seasonReview??={season:career.season,open:false};career.ui.seasonReview.open=false;updateExpectations(career,ownLeague(),standings());const year=Number(career.seasonStart.slice(0,4))+1;for(const p of career.prospects.filter(p=>p.calledUp))returnProspect(career,source,p.id);settleClubLifeOffSeason(restart);settleOffSeason(restart);career.clQualified=clQualified(career,source,year);career.ucQualified=ucQualified(career,source,year,career.clQualified);career.news.push({date:restart,kind:'europe-qualification',important:true,text:career.clQualified.includes(career.clubId)?'Your club qualify for next season’s Champions League.':career.ucQualified.clubs.includes(career.clubId)?'Your club qualify for next season’s UEFA Cup through '+career.ucQualified.routes[career.clubId]+'.':'European qualification is confirmed for next season.',action:career.clQualified.includes(career.clubId)?CL_ID:UC_ID});rolloverDivisions(career,source,clubName);rolloverDevelopment(career,source,restart);initialiseFreeAgents(career,source);settleFutureTransfers();refreshAIFunding(career,source);browsedDivision=null;clubWageOutlook(career,source);resetTrainingSeason();resetSeasonCards(career);career.scoutingFunding=0;advanceConstruction(career);career.schedule=scheduleSeason(year);rolloverCup(career,source,clubName);rolloverFA(career,source);rolloverCL(career,source);rolloverUC(career,source);career.cupStats={};career.cupPlayedFor={};career.faStats={};career.faPlayedFor={};career.matchday=null;career.matchdaySeen=[];cupSelectedRound=null;offerFriendlies(career,source);calendarMonth=null;calendarDay=null;career.reports=[];for(const promise of Object.values(career.squadRoles||{})){promise.fromReport=0;promise.lastReviewed=0;}career.offers=[];updateExpectations(career,ownLeague(),standings());career.time='09:00';career.transferList=career.transferList.filter(id=>!career.players[id]?.retired);const picks=bestLineup(career.clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench;developmentDay(career,source,nextFixture());trainingDay(career,source,nextFixture());prepareScoutingReport();prepareManagementReminders();drawFlowOpen=false;career.ui.ownerWelcome={open:true,visited:[],dismissed:false};initialiseNationalities(career,source);applyRealNames(source,realNamesEnabled());translateNameText=nameTranslator(source);initialiseManagers(career,source);applyHistoricalManagers(career,realNamesEnabled());initialiseAIFunding(career);refreshMedia(career,source);if(isStreamlined())initialiseStreamlined(true);initialisePlayerProgress(career,source);section='hub';sub='lineup';save();render()}
function settleOffSeason(newStart){const start=career.date;let wages=0,income=0,weeks=0,payrollTotal=0,costTotal=0;for(let date=addDays(start,1);date<=newStart;date=addDays(date,1)){career.date=date;advanceClubInvestments(career);settleFutureTransfers();processLoanReports();worldTransferDay(career,source);if(new Date(date+'T12:00:00Z').getUTCDay()===1){const payroll=weeklyWages(),commercial=commercialIncome(career,myClub()),costs=runningCosts(myClub(),career);wages+=payroll+costs;payrollTotal+=payroll;costTotal+=costs;income+=commercial;weeks++;career.balance+=commercial-payroll-costs;}if(addDays(date,1).slice(0,7)!==date.slice(0,7))runManagerDay(false);}career.date=start;if(weeks)career.news.push({date:newStart,kind:'offseason-finance',amount:wages,payroll:payrollTotal,runningCosts:costTotal,weeks,commercial:income,balance:career.balance,text:`Off-season accounts: ${weeks} payrolls, ${fmtMoney(wages)} wages and running costs; ${fmtMoney(income)} commercial income. Net ${income>=wages?'+':'−'}${fmtMoney(Math.abs(income-wages))}.`});const elapsed=Math.round((Date.parse(newStart)-Date.parse(start))/86400000);for(const state of Object.values(career.players)){state.injuryDays=Math.max(0,(state.injuryDays||0)-elapsed);if(!state.injuryDays)state.injuryType=null;}}


root.addEventListener('click',event=>{if(event.target.closest('.manager-checklist>summary')){career.ui.checklistExpanded=!event.target.closest('.manager-checklist').open;save();}},true);
let clubSwipe=null,clubSwipeClickUntil=0;
root.addEventListener('touchstart',event=>{if(view!=='setup'||event.touches.length!==1||event.target.closest('input,textarea,select,[contenteditable]')){clubSwipe=null;return}const t=event.touches[0];clubSwipe={x:t.clientX,y:t.clientY,at:Date.now(),scroll:window.scrollY};},{passive:true});
root.addEventListener('touchmove',event=>{if(!clubSwipe)return;if(event.touches.length!==1){clubSwipe=null;return}const t=event.touches[0],dx=t.clientX-clubSwipe.x,dy=t.clientY-clubSwipe.y;if(Math.abs(dy)>20&&Math.abs(dy)>Math.abs(dx)*.7){clubSwipe=null;return}if(Math.abs(dx)>20&&Math.abs(dx)>Math.abs(dy)*1.5)event.preventDefault();},{passive:false});
root.addEventListener('touchcancel',()=>{clubSwipe=null;},{passive:true});
root.addEventListener('touchend',event=>{const start=clubSwipe;clubSwipe=null;if(view!=='setup'||!start||event.touches.length||!event.changedTouches[0])return;const t=event.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5||Date.now()-start.at>1200)return;const clubs=setupClubsAlphabetically(),at=clubs.findIndex(x=>x.id===setup.clubId);setup.clubId=clubs[(at+(dx<0?1:-1)+clubs.length)%clubs.length].id;setup.colour=null;clubSwipeClickUntil=Date.now()+500;render();window.scrollTo(0,start.scroll);},{passive:true});
root.addEventListener('click',event=>{if(Date.now()<clubSwipeClickUntil){event.preventDefault();event.stopImmediatePropagation();}},true);

function openSeasonReview(season){
 if(match||postMatchTable||career.matchday){toast('Finish the matchday screens before opening the season review.');return}
 save();const r=career.seasonReviews?.find(r=>r.season===season);if(!r){toast('The full season review is available after every competition and playoff has finished.');return}
 career.ui.seasonReview={open:true,season};career.ui.ownerWelcome.open=false;notificationsExpanded=false;save();render();
}
function seasonReviewCard(){const r=career.seasonReviews?.at(-1);return r?`<div class="owner-welcome-card"><div><h3>${html(r.label)} season review</h3><p>${html(r.league.movement)} · ${r.league.position} in ${html(divisionInfo(r.league.division).name)}</p></div><button class="btn slim" data-action="open-season-review" data-season="${r.season}">Review →</button></div>`:'';}
function seasonReviewArchive(){return `<button class="btn slim" data-action="route" data-section="organiser" data-sub="club-history">Club records & history →</button><h3>Completed season reviews</h3><p>Final results, prizes, board verdict and confirmed English European places are saved at the end of each season.</p><div class="list">${(career.seasonReviews||[]).slice().reverse().map(r=>`<button class="row" data-action="open-season-review" data-season="${r.season}"><span><b>${html(r.label)} · ${html(r.clubName)}</b><small>${html(divisionInfo(r.league.division).name)} · Position ${r.league.position} · ${html(r.league.movement)}</small></span><span>Review →</span></button>`).join('')||'<p>Finish all competitions and playoffs to create your first review.</p>'}</div>`;}
function seasonReviewOverlay(){
 const state=career.ui.seasonReview;if(!state?.open||match)return '';const r=career.seasonReviews?.find(r=>r.season===state.season);if(!r)return '';const next=r.nextSeason;
 const scottish=scottishClub(r.clubId),promotionIds=scottish?['scot-first']:['first','second'],relegationIds=scottish?['scot-premier']:['premier','first'],tableIds=DIVISIONS.filter(d=>d.id.startsWith('scot-')===scottish).map(d=>d.id);
 const qualifiers=(rows)=>rows.map(x=>`<div class="row"><span>${html(x.name)}<small>${html(x.route)}</small></span></div>`).join('');
 const finalTable=(id)=>`<details><summary>${html(divisionInfo(id).name)} final table</summary><div class="review-table-wrap"><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${r.tables[id].map((x,i)=>`<tr class="${x.id===r.clubId?'mine':''}"><td>${i+1}</td><td>${html(x.name)}</td><td>${x.P}</td><td>${x.GD}</td><td>${x.Pts}</td></tr>`).join('')}</tbody></table></div></details>`;
 return `<div class="overlay season-summary-overlay" role="dialog" aria-modal="true" aria-labelledby="season-summary-title"><div class="modal season-summary-modal"><div class="modal-head"><div><span class="eyebrow">Completed season / ${html(r.label)}</span><h2 id="season-summary-title">${html(r.clubName)}</h2></div><button class="btn slim" data-action="season-review-close" aria-label="Close season review">Close ×</button></div><h3>${html(divisionInfo(r.league.division).name)} · Position ${r.league.position} of ${r.league.size}</h3><p>${r.league.Pts} points · ${r.league.P} played · Goal difference ${r.league.GD>=0?'+':''}${r.league.GD}</p><p><b>${html(r.league.movement)}</b> · Next season: ${html(divisionInfo(next.division).name)}</p>${seasonHighlightsPanel(r)}<section><h3>Cup outcomes</h3><div class="list">${r.competitions.map(x=>`<div class="row"><span><b>${html(x.title)}</b><small>${html(x.outcome)}${x.winner?' · Winners: '+html(x.winner.name):''}</small></span></div>`).join('')}</div></section><section><h3>Board verdict · ${html(r.board.boardBand.label)}</h3><p>Confidence ${r.board.board}/100 · Supporters: ${html(r.board.supporterBand.label)}</p>${r.board.objectives.map(o=>`<div class="objective-row"><span>${html(o.title)}</span><b class="status-chip ${html(o.tone)}">${html(o.status)}</b></div>`).join('')}<details><summary>Assessment details</summary>${r.board.boardReasons.map(t=>`<p>${html(t)}</p>`).join('')}<p>Uses the existing league and financial assessment; cup outcomes are shown separately.</p></details></section><section><h3>Prize money already received · ${fmtMoney(r.prizeReceived)}</h3><div class="list">${r.prizes.map(p=>`<div class="row"><span>${html(p.name)}${p.due?'<small>Still due: '+fmtMoney(p.due)+'</small>':''}</span><b>${fmtMoney(p.received)}</b></div>`).join('')}</div><p>Club balance at review: <b>${fmtMoney(r.balance)}</b>. Prizes are game estimates and are already included in this balance. Reviewing this page pays nothing again. Off-season wages and income are settled when next season begins.</p></section><section><h3>Confirmed ${scottish?'Scottish':'English'} European qualifiers</h3><details open><summary>Champions League · ${r.qualifiers.cl.length} clubs</summary>${qualifiers(r.qualifiers.cl)}</details><details open><summary>UEFA Cup · ${r.qualifiers.uc.length} clubs</summary>${qualifiers(r.qualifiers.uc)}</details><p>Foreign entrants are selected from the country pools when next season begins.</p></section><section><h3>Your ${html(next.label)} entries</h3><p>${html(divisionInfo(next.division).name)}, ${html(domesticCupName({clubId:r.clubId},FA_ID))} and ${html(domesticCupName({clubId:r.clubId},CUP_ID))}.${next.entry?' '+html(cupName(next.entry))+' · '+html(next.route)+'.':' No European qualification.'}</p><details><summary>European formats next season</summary><p><b>Champions League:</b> ${html(next.formats.championsLeague)}</p><p><b>UEFA Cup:</b> ${html(next.formats.uefaCup)}</p></details>${next.formats.changes.map(x=>`<p class="decision-note"><b>Format update:</b> ${html(x.text)}</p>`).join('')}</section><section><h3>Promotion and relegation</h3>${promotionIds.map(id=>`<p><b>Promoted from ${html(divisionInfo(id).name)}:</b> ${r.movement.promoted[id].map(x=>html(x.name)).join(', ')}</p>`).join('')}${relegationIds.map(id=>`<p><b>Relegated from ${html(divisionInfo(id).name)}:</b> ${r.movement.relegated[id].map(x=>html(x.name)).join(', ')}</p>`).join('')}${tableIds.map(finalTable).join('')}</section><div class="modal-actions"><button class="btn" data-action="season-review-close">Return to club</button>${r.season===career.season&&seasonReady(career)?'<button class="btn primary" data-action="season-review-continue">Begin next season →</button>':''}</div></div></div>`;
}

function syncSelectionUI(){
 for(const el of root.querySelectorAll('.shirt-slot,.player-card,.selection-row')){
  const selected=selectedPlayer?el.dataset.player===selectedPlayer:selectedSlot!==null&&Number(el.dataset.dropSlot)===selectedSlot;
  el.classList.toggle('selected',!!selected);el.classList.toggle('active',!!selected);
  el.classList.toggle('swap-target',!!selectedPlayer&&el.dataset.player!==selectedPlayer&&(el.dataset.dropSlot!==undefined||el.dataset.dropPlayer!==undefined));
 }
 const picker=root.querySelector('[data-manual-picker]');if(picker)picker.innerHTML=manualSelectionPanel();
 const status=root.querySelector('[data-selection-status]');if(status)status.textContent=selectedPlayer?player(selectedPlayer).name+' selected — tap a shirt or bench place to swap.':selectedSlot!==null?'Choose a player for the selected place.':'Tap two players to swap.';
 const cancel=root.querySelector('[data-action="cancel-selection"]');if(cancel)cancel.hidden=!selectedPlayer&&selectedSlot===null;
 if(selectedSlot!==null){document.querySelector('.toast')?.remove();root.querySelector('.selection-choices [data-action="cancel-selection"]')?.focus({preventScroll:true});}syncNavigation();
}
function blockingDecision(){
 const due=x=>(career.ui.calendarStopAll||!x.deadline||x.deadline<=addDays(career.date,2))&&!calendarSkipProposal(x);
 return (career.offers||[]).some(x=>['new','counter'].includes(x.status))||(career.clubLife?.stories||[]).some(x=>x.status==='pending'&&due(x))||(career.clubLife?.bookings||[]).some(x=>x.status==='offered'&&due(x));
}
const SIMULATION_STOPS={matches:'Matches',transfers:'Transfer decisions',injuries:'Injuries & suspensions',board:'Pressing board reviews',press:'Press questions',proposals:'Club proposals'};
function requestCalendarAdvance(target){
 if(calendarAdvancing)return;if(!target||!/^\d{4}-\d{2}-\d{2}$/.test(target)||!Number.isFinite(Date.parse(target))||target<career.date){toast('Choose today or a future date.');return;}
 calendarAdvanceTarget=target;render();
}
function calendarAdvancePanel(){if(!calendarAdvanceTarget)return '';return `<div class="overlay calendar-advance-overlay" role="dialog" aria-modal="true" aria-label="Advance calendar"><article class="modal"><h2>Advance to ${fmtDate(calendarAdvanceTarget)}</h2>${calendarSimulationSettings()}<div class="modal-actions"><button class="btn primary" data-action="calendar-start-advance">Start advancement</button><button class="btn" data-action="calendar-cancel-advance">Cancel</button></div></article></div>`;}
async function confirmCalendarAdvance(){const target=calendarAdvanceTarget;if(!target)return;calendarAdvanceTarget=null;if(isStreamlined())return streamlinedContinue(target);return advanceToDate(target);}
function stopCalendarAdvancement(){calendarStopRequested=true;calendarAdvancing=false;calendarAdvanceTarget=null;if(career?.ui){career.ui.calendarJourney=null;career.ui.calendarSkippedStops=[];}}
function calendarProgressScreen(){
 const target=calendarRunTarget||career.date,from=career.ui.calendarJourney?.from||career.date,total=Math.max(1,Date.parse(target)-Date.parse(from)),done=Math.max(0,Date.parse(career.date)-Date.parse(from)),progress=Math.min(100,Math.round(done/total*100));
 return `<main class="calendar-run-screen"><article class="glass"><h1>Advancing calendar</h1><p>${fmtDate(career.date)} → ${fmtDate(target)}</p><progress max="100" value="${progress}" aria-label="Calendar progress"></progress><p>Results and league position follow.</p><button class="btn primary" data-action="calendar-stop">Stop</button></article></main>`;
}
function calendarSimulationSettings(){const mode=career.ui.calendarSimulationMode||'any';return `<section class="simulation-settings"><label class="field">Advance-time behaviour<select class="select" data-simulation-mode>${[['all','Simulate All Events'],['key','Ask Me For Key Decisions'],['any','Stop For Any Decisions']].map(([id,label])=>`<option value="${id}" ${id===mode?'selected':''}>${label}</option>`).join('')}</select></label>${mode==='key'?`<div class="simulation-stops">${Object.entries(SIMULATION_STOPS).map(([id,label])=>`<label><input type="checkbox" data-simulation-stop="${id}" ${career.ui.simulationStops?.[id]!==false?'checked':''}> ${label}</label>`).join('')}</div>`:''}<p class="compact-note">${mode==='all'?'Assistant picks available teams and simulates matches. Offers and bookings are declined; press replies use no comment. No optional purchases or player sales are authorised.':mode==='key'?'Uncheck a category to delegate it. Choices are remembered and can be changed at any stop. Routine updates and draws continue in the background.':'Matches, draws and required decisions pause the calendar as before.'}</p></section>`;}
function recapMatches(r){
 const games=r.results,competitive=games.filter(g=>!g.friendly);
 const counts={W:0,D:0,L:0};let scored=0,conceded=0;
 const result=g=>g.us>g.them?'W':g.us<g.them?'L':'D';
 for(const g of competitive){counts[result(g)]++;scored+=g.us;conceded+=g.them;}
 const record=competitive.length?`<div class="cl-record"><b>W ${counts.W}</b><b>D ${counts.D}</b><b>L ${counts.L}</b><span>Goals ${scored}–${conceded}</span></div><small>Competitive matches · before shootouts</small>`:'';
 const row=g=>`<div class="cl-score-row"><small>${fmtDate(g.date)}</small><span>${html(clubName(g.opponent))}${g.neutral?' (N)':g.home==null?'':g.home?' (H)':' (A)'}${g.friendly?' · Friendly':''}</span><b class="form-${result(g)}">${g.us}–${g.them}</b></div>`;
 const events=r.events||[],alert=e=>['injury','suspension','board-review'].includes(e.kind);
 const lead=events.filter(alert).slice(-2);
 const rest=events.filter(e=>!lead.includes(e));
 const note=e=>`<p><small>${fmtDate(e.date)}</small> · ${html(e.text)}</p>`;
 return record+lead.map(note).join('')+(rest.length?`<details><summary>Other events · ${rest.length}</summary>${rest.map(note).join('')}</details>`:'')+
 (games.length?`<h3>Results · ${games.length}</h3>${games.slice(-4).reverse().map(row).join('')}${games.length>4?`<details><summary>Earlier results · ${games.length-4}</summary>${games.slice(0,-4).reverse().map(row).join('')}</details>`:''}`:'<p>No matches simulated.</p>');
}
function calendarSimulationReportPanel(){const r=career?.ui.simulationReport;if(!r?.open)return '';return `<div class="overlay simulation-report-overlay" role="dialog" aria-modal="true" aria-label="Simulation recap"><article class="modal"><h2>${r.stopped?'Advancement stopped':'Time advanced'}</h2><p>${fmtDate(r.from)} → ${fmtDate(r.to)}${r.reason?' · '+html(r.reason):''}</p>${r.league?`<p class="simulation-league-place"><b>${r.league.position} / ${r.league.clubs}</b> · ${html(r.league.name)} · ${r.league.points} points</p>`:''}${recapMatches(r)}${r.declined?`<p>${r.declined} ${r.declined===1?'offer or booking proposal':'offers or booking proposals'} declined by the assistant.</p>`:''}<button class="btn primary" data-action="simulation-report-close">Continue</button></article></div>`;}
async function simulateToDate(target){
 if(calendarAdvancing)return;if(!target||!/^\d{4}-\d{2}-\d{2}$/.test(target)||!Number.isFinite(Date.parse(target))||target<career.date||target>addDays(career.date,370)){toast('Choose a date within the next year.');return;}
 if(match&&match.phase!=='choice'&&match.phase!=='report'){toast('Finish the current live match before starting a calendar simulation.');return;}
 calendarStopRequested=false;calendarRunTarget=target;
 const from=career.date,reportStart=career.reports.length,newsStart=career.news.length,mode=career.ui.calendarSimulationMode||'all',stops=career.ui.simulationStops||{};
 const asks=key=>mode==='key'&&stops[key]!==false;
 let reason='',declined=0,steps=0,injuryCursor=career.news.length;
 career.ui.ownerWelcome.open=false;career.ui.simulationReport=null;calendarAdvancing=true;drawFlowOpen=false;outcomeCard=null;career.ui.calendarJourney={target,from,simulation:true,paused:false};render();await new Promise(resolve=>setTimeout(resolve,0));
 try{while(calendarAdvancing&&!career.employment?.dismissal&&steps++<5000){
  calendarBatch=true;
  const injury=career.news.slice(injuryCursor).find(n=>['injury','suspension'].includes(n.kind)&&n.clubId===career.clubId);injuryCursor=career.news.length;
  if(injury&&asks('injuries')){reason='Squad availability changed.';break;}
  if(match){if(match.phase==='report'){closeMatchReport();continue;}if(asks('matches')){reason='Match ready.';break;}const picks=bestLineup(career.clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench;if(!validLineup()){reason='Not enough eligible players to field a team.';break;}beginMatch('simulate');continue;}
  const offer=career.offers.find(o=>['new','counter'].includes(o.status));if(offer){if(asks('transfers')){reason='Transfer decision ready in Inbox.';break;}declineBid(career,source,offer);declined++;continue;}
  const review=career.managerReviewState?.reports.find(r=>!r.read);if(review){if(review.urgent&&asks('board')){boardReviewOpen=review.id;reason='Pressing board review ready.';break;}review.read=true;boardReviewOpen=null;continue;}
  const press=pendingMedia(career);if(press&&!press.choice){if(asks('press')&&career.managerMedia.enabled!==false){mediaOpen=press.key;reason='Press question ready.';break;}const response=respondMedia(career,press.key,'none');if(response.error){press.status='expired';press.expiryReason='Response window closed during delegated simulation.';}mediaOpen=null;continue;}
  if(career.clubLife?.firstWeekEvent)career.clubLife.firstWeekEvent.read=true;
  const draw=pendingDraw(career);if(draw){draw.round.revealed=draw.round.selections?.length??draw.round.ties.length;draw.round.eventSeen=true;draw.round.partialReveal=false;continue;}
  const proposals=[...(career.clubLife.stories||[]).filter(x=>x.status==='pending'),...(career.clubLife.bookings||[]).filter(x=>x.status==='offered')];if(proposals.length&&asks('proposals')){reason='Club proposal ready in Inbox.';break;}
  for(const booking of career.clubLife.bookings||[])if(booking.status==='offered'){booking.status='declined';declined++;}
  for(const d of streamPending())d.status='done';streamDecisionOpen=null;outcomeCard=null;
  if(career.matchday){const ours=dayFixtures(career).find(f=>[f.home,f.away].includes(career.clubId)&&f.homeGoals===null);if(ours&&asks('matches')){reason='Matchday ready.';break;}if(ours)continueMatchday();else{settleOtherFixtures(true);career.matchdaySeen=[...new Set([...(career.matchdaySeen||[]),career.date])];career.matchday=null;postMatchTable=false;}continue;}
  if(career.date===nextFixture()?.date){if(asks('matches')){reason='Matchday ready.';break;}startScheduledMatch(nextFixture());continue;}
  if(career.date>=target)break;if(seasonReady(career)){reason='Season complete. Review it before beginning the next season.';break;}
  const before=career.date;calendarBatch=true;try{advance();}finally{calendarBatch=false;}
  if(career.date===before&&!match&&!career.matchday&&!pendingDraw(career)){reason='A required event needs attention.';break;}
  if(steps%5===0){render();await new Promise(resolve=>setTimeout(resolve,0));}
 }}finally{
  if(steps>=5000&&!reason)reason='Simulation stopped for review.';if(calendarStopRequested)reason='Stopped by you.';calendarAdvancing=false;calendarBatch=false;calendarRunTarget=null;
  const results=career.reports.slice(reportStart).map(r=>({date:r.date,home:r.home,neutral:r.neutral,opponent:r.opponent,us:r.us,them:r.them,friendly:!!r.friendly}));
  const events=career.news.slice(newsStart).filter(n=>['injury','suspension','stadium','manager-change','contract','contracts','contract-renewal','transfer','cup-prize','prize','development','youth','board-review'].includes(n.kind)&&(!n.clubId||n.clubId===career.clubId||n.kind==='manager-change'&&divisionOf(career,n.clubId)===divisionOf(career))&&(!n.playerId||n.clubId===career.clubId||owner(n.playerId)===career.clubId)).map(n=>({date:n.date,text:n.text,kind:n.kind}));
  const table=standings(),position=table.findIndex(x=>x.id===career.clubId),league={position:position+1,clubs:table.length,points:table[position]?.Pts||0,name:ownDivisionName()};
  career.ui.simulationReport={open:true,from,to:career.date,target,results,events,declined,reason,league,stopped:calendarStopRequested};career.ui.calendarJourney=!calendarStopRequested&&(career.date<target||reason)?{target,simulation:true,reason,paused:true}:null;
  careerPanelOpen=true;section='calendar';sub='lineup';calendarDay=career.date;calendarMonth=career.date.slice(0,7);save();render();
 }
}
async function advanceToDate(target){
 if(['all','key'].includes(career.ui.calendarSimulationMode))return simulateToDate(target);
 if(calendarAdvancing)return;if(match){toast('Finish the current match or report before advancing.');return;}if(!target||!/^\d{4}-\d{2}-\d{2}$/.test(target)||!Number.isFinite(Date.parse(target))||target<career.date){toast('Choose today or a future date.');return;}
 beginCalendarJourney(target);calendarStopRequested=false;calendarRunTarget=target;calendarAdvancing=true;drawFlowOpen=true;career.ui.calendarJourney={target,from:career.date,reason:'Advancing',paused:false};render();await new Promise(resolve=>setTimeout(resolve,0));
 let reason='',steps=0;
 const destination={section:'calendar',sub:'lineup'};
 try{
  while(calendarAdvancing&&!career.employment?.dismissal&&career.date<target&&steps<370){
   calendarProcessIgnoredDraws();processMutedDraws();if(career.matchday||pendingDraw(career)||career.date===nextFixture()?.date){reason='A matchday or cup draw needs your attention.';break;}
   if(firstWeekEventPending()){reason='Club event ready.';break;}if(calendarBoardReview()){boardReviewOpen=calendarBoardReview().id;reason='Board review ready.';break;}if(mediaToStop()){boardReviewOpen=null;mediaOpen=mediaToStop().key;reason='Press question ready.';break;}if(blockingDecision()){reason='A decision needs your attention in Inbox.';break;}
   const before=career.date;calendarBatch=true;
   try{advance();}finally{calendarBatch=false;}
   steps++;
   if(career.date===before){reason='Review the current event before advancing.';break;}
   calendarProcessIgnoredDraws();processMutedDraws();if(career.matchday||pendingDraw(career)||career.date===nextFixture()?.date){reason='Stopped for a matchday or cup draw.';break;}
   if(firstWeekEventPending()){reason='Club event ready.';break;}if(calendarBoardReview()){boardReviewOpen=calendarBoardReview().id;reason='Board review ready.';break;}if(mediaToStop()){boardReviewOpen=null;mediaOpen=mediaToStop().key;reason='Press question ready.';break;}if(blockingDecision()){reason='Stopped for a new decision in Inbox.';break;}
   if(steps%3===0){section=destination.section;sub=destination.sub;calendarDay=career.date;calendarMonth=career.date.slice(0,7);render();await new Promise(resolve=>setTimeout(resolve,0));}
  }
 }finally{
  calendarBatch=false;if(calendarStopRequested)reason='Stopped by you.';calendarAdvancing=false;calendarRunTarget=null;career.ui.calendarJourney=calendarStopRequested||career.date>=target?null:{target,reason:reason||'Stopped before the selected date.',paused:true};section=destination.section;sub=destination.sub;calendarDay=career.date;calendarMonth=career.date.slice(0,7);careerPanelOpen=true;save();render();
 }
 toast(reason||('Reached '+fmtDate(career.date)+'.'));
}

root.addEventListener('keydown',()=>{touchActionReplay=null;},true);
// Native clicks with touch-action avoid delayed compatibility clicks and tap-through
// when a button replaces the screen before the touch gesture has finished.
root.addEventListener('pointerdown',()=>{touchActionReplay=null;});

function closePlayerDetails(){instructionPlayer=null;if(playerReturnRoute){section=playerReturnRoute.section;sub=playerReturnRoute.sub;playerReturnRoute=null;}render();}
function calendarJourneyCard(compact=false){
 const sim=career.ui.calendarJourney;if(sim?.simulation&&sim.paused)return `<section class="calendar-journey"><b>Destination · ${fmtDate(sim.target)}</b><p>${html(sim.reason||'Paused')}</p><button class="btn primary" data-action="calendar-resume">Advance towards destination</button><button class="btn" data-action="calendar-clear-target">Clear destination</button></section>`;
 if(isStreamlined()){const j=career.ui.calendarJourney;if(!j?.paused||j.target<=career.date)return '';return `<section class="calendar-journey"><b>Saved destination · ${fmtDate(j.target)}</b><p>Continue stops for earlier matches or decisions.</p><div class="journey-actions"><button class="btn slim primary" data-action="calendar-resume">Continue towards this date</button><button class="btn slim ghost" data-action="calendar-clear-target">Clear destination</button></div></section>`;}
 const j=career.ui.calendarJourney;if(!j?.paused||j.target<=career.date)return '';
 const waitingDraw=pendingDraw(career),drawBlocked=waitingDraw&&!calendarIgnored('draw:'+waitingDraw.competition)&&notifyEnabled('draws');
 const blocked=!!(match||career.matchday||drawBlocked||career.date===nextFixture()?.date||blockingDecision());
 return `<section class="calendar-journey ${compact?'compact':''}" aria-label="Saved calendar destination"><b>Advancing to ${fmtDate(j.target)}</b><p>${html(blocked?match?'Finish the current match and report.':career.matchday?'Review the current matchday.':drawBlocked?cupName(waitingDraw.competition)+' draw is ready.':career.date===nextFixture()?.date?'Your next match is today. Review preparation.':'A transfer or club decision needs attention in Inbox.':j.reason==='Paused by you.'?'Paused by you. Continue when ready.':'The previous stop has been resolved. Continue when ready.')}</p><div class="journey-actions">${blocked?'<button class="btn slim" data-action="calendar-review-stop">Review stop →</button>':`<button class="btn slim primary" data-action="calendar-resume">Continue to ${fmtDate(j.target)}</button>`}<button class="btn slim ghost" data-action="calendar-clear-target">Clear destination</button></div></section>`;
}
function outcomePanel(){if(!outcomeCard)return '';return `<div class="overlay outcome-overlay" role="dialog" aria-modal="true" aria-labelledby="outcome-title"><article class="modal outcome-modal"><h2 id="outcome-title">${html(outcomeCard.title)}</h2>${outcomeCard.rows.map(([label,value])=>`<div class="detail-row"><span>${html(label)}</span><b>${html(String(value))}</b></div>`).join('')}<p>${html(outcomeCard.note||'')}</p><button class="btn primary" data-action="outcome-close">Back to club</button></article></div>`;}
function matchQuickSummary(r,history=false){
 const current=!history&&career.reports.at(-1)===r&&!archivedReport;
 const next=current?nextFixture():null;
 const unavailable=current?(r.performances||[]).filter(x=>playerState(x.id).injuryDays>0||playerState(x.id).suspensionMatches>0):[];
 const incidents=(r.events||[]).filter(e=>['red','injury'].includes(e.type));
 const h=r.stats?.home,a=r.stats?.away;
 const table=r.kind==='league'&&r.leagueContextAfter;
 const changes=table?leagueChanges(r.leagueContextBefore,table):[];
 return `<section class="cl-result">
 ${h&&a?`<div class="cl-numbers">${[['Shots',h.shots,a.shots],['On target',h.onTarget,a.onTarget],['Possession',possessionPercent(r.stats)+'%',(100-possessionPercent(r.stats))+'%']].filter(([,x,y])=>x!=null&&y!=null).map(([label,x,y])=>`<div><small>${label}</small><strong>${x} – ${y}</strong></div>`).join('')}</div>`:''}
 ${incidents.map(e=>`<p class="match-consequence">${html(e.text)}</p>`).join('')}
 ${unavailable.length?`<p class="match-consequence"><b>Unavailable</b> · ${unavailable.map(x=>html(player(x.id)?.name||x.id)+' ('+html(clubAvailability(x.id))+')').join(', ')}</p>`:''}
 ${table?`<details><summary>${html(table.divisionName)} · #${table.position} · ${table.points} pts</summary><p>${table.remaining} league matches left</p>${changes.map(t=>`<p>${html(t)}</p>`).join('')}<small>Qualification provisional</small></details>`:reportSeasonContext(r)}
 ${next?`<p><b>Next</b> · ${html(clubName(opposition(next,career.clubId)))} (${next.neutral?'N':next.home===career.clubId?'H':'A'}) · ${fmtDate(next.date)}</p>`:''}
 </section><details class="report-details"><summary>Assistant review</summary>${assistantPostReport(r)}</details>`;
}

function substitutionPicker(){
 const index=match.pendingSubIndex,hasIndex=Number.isInteger(index)&&index>=0&&index<11,incoming=match.bench.includes(selectedPlayer)?player(selectedPlayer):null,outgoing=hasIndex?player(match.lineup[index]):null,remaining=SUBSTITUTION_LIMIT-match.subCount;
 const ready=remaining>0&&incoming&&eligible(incoming.id)&&hasIndex&&canFillMatchSlot(index);
 return `<section class="substitution-picker" aria-label="Substitution picker"><h3>Your XI · ${remaining} of ${SUBSTITUTION_LIMIT} substitutions left</h3>${matchPersonnelStatus()}<p class="compact-note">Drag a sub onto a starter or tap both shirts.</p><div class="sub-xi">${subPitchRows()}</div><h4>Substitutes</h4><div class="sub-bench">${match.bench.filter(Boolean).map(id=>subPlayerCard(id,null)).join('')}</div><div class="sub-confirm"><p role="status">${remaining===0?'All three substitutions used.':incoming&&hasIndex?html(outgoing?.name||'Vacant place')+' off → '+html(incoming.name)+' on.':incoming?html(incoming.name)+' selected. Tap the starter coming off.':hasIndex?html(outgoing?.name||'Vacant place')+' selected. Choose a substitute.':match.subNotice?html(match.subNotice):'Select both players to confirm a change.'}</p>${ready&&!suitsRole(incoming,slotsFor(career.formation)[index])?`<p class="sub-role-warning">${html(incoming.name)} is unfamiliar with ${slotsFor(career.formation)[index]}. You can still confirm.</p>`:''}<div class="journey-actions"><button class="btn primary" data-action="confirm-substitution" ${ready?'':'disabled'}>Confirm substitution</button><button class="btn" data-action="cancel-substitution">Cancel</button><button class="btn" data-action="subs-done">${halfTimeReady()?'Start second half':'Done & resume'}</button></div></div></section>`;
}
function matchReadinessBrief(){
 const opponent=opposition(match,career.clubId),shape=clubShape(opponent),plan=matchPlan(clubStyle(opponent),shape),issues=lineupIssues(),threat=bestLineup(opponent,shape).lineup.map(player).filter(p=>p&&['ST','LW','RW','AM'].includes(p.primary)).sort((a,b)=>scoutEstimate(b,career.scoutingFunding||0,scoutKey(opponent)).centre-scoutEstimate(a,career.scoutingFunding||0,scoutKey(opponent)).centre)[0],warnings=selectionAdvice();
 if(isStreamlined())return `<section class="cl-scout">
 <p>${!match.friendly&&clubRivals(match.home,match.away)?'<b>Rivalry · </b>':''}${html(clubName(opponent))} · ${html(shape)} · ${html(clubStyle(opponent))}</p>
 ${threat?`<p>Watch <b>${html(threat.name)}</b> · ${threat.primary}</p>`:''}
 ${issues.length?'<p class="cl-issue">'+html(issues.join(' · '))+'</p>':''}
 ${warnings.length?`<details ${issues.length?'open':''}><summary class="cl-caution">${html(warnings[0].p.name)} · ${html(warnings[0].reason)}${warnings.length>1?' +'+(warnings.length-1):''}</summary>
 ${warnings.map(w=>`<p><b>${html(w.p.name)}</b> · ${html(w.reason)} · ${w.replacement?'Cover: '+html(w.replacement.name)+' ('+w.replacement.primary+', '+playerFitness(w.replacement.id)+'%)':'No suitable cover'}</p>`).join('')}</details>`:''}
 <details><summary>Assistant plan · ${html(plan.style)}</summary><p>${html(plan.formation)} · ${html(plan.order)}</p><p>${html(plan.reason)}</p>${threat?`<p>${html(threat.name)} · estimated rating ${scoutRating(threat,opponent)}</p>`:''}</details>
 <div class="journey-actions"><button class="btn slim" data-action="selection-preview" data-scope="xi">Suggested XI</button><button class="btn slim" data-action="selection-preview" data-scope="plan">Suggested plan</button></div></section>`;
 return `<section class="match-readiness-brief assistant-report"><h3>Assistant report</h3>${!match.friendly&&clubRivals(match.home,match.away)?'<p class="rivalry-badge">Rivalry · Extra press and fan interest</p>':''}<p><b>Opponent:</b> ${html(shape)} · ${html(clubStyle(opponent))}.</p><p><b>Key threat</b> ${threat?html(threat.name)+' · '+threat.primary+' · '+scoutRating(threat,opponent)+' estimated OVR.':'None identified'}</p>${issues.length?'<p class="cl-issue">'+html(issues.join(' · '))+'</p>':''}${warnings.length?`<ul class="selection-advice">${warnings.slice(0,3).map(x=>`<li><b>${html(x.p.name)}:</b> ${html(x.reason)}${x.replacement?' Consider '+html(x.replacement.name)+' ('+x.replacement.primary+', '+playerFitness(x.replacement.id)+'% condition).':' No suitable cover.'}</li>`).join('')}</ul>`:isStreamlined()?'':'<p>No fitness or position concerns.</p>'}${warnings.length>3?`<p>${warnings.length-3} further selection concerns; review the full XI.</p>`:''}<p><b>Plan</b> ${html(plan.style)} · ${html(plan.order)}.</p><details class="assistant-detail" ${isStreamlined()?'':'open'}><summary>Why this plan?</summary><p>${html(plan.reason)}</p><p>Shape · ${html(plan.formation)}. Check positions before switching. Ratings are scouting estimates.</p></details><div class="journey-actions"><button class="btn slim" data-action="selection-preview" data-scope="xi">Suggested XI</button><button class="btn slim" data-action="selection-preview" data-scope="plan">Suggested plan</button></div></section>`;
}

// Streamlined management shares the season, finance and match engines.
function streamState(){career.ui??={};return career.ui.streamline??={decisions:[],seen:[],newsCursor:career.news.length,summaryCursor:career.news.length,summary:[],searchPosition:'priority'};}
function initialiseStreamlined(){
 const prior=career.ui.streamline;career.ui.streamline={decisions:[],seen:[],newsCursor:career.news.length,summaryCursor:career.news.length,summary:[],searchPosition:'priority',priorTrainingAssistant:prior?.priorTrainingAssistant??!!career.training.assistant};career.training.assistant=career.delegation?.training!==false;career.ui.ownerWelcome.open=true;career.ui.ownerWelcome.stage='letter';career.ui.ownerWelcome.returnTo=false;streamDecisionOpen=null;streamBudgetOpen=false;
 // Optional friendlies are omitted; already accepted fixtures remain part of the schedule.
 for(const f of career.friendlyInvitations||[])if(f.status==='offered')f.status='declined';
}
function switchManagementMode(mode){if(match||calendarAdvancing){toast('Finish the match or advancing first.');return;}if(!['streamlined','in-depth'].includes(mode)||mode===career.managementMode)return;
 if(mode==='streamlined'){streamState().priorTrainingAssistant=!!career.training.assistant;career.managementMode=mode;initialiseStreamlined();}
 else{career.delegation??={};career.delegation.training=career.training.assistant;career.training.assistant=streamState().priorTrainingAssistant??false;career.managementMode=mode;streamDecisionOpen=null;streamBudgetOpen=false;career.ui.ownerWelcome.open=false;}
 careerPanelOpen=false;section='hub';sub='lineup';save();render();toast(mode==='streamlined'?'Streamlined management enabled.':'In-depth management enabled.');
}
function managementModeSetting(){return `<section class="management-mode-setting"><h3>Management depth</h3><select class="select" data-management-mode aria-label="Management depth"><option value="streamlined" ${isStreamlined()?'selected':''}>Streamlined</option><option value="in-depth" ${!isStreamlined()?'selected':''}>In-depth</option></select><p class="compact-note">Switching retains your season and players.</p></section>${isStreamlined()?delegationSettings():''}`;}
function delegationSettings(){
 const choices=[
  ['training','Team training focus',career.training.assistant],
  ['renewals','Routine contract renewals',career.delegation?.renewals!==false],
  ['lineup','Matchday XI and bench',career.delegation?.lineup===true],
  ['matchday','Text commentary substitutions',career.delegation?.matchday!==false]
 ];
 return `<section class="management-mode-setting"><h3>Assistant responsibilities</h3>${choices.map(([key,label,delegated])=>`<label class="field">${label}<select class="select" data-delegation="${key}"><option value="manual" ${delegated?'':'selected'}>Manage myself</option><option value="assistant" ${delegated?'selected':''}>Delegate to assistant</option></select></label>`).join('')}<p class="compact-note">Routine renewals exclude key players and require a wage rise of 10% or less and four weeks of payroll in reserve. You can change the XI before kick-off. Substitutions in Watch on Pitch are manual.</p></section>`;
}
function activeDeskOffer(d){
 return career.offers.find(o=>o.id===d.playerId&&o.clubId===d.clubId&&o.fee===d.fee&&!!o.incoming===!!d.incoming&&['new','counter'].includes(o.status));
}
function streamDecisionValid(d){if(d.status!=='pending')return false;
 if(d.kind==='finance'&&career.balance>=0)return false;
 if(d.kind==='sale'&&(owner(d.playerId)!==career.clubId||(!career.transferList.includes(d.playerId)&&!playerState(d.playerId).request)))return false;
 if(d.kind==='loan-report'&&(!career.loans[d.playerId]||career.loans[d.playerId].currentReport?.date!==d.reportDate))return false;if(d.kind==='loan-enquiry')return owner(d.playerId)===career.clubId&&!career.loans[d.playerId];if(d.kind==='offer')return !!activeDeskOffer(d);if(d.kind==='contract')return owner(d.playerId)===career.clubId&&contractStatus(career,player(d.playerId)).days<=30;if(d.kind==='youth')return career.prospects.some(p=>p.id===d.playerId&&!p.promoted);if(d.kind==='injury')return owner(d.playerId)===career.clubId&&(playerState(d.playerId).injuryDays>0||playerState(d.playerId).suspensionMatches>0);return true;}
function streamPending(includeDeferred=false){return (career.ui.streamline?.decisions||[]).filter(d=>streamDecisionValid(d)&&(includeDeferred||!d.afterMatch||career.reports.length>=d.afterMatch)).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||a.date.localeCompare(b.date));}
function streamEnqueue(kind,key,title,data={}){const st=streamState();if(st.seen.includes(key))return;
 if(['investment','recruitment','finance','stadium-review'].includes(kind)){
  st.decisions=st.decisions.filter(d=>d.kind!==kind||d.status!=='pending');
 }
 st.seen.push(key);st.decisions.push({kind,key,title,date:career.date,status:'pending',...data});st.decisions=st.decisions.filter(d=>d.status==='pending').slice(-120);}
function streamAssistantRoutines(){
 const delegate=career.delegation?.renewals!==false,pool=squadPlayers(career.clubId),stars=new Set(pool.slice().sort((a,b)=>b.overall-a.overall).slice(0,3).map(p=>p.id));
 for(const p of pool){if(p.academy||career.loans[p.id]||contractStatus(career,p).days>30)continue;const demand=renewalDemand(career,p,2);if(delegate&&!stars.has(p.id)&&demand<=p.wage*1.10&&career.balance>=4*(weeklyWages()-p.wage+demand)){const result=renewContract(career,source,p.id,demand,2);if(result.error)streamEnqueue('contract',`contract:${p.id}:${contractEnd(career,p)}`,'Contract talks need attention',{playerId:p.id,urgent:contractStatus(career,p).days<=14});}else streamEnqueue('contract',`contract:${p.id}:${contractEnd(career,p)}`,'Contract decision',{playerId:p.id,urgent:contractStatus(career,p).days<=14});}
}
function streamCollectDecisions(){
 collectStadiumReviews();
 const st=streamState();
 for(const o of career.offers||[])if(['new','counter'].includes(o.status))streamEnqueue('offer',`offer:${o.id}:${o.clubId}:${o.fee}:${o.status}${o.counterSent?'@'+o.counterSent:''}`,o.incoming?'Signing decision':o.counterSent?'Counter accepted · confirm sale':'Transfer offer',{playerId:o.id,clubId:o.clubId,fee:o.fee,incoming:!!o.incoming,urgent:true});
 for(let i=st.newsCursor;i<career.news.length;i++){const n=career.news[i];if(['injury','suspension'].includes(n.kind)&&n.clubId===career.clubId&&career.reports.at(-1)?.date!==n.date)streamEnqueue('injury','availability:'+i,'Squad availability changed',{playerId:n.playerId,text:n.text,urgent:career.lineup.includes(n.playerId)});}
 st.newsCursor=career.news.length;
 if(career.balance<0)streamEnqueue('finance','finance:'+career.date.slice(0,7),'Club balance needs attention',{urgent:true});
 const month=career.date.slice(0,7),pool=squadPlayers(career.clubId),cover=squadCover(career,pool,slotsFor(career.formation));
 if(cover.rows.some(r=>r.status!=='covered')&&(cover.rows.some(r=>r.status==='short')||career.reports.length>=2)&&st.recruitmentCheckMonth!==month&&!st.seen.includes('recruit:'+month)){
  st.recruitmentCheckMonth=month;
  const rec=recruitmentRecommendations(career,source.players,slotsFor(career.formation),scoutKey(career.clubId));const rows=rec.rows.filter(x=>x.assessment.row?.status!=='covered'&&recommendationState(x)==='new').slice(0,3);if(rows.length)streamEnqueue('recruitment','recruit:'+month,'Suggested signings',{ids:rows.map(x=>x.p.id),roles:rows.map(x=>x.assessment.role)});
 }
 if(career.reports.length>=3){
  const weekly=pool.reduce((n,p)=>n+p.wage,0),affordable=['training','youth'].filter(kind=>{const q=investmentStatus(career,source,kind);return q.affordable&&career.balance-q.cost>=weekly*4;});
  if(affordable.length)streamEnqueue('investment','investment:'+month,'A chance to improve the club',{kinds:affordable});
  const prospect=(career.prospects||[]).filter(p=>!p.promoted&&!p.calledUp&&estimatedStars(p.potential)>=4).sort((a,b)=>b.potential-a.potential)[0];if(prospect)streamEnqueue('youth',`youth:${career.season}:${prospect.id}`,'A promising youngster',{playerId:prospect.id});
  const sale=pool.filter(p=>career.transferList.includes(p.id)||playerState(p.id).request).sort((a,b)=>b.wage-a.wage)[0];if(sale)streamEnqueue('sale',`sale:${career.season}:${sale.id}`,'Suggested sale',{playerId:sale.id});
 }
}
function processMutedDraws(){if(!career||notifyEnabled('draws'))return;let e,n=0;while((e=pendingDraw(career))&&n++<30){e.round.revealed=e.round.selections?.length??e.round.ties.length;e.round.eventSeen=true;e.round.partialReveal=false;}}
function streamProcessDraws(){processMutedDraws();let e,count=0;while((e=pendingDraw(career))&&count++<30){const r=e.round;if(r.entrants.includes(career.clubId)&&!career.ui.skipDrawPrompts?.[e.competition]&&!calendarIgnored('draw:'+e.competition)){drawFlowOpen=true;return true;}r.revealed=[CL_ID,UC_ID].includes(e.competition)?r.selections.length:r.ties.length;r.eventSeen=true;if(r.entrants.includes(career.clubId)){const tie=r.ties?.find(t=>[t.home,t.away].includes(career.clubId)),group=r.groups?.find(g=>g.clubs.includes(career.clubId));if(!calendarIgnored('draw:'+e.competition))streamEnqueue('draw',`draw:${career.season}:${e.competition}:${r.index}`,cupName(e.competition)+' · '+r.name,{text:tie?`You face ${clubName(tie.home===career.clubId?tie.away:tie.home)}.`:group?`Group ${group.name}: ${group.clubs.filter(id=>id!==career.clubId).map(clubName).join(', ')}.`:'Your club have a bye.'});}}return false;}
function streamRoutine(d){
 return !d.urgent&&['investment','recruitment','stadium-review','youth','sale','loan-report'].includes(d.kind);
}
function elsewhereDigest(){
 if(!career.schedule?.length)return '';
 const cutoff=addDays(career.date,-6),league=divisionOf(career),items=[],seen=new Set();
 for(const round of career.schedule){
  if(round.date<cutoff||round.date>career.date)continue;
  for(const f of round.fixtures){
   const {home,away,homeGoals:h,awayGoals:a}=f;
   if(f.friendly||!Number.isFinite(h)||!Number.isFinite(a)||!home||!away||[home,away].includes(career.clubId)||f.competition===league)continue;
   const derby=clubRivals(home,away),margin=Math.abs(h-a);
   const label=derby?'Rivals':margin>=4?'Big win':h+a>=6?'Goal rush':h===a&&h>=2?'Honours even':'';
   const key=[round.date,home,away].join('|');
   if(!label||seen.has(key))continue;
   seen.add(key);
   items.push({date:round.date,home,away,h,a,label,rank:(derby?8:0)+margin+h+a});
  }
 }
 const used=new Set(),picks=[];
 for(const x of items.sort((a,b)=>b.rank-a.rank||b.date.localeCompare(a.date))){
  if(used.has(x.home)||used.has(x.away))continue;
  picks.push(x);used.add(x.home);used.add(x.away);if(picks.length===3)break;
 }
 const deals=(career.news||[]).filter(n=>n.kind==='world-transfer'&&n.important&&n.date>=cutoff&&n.date<=career.date&&n.clubId!==career.clubId).slice(-2).reverse();
 return picks.length+deals.length?`<details class="desk-fold"><summary>Elsewhere this week · ${picks.length+deals.length}</summary>${picks.map(x=>`<article class="desk-item"><small>${fmtDate(x.date)} · ${x.label}</small><strong>${html(clubName(x.home))} ${x.h}–${x.a} ${html(clubName(x.away))}</strong></article>`).join('')}${deals.map(n=>`<article class="desk-item"><small>${fmtDate(n.date)} · Transfers</small>${html(n.text)}</article>`).join('')}</details>`:'';
}
function streamNextStop(target=null){
 return streamPending().find(d=>!calendarSkipDecision(d)&&(target||streamState().pauseSuggestions||!streamRoutine(d)));
}
function streamSetSummary(){
 const st=streamState(),fresh=career.news.slice(st.summaryCursor>career.news.length?0:st.summaryCursor??0);
 st.summaryCursor=career.news.length;
 const items=[],seen=new Set();
 for(const n of fresh){
  if(!n.text||n.clubId&&n.clubId!==career.clubId&&!n.reportDate&&(!n.playerId||owner(n.playerId)!==career.clubId))continue;
  if(!isClubNews(n)&&!['player-role','wages','commercial','contract-renewal','training','development','youth'].includes(n.kind))continue;
  if(n.kind==='manager-media'&&n.mediaKey&&career.managerMedia?.events?.some(e=>e.key===n.mediaKey&&e.status!=='pending')&&n.text.includes('press ask'))continue;
  const key=n.date+'|'+n.text;
  if(seen.has(key))continue;
  seen.add(key);
  items.push({date:n.date,text:n.text,kind:n.kind,eventId:n.eventId,reportDate:n.reportDate,playerId:n.playerId});
 }
 if(!items.length)return;
 const history=new Map();
 for(const item of [...(st.previousBriefs||[]),...(st.summary||[])]) {
  const key=item.date+'|'+item.text;
  if(!seen.has(key))history.set(key,item);
 }
 st.previousBriefs=[...history.values()].slice(-40);
 st.summary=items.slice(-40);
 st.briefDate=career.date;
}
function clubWatch(pressFirst=false){
 const table=standings(),me=table.findIndex(t=>t.id===career.clubId),ours=table[me];
 const cutoff=addDays(career.date,-7),league=divisionOf(career);
 const games=[],used=new Set();
 if(ours?.P){
  for(const round of career.schedule){
   if(round.date<cutoff||round.date>career.date)continue;
   for(const f of round.fixtures){
    if(f.friendly||f.kind==='playoff'||f.competition!==league||f.homeGoals==null||f.awayGoals==null||[f.home,f.away].includes(career.clubId))continue;
    const options=[f.home,f.away].map(id=>({id,rank:table.findIndex(t=>t.id===id),derby:clubRivals(career.clubId,id)}))
     .filter(x=>x.rank>=0&&(x.derby||Math.abs(x.rank-me)<=2))
     .sort((a,b)=>Number(b.derby)-Number(a.derby)||Math.abs(a.rank-me)-Math.abs(b.rank-me));
    if(options.length)games.push({...options[0],date:round.date,f});
   }
  }
 }
 const results=games.sort((a,b)=>b.date.localeCompare(a.date)||Number(b.derby)-Number(a.derby)||Math.abs(a.rank-me)-Math.abs(b.rank-me)).filter(g=>{
  if(used.has(g.id))return false;
  used.add(g.id);return true;
 }).slice(0,3).map(({date,id,rank,derby,f})=>{
  const t=table[rank],gap=t.Pts-ours.Pts,played=t.P-ours.P;
  const points=gap===0?'level on points':Math.abs(gap)+(Math.abs(gap)===1?' point':' points')+(gap>0?' ahead':' behind');
  const extra=played?', '+Math.abs(played)+(Math.abs(played)===1?' game':' games')+(played>0?' more':' fewer'):'';
  return `<article class="desk-item"><small>${fmtDate(date)} · ${derby?'Rivals':'Around us'}</small><strong>${html(clubName(f.home))} ${f.homeGoals}–${f.awayGoals} ${html(clubName(f.away))}</strong><span>${html(clubName(id))} are ${points}${extra}.</span></article>`;
 }).join('');
 const events=career.managerMedia?.events||[];
 const current=pendingMedia(career)||events.slice().reverse().find(e=>e.status==='responded'&&e.responseDate>=cutoff&&e.clubId===career.clubId);
 let press='';
 if(current){
  const change=current.changes?.supporters||0;
  const reaction=change>0?'Supporters welcomed your comments (+'+change+')':change<0?'Supporters took issue with your comments ('+change+')':'No change in supporter goodwill';
  press=`<button class="desk-item" data-action="media-open" data-key="${html(current.key)}"><small>${current.status==='pending'?'Press question waiting':'Press reaction'} · ${html(clubName(current.opponentId))}</small><strong>${html(current.managerName)}</strong><span>${current.status==='pending'?html(current.question||'The press want your response.'):reaction}</span></button>`;
 }
 return (pressFirst&&pendingMedia(career)?'':press)+(results?`<details class="desk-fold"><summary>League watch · #${me+1} · ${ours.Pts} pts</summary>${results}${routeCard('Full table','organiser','table')}</details>`:'');
}
function streamDesk(summary){
 const st=streamState(),all=streamPending(true),due=all.filter(d=>!d.afterMatch||career.reports.length>=d.afterMatch);
 const tabs=`<div class="desk-tabs"><button class="btn slim" data-action="stream-pending" aria-pressed="${!summary}">Decisions · ${due.length}</button><button class="btn slim" data-action="stream-summary" aria-pressed="${summary}">Club news</button></div>`;
 const card=d=>{
  const p=d.playerId&&(player(d.playerId)||career.prospects?.find(x=>x.id===d.playerId));
  const note=d.kind==='offer'?clubName(d.clubId)+' · '+fmtMoney(d.fee):d.kind==='finance'?fmtMoney(career.balance):d.kind==='contract'&&p?'Expires '+fmtDate(contractStatus(career,p).end):d.kind==='injury'?d.text:'';
  return `<button class="desk-item" data-action="stream-open-decision" data-key="${html(d.key)}"><small>${fmtDate(d.date)}${p?' · '+html(d.title):''}</small><strong>${html(p?.name||d.title)}</strong>${note&&note!==d.title?`<span>${html(note)}</span>`:''}</button>`;
 };
 const later=due.filter(streamRoutine).length>1&&nextFixture()?'<button class="btn slim" data-action="stream-defer-routine">Defer all suggestions until after the match</button>':'';
 const group=(title,list)=>list.length&&['Assistant suggestions','After the next match'].includes(title)?`<details class="desk-fold" ${title==='Assistant suggestions'&&due.every(streamRoutine)?'open':''}><summary>${title} · ${list.length}</summary>${title==='Assistant suggestions'?later:''}${list.map(card).join('')}</details>`:list.length?`<section class="${title==='Priority'?'desk-priority':''}"><h3>${title} · ${list.length}</h3>${list.map(card).join('')}</section>`:'';
 let body='';
 if(summary){
  const news=[...(st.summary||[])].reverse();
  const labels={injury:'Injury',suspension:'Suspension',transfer:'Transfer',offer:'Offer','contract-renewal':'Contract',loan:'Loan',sale:'Sale','club-story':'Club life','board-review':'Board','manager-media':'Press',training:'Training',development:'Development',youth:'Youth',wages:'Payroll',commercial:'Commercial'};
  const row=n=>{
   const story=n.kind==='club-story'&&n.eventId?career.clubLife?.stories?.find(s=>s.id===n.eventId):null;
   const action=n.reportDate&&career.reports.some(r=>r.date===n.reportDate)?`<button class="btn slim" data-action="news-report" data-date="${html(n.reportDate)}">Match report</button>`:
    ['injury','suspension'].includes(n.kind)?'<button class="btn slim" data-action="destination" data-destination="team">Review team</button>':story?'<button class="btn slim" data-action="open-club-events">Club events</button>':'';
   return `<article class="desk-item"><small>${fmtDate(n.date)} · ${n.reportDate?'Match':labels[n.kind]||'Club'}</small><span>${html(n.text)}</span>${story?.effects?actualEffects(story.effects):''}${action}</article>`;
  };
  const important=n=>n.reportDate||['injury','suspension','transfer','offer','contract-renewal','loan','sale','board-review'].includes(n.kind);
  const top=news.filter(important),rest=news.filter(n=>!important(n)),previous=[...(st.previousBriefs||[])].reverse();
  const fold=(title,rows)=>rows.length?`<details class="desk-fold"><summary>${title} · ${rows.length}</summary>${rows.map(row).join('')}</details>`:'';
  const urgent=due.filter(d=>d.urgent);
  const request=pendingMedia(career);
  body=(urgent.length?`<button class="btn slim desk-alert" data-action="stream-pending">Priority decisions · ${urgent.length}</button>`:'')+
   (request?`<button class="desk-item" data-action="media-open" data-key="${html(request.key)}"><small>Press request</small><strong>${html(request.question||'Respond to the press')}</strong></button>`:'')+
   (top.length?`<section class="desk-priority"><h3>Headlines</h3>${top.slice(0,4).map(row).join('')}${fold('More headlines',top.slice(4))}</section>`:'')+
   (rest.length?'<h3>Club updates</h3>'+rest.slice(0,top.length?1:3).map(row).join('')+fold('More updates',rest.slice(top.length?1:3)):'')+
   (news.length||request?'':'<p>No club news yet.</p>')+fold('Earlier briefings',previous)+clubWatch(true)+elsewhereDigest()+routeCard('League newsroom','organiser','news');
 }else{
  body=group('Priority',due.filter(d=>d.urgent))+group('For review',due.filter(d=>!d.urgent&&!streamRoutine(d)))+group('Assistant suggestions',due.filter(streamRoutine))+(due.length?'':'<p>Nothing needs your attention today.</p>')+group('After the next match',all.filter(d=>!due.includes(d)))+
  `<button class="btn slim" aria-pressed="${!!st.pauseSuggestions}" data-action="stream-toggle-suggestions">Stop for suggestions · ${st.pauseSuggestions?'On':'Off'}</button><p class="compact-note">Continue only. Calendar stops are set separately.</p>`;
 }
 return `<div class="club-desk">${tabs}${body}</div>`;
}
async function streamlinedContinue(target=null){
 if(target&&['all','key'].includes(career.ui.calendarSimulationMode))return simulateToDate(target);
 if(calendarAdvancing)return;if(match){if(match.phase==='report')closeMatchReport();else render();return;}if(career.matchday&&['results','table'].includes(career.matchday.phase)){continueMatchday();return;}if(outcomeCard){render();return;}if(career.ui.ownerWelcome.open){career.ui.ownerWelcome.open=false;}
 if(target&&(!/^\d{4}-\d{2}-\d{2}$/.test(target)||!Number.isFinite(Date.parse(target))||target<career.date)){toast('Choose today or a future date.');return;}
 beginCalendarJourney(target);calendarStopRequested=false;calendarRunTarget=target;calendarAdvancing=true;drawFlowOpen=false;career.ui.calendarJourney=target?{target,from:career.date,reason:'Continuing',paused:false}:null;render();let steps=0;
 try{while(calendarAdvancing&&!career.employment?.dismissal&&steps++<800){
  calendarProcessIgnoredDraws();processMutedDraws();if(firstWeekEventPending())break;if(calendarBoardReview()){boardReviewOpen=calendarBoardReview().id;break;}if(mediaToStop()){boardReviewOpen=null;mediaOpen=mediaToStop().key;break;}streamAssistantRoutines();if(streamProcessDraws())break;streamCollectDecisions();const decision=streamNextStop(target);if(decision){streamDecisionOpen=decision.key;break;}
  if(career.matchday){const ours=dayFixtures(career).find(f=>[f.home,f.away].includes(career.clubId)&&f.homeGoals===null);if(ours){calendarBatch=true;try{continueMatchday();}finally{calendarBatch=false;}if(match)break;}else{settleOtherFixtures(true);career.matchdaySeen=[...new Set([...(career.matchdaySeen||[]),career.date])];career.matchday=null;postMatchTable=false;}continue;}
  if(career.date===nextFixture()?.date){calendarBatch=true;try{startScheduledMatch(nextFixture());}finally{calendarBatch=false;}break;}
  if(!nextFixture()&&seasonReady(career)){careerPanelOpen=true;section='hub';sub='lineup';break;}
  if(target&&career.date>=target)break;
  const date=career.date;calendarBatch=true;try{advance();}finally{calendarBatch=false;}if(match)break;if(career.date===date&&!career.matchday&&!pendingDraw(career)){toast('Review the current event before continuing.');break;}
  if(steps%3===0){await new Promise(resolve=>setTimeout(resolve,0));}
 }}finally{calendarBatch=false;calendarAdvancing=false;calendarRunTarget=null;streamSetSummary();if(!calendarStopRequested&&target&&career.date<target)career.ui.calendarJourney={target,reason:'Stopped for an event.',paused:true};else career.ui.calendarJourney=null;if(!match&&!careerPanelOpen){section='hub';sub='lineup';}save();render();}
}
function streamApproach(){return career.order==='Attack'?'Attacking':career.order==='Protect lead'?'Defensive':'Balanced';}
function setStreamApproach(value){if(!['Attacking','Balanced','Defensive'].includes(value))return;career.style=value==='Defensive'?'Counter':value==='Attacking'?'High press':'Balanced';career.order=value==='Defensive'?'Protect lead':value==='Attacking'?'Attack':'Standard';}
function streamlinedTeamControls(inModal=false){
 const live=match?.phase==='live';
 const formationControl=live?'data-match-setting="formation"':'data-squad-formation';
 const issues=lineupIssues();
 const tired=career.lineup.filter(id=>id&&eligible(id)&&playerFitness(id)<80);
 const bench=career.bench.filter(id=>id&&eligible(id));
 const keeper=bench.some(id=>player(id)?.primary==='GK');
 const slots=slotsFor(career.formation);
 const unfamiliar=career.lineup.flatMap((id,i)=>id&&eligible(id)&&positionRatio(player(id),slots[i])<.75?[player(id).name+' is playing out of position at '+slots[i]+'.']:[]);
 const forwards=squadPlayers(career.clubId).filter(p=>p.primary!=='GK'&&!career.lineup.includes(p.id)&&eligible(p.id)&&positionRatio(p,'ST')>=.75).sort((a,b)=>selectionScore(b,'ST')-selectionScore(a,'ST'));
 const thin=slots.includes('ST')&&!forwards.length;
 const warning=issues.length||tired.length||unfamiliar.length||!keeper||thin;
 return `<section class="stream-team-controls">
  <label>Formation<select class="select" ${formationControl}>${formationOptions()}</select></label>
  <label>Approach<select class="select" data-stream-approach>${['Attacking','Balanced','Defensive'].map(x=>`<option ${streamApproach()===x?'selected':''}>${x}</option>`).join('')}</select></label>
  ${live?'':'<button class="btn slim" data-action="auto-lineup">Pick best XI</button>'}
  ${inModal?'':`<button class="btn slim" data-action="stream-find-player">Transfers</button>`}
 </section>
 <details class="selection-check ${warning?'review':''}" ${issues.length?'open':''}>
  <summary>${issues.length?'Selection needs attention':tired.length?tired.length+' below 80% fitness':unfamiliar.length?unfamiliar.length+' out of position':!keeper?'No reserve keeper':thin?'No spare striker':'XI ready'} · Bench ${bench.length}/${career.bench.length}</summary>
  ${issues.map(issue=>`<p>${html(issue)}</p>`).join('')}
  ${unfamiliar.map(note=>`<p>${html(note)}</p>`).join('')}
  ${tired.map(id=>`<p>${html(player(id).name)} · ${Math.round(playerFitness(id))}% fitness</p>`).join('')}
  ${slots.includes('ST')?`<p>Striker cover · ${forwards.map(p=>html(p.name)+(bench.includes(p.id)?' (bench)':' (reserves)')).join(', ')||'None available outside the XI. Consider playing one up front.'}</p>`:''}
  <p>${keeper?'Reserve keeper available.':'No reserve keeper.'}</p>
 </details>
`;
}
function teamExtras(inModal){return `${inModal?"":dressingRoomWatch()} ${inModal?'':`<details class="squad-planning-links"><summary>Development &amp; succession</summary>
  <button class="btn slim" data-action="route" data-section="squad" data-sub="succession">Succession plan</button>
  <button class="btn slim" data-action="open-development">Player development</button>
  <button class="btn slim" data-action="open-youth">Youth prospects</button>
 </details>`}
 ${formationGuide()}`;}
function streamlinedNav(){const pending=[...streamPending(),...(pendingBoardReview(career)?[{urgent:pendingBoardReview(career).urgent}]:[])],current=!careerPanelOpen?'stadium':section==='squad'?'team':section==='organiser'||section==='calendar'?'competitions':'stadium';return `<nav class="bottom-nav mobile-navigation streamlined-navigation" aria-label="Club navigation"><button class="bottom-advance" data-action="advance" ${calendarAdvancing?'disabled':''}>${advanceLabel()} ↗</button><div class="main-destinations">${[['stadium','Club'],['team','Team'],['competitions','Season']].map(([id,label])=>`<button class="${current===id?'active':''} ${id==='stadium'&&pending.length?(pending.some(d=>d.urgent)?'needs-urgent':'needs-review'):id==='team'&&!validLineup()?'needs-urgent':''}" data-action="destination" data-destination="${id}">${label}${id==='stadium'?attentionBadge(pending):id==='team'&&!validLineup()?attentionBadge([{urgent:true}]):''}</button>`).join('')}</div></nav>`;}
function streamlinedStadiumCard(){
 if(match||careerPanelOpen)return '';
 const next=nextFixture(),pending=streamPending(true),latest=career.reports.at(-1),due=pending.filter(d=>!d.afterMatch||career.reports.length>=d.afterMatch);
 const days = next ? Math.round((Date.parse(next.date) - Date.parse(career.date)) / 86400000) : null;
 const countdown = days === 0 ? 'Matchday' : days === 1 ? 'Tomorrow' : days > 1 ? 'In ' + days + ' days' : 'Next match';
 const fixture=next
  ?`<small>${countdown} · ${next.neutral?'Neutral':next.home===career.clubId?'Home':'Away'}</small><b>${html(clubName(opposition(next,career.clubId)))}</b><span>${fmtDate(next.date)} · ${next.kickoff||'15:00'}</span>`
  : seasonReady(career)?'<small>Season complete</small><b>Review your season</b>':'<small>No fixture scheduled</small><b>Season in progress</b>';
 return `<aside class="stadium-manager-card stream-club-card" aria-label="Club overview">
  <button class="next-fixture-card" data-action="${next?'opponent':'season-summary'}">${fixture}</button>
  <div class="club-overview-actions">
   ${boardShortcut()}
   ${routeCard('Club planning','hub','lineup')}
   ${validLineup()?'<button class="btn slim" data-action="stream-find-player">Transfers</button>':'<button class="btn slim needs-urgent" data-action="destination" data-destination="team">Fix line-up</button>'}
   ${pending.length?`<button class="btn slim ${due.some(d=>d.urgent)?'needs-urgent':''}" data-action="stream-pending">${due.length?(due.some(d=>d.urgent)?'Priority · '+due.filter(d=>d.urgent).length:'Decisions · '+due.length):'Deferred · '+pending.length}</button>`:''}
   ${latest?`<button class="btn slim" data-action="news-report" data-date="${latest.date}">Last match · ${latest.us}–${latest.them}</button>`:''}
   ${pendingMedia(career)?'<button class="btn slim needs-urgent" data-action="stream-summary">Press request</button>':(streamState().summary.length||career.reports.length)?'<button class="btn slim" data-action="stream-summary">Club news</button>':''}

  </div>
 </aside>`;
}
function streamlinedWorkspace(){workspaceTabs='';let content='',label='Club';if(section==='settings'){label='Options & Help';content=managementModeSetting()+calendarPromptPreferences()+drawPreferences()+audioControls()+'<club-screen-awake></club-screen-awake>'+notificationOptions()+backupControls()+'<button class="btn slim" data-action="owner-welcome">Season briefing →</button>'+streamlinedHelp();}
 else if(section==='finances'){label=sub==='contracts'?'Contracts & renewals':'Finances & funding';content=financesSection();}
 else if(section==='squad'){label=sub==='stream-market'?'Transfers':SQUAD_TABS.find(t=>t[0]===sub)?.[1]||'Team';content=sub==='stream-market'?streamlinedMarket():squadContent(SQUAD_TABS.some(t=>t[0]===sub)?sub:'lineup');if(sub==='lineup')content=`<details class="stream-team-reports"><summary>Team reports & advice</summary><div class="journey-actions">${['planning','coverage','training','conversations','profiles','statistics'].map(tab=>routeCard(SQUAD_TABS.find(t=>t[0]===tab)[1],'squad',tab)).join('')}</div></details>${content}`;}
 else if(section==='organiser'){label='Season';content=organiserSection();}
 else if(section==='calendar'){label='Calendar';content=calendarView();}
 else if(section==='facilities'){label='Stadium upgrade';content=facilitiesSection();}
 else if(section==='hub'&&['summary','pending'].includes(sub)){label='Club desk';content=streamDesk(sub==='summary');}
 else{content=`<div class="desk-tabs"><button class="btn slim" data-action="stream-pending">Decisions</button><button class="btn slim" data-action="stream-summary">Club news</button></div>${constructionStatus()}${boardHub()}${expectationsCard()}${squadPlanningPanel(true)}${leagueSituationPanel()}${routeCard('Finances & funding','finances','lineup')}${routeCard('Contracts & renewals','finances','contracts')}${routeCard('Match-week planner','organiser','week-plan')}${routeCard('League newsroom','organiser','news')}${routeCard('Season stories','organiser','stories')}${routeCard('Club records & history','organiser','club-history')}${routeCard('Season review archive','organiser','season-review')}<button class="btn slim" data-action="stadium-planning">Stadium planning →</button>${!nextFixture()&&seasonReady(career)?'<button class="btn primary" data-action="season-summary">Review season</button>':''}`;}
 return `<div class="workspace-head"><strong>${label}</strong>${section==='organiser'?workspaceTabs:''}${career.ui.ownerWelcome?.returnTo?'<button class="btn slim" data-action="welcome-back">← Briefing</button>':''}<button class="workspace-close" data-action="close-workspace" aria-label="Return to club" title="Return to club">×</button></div><div class="workspace-body" data-rotation-scroll="workspace-${section}-${sub}">${calendarJourneyCard()}${content}</div>`;
}
function streamlinedMarket(){return `<button class="btn slim" data-action="destination" data-destination="team">← Team</button>${marketStrip(career.date)}${transferDesk()}${marketNeeds()}${rumourMill()}<button class="btn slim" data-action="route" data-section="squad" data-sub="planning">Squad priorities</button>${recruitmentPanel()}${transferSearchPanel()}${loanManagementPanel()}`;}

function streamlinedWelcome(){return ownerWelcomeOverlay();}
function streamlinedHelp(){return (scottishCareer(career)?scottishRules():'')+'<details class="getting-started"><summary>Streamlined guide</summary><p>Club · Fixtures and decisions. Team · XI and tactics. Season · Tables and cups.</p><p>Continue advances every intervening day, including payroll, recovery, training and other results. It stops for matches and important decisions. Open Club planning and choose Decisions to see suggestions or switch on stops for them. Relevant draws offer a choice to watch selections or reveal the complete draw.</p><p>Close keeps a decision pending. Remind defers it until after the next match. Spending and transfers need confirmation.</p><p>Routine contracts are renewed only within a 10% wage rise and a four-week payroll cash reserve. Larger renewals are decisions; leaving one on rolling terms retains the existing wage. Use Options & Help to choose who manages training, routine renewals, the matchday XI and substitutions in text commentary.</p></details>';}
function streamlinedBudgetPanel(){if(!isStreamlined()||!streamBudgetOpen)return '';const weekly=weeklyWages();return `<div class="overlay stream-budget-overlay" role="dialog" aria-modal="true" aria-label="Club budget"><article class="modal"><h2>Club budget</h2>${cashForecastMarkup(weekly)}<div class="detail-row"><span>Balance</span><b>${fmtMoney(career.balance)}</b></div><div class="detail-row"><span>Weekly wages</span><b>${fmtMoney(weekly)}</b></div><div class="detail-row"><span>Weekly commercial income</span><b>${fmtMoney(commercialIncome(career,myClub()))}</b></div><div class="detail-row"><span>Weekly club running costs</span><b>${fmtMoney(runningCosts(myClub(),career))}</b></div><div class="detail-row"><span>Transfer funds after four payrolls</span><b>${fmtMoney(transferFunds(career.balance,weekly))}</b></div><p>Accounts settle on Mondays. Signing suggestions reserve four weeks of payroll.</p><details class="stream-investments"><summary>Training & youth investment</summary>${youthFinance()}</details><button class="btn primary" data-action="stream-budget-close">Back to club</button></article></div>`;}
function streamlinedDecisionPanel(){if(!isStreamlined()||!streamDecisionOpen||match)return '';const d=streamPending(true).find(x=>x.key===streamDecisionOpen);if(!d)return '';const p=player(d.playerId);let body='',actions='';
 if(d.kind==='offer'){const a=d.incoming?null:saleReview(p,d.fee);
 const live=career.offers.filter(b=>!b.incoming&&b.id===p.id&&['new','counter'].includes(b.status));
 const warning=!d.incoming&&live.some(b=>b.clubId===d.clubId&&b.pull);
 body=`${!d.incoming&&live.length>1?'<p>Competing bids · Review to compare</p>':''}${warning?'<p>Keen to move · Review for retention options.</p>':''}<h3>${namedPlayer(p)}</h3><p>${d.incoming?'Selling club asks':'Offer from '+html(clubName(d.clubId))+':'} ${fmtMoney(d.fee)} · ${fmtMoney(p.wage)}/week</p>${a?`<p><b>Assistant:</b> ${html(a.verdict)}.</p><p>${html(a.reasons[0]||'')}</p>`:'<p>Review the squad and financial impact before signing.</p>'}`;actions='<button class="btn primary" data-action="stream-review-offer">Review transfer →</button><button class="btn" data-action="stream-decline-offer">Decline offer</button>';}
 else if(d.kind==='loan-enquiry'){body=`<p>${html(d.text)}</p><p>Review duration, wage share and recall terms before deciding. Playing time is an expectation, not a guarantee.</p>`;actions=`<button class="btn primary" data-action="review-loan-enquiry" data-player="${d.playerId}" data-key="${d.key}">Review loan</button><button class="btn" data-action="stream-dismiss">Keep at the club</button>`;}
 else if(d.kind==='loan-report'){body=loanReportContent(d.playerId);actions='<button class="btn primary" data-action="stream-loan-report">Review loan report</button><button class="btn" data-action="stream-dismiss">Got it</button>';}
 else if(d.kind==='injury'){body=`<p>${html(d.text)}</p><p>Review your XI and bench before the next match.</p>`;actions='<button class="btn primary" data-action="stream-review-team">Review team →</button>';}
 else if(d.kind==='draw'){body=`<p>${html(d.text)}</p><p>Fixtures and the full competition remain available under Season.</p>`;actions='<button class="btn primary" data-action="stream-dismiss">Got it</button>';}
 else if(d.kind==='recruitment'){body='<p>Your scouts have found affordable cover, possible upgrades or development options.</p>'+d.ids.map((id,i)=>{const x=player(id);return `<div class="stream-player-choice"><b>${html(x.name)} · ${d.roles[i]}</b><small>Age ${x.age} · ${scoutSigningProfile(x)}</small><span>${fmtMoney(estimatedBid(x,career))} estimated fee · ${fmtMoney(x.wage)}/week</span>${recruitmentContext(x,d.roles[i])}<button class="btn slim" data-action="stream-signing" data-id="${id}" data-role="${d.roles[i]}">Review signing →</button></div>`;}).join('');actions='<button class="btn" data-action="stream-dismiss">Keep the current squad</button>';}
 else if(d.kind==='contract'){const demand=renewalDemand(career,p,2),weekly=weeklyWages();body=`<h3>${namedPlayer(p)}</h3><p>Contract ends ${fmtDate(contractEnd(career,p))}.</p><div class="detail-row"><span>Weekly wage</span><b>${fmtMoney(p.wage)} → ${fmtMoney(demand)}</b></div><p>Two-year offer. No signing fee; the new wage starts with the next payroll.</p>${career.balance<4*(weekly-p.wage+demand)?'<p class="decision-alert">Your cash would cover fewer than four weekly payrolls.</p>':''}`;body+=patiencePanel(p);actions=`<button class="btn" data-action="renew-player" data-id="${p.id}">Negotiate terms</button>`+'<button class="btn primary" data-action="stream-renew-contract">Agree two-year renewal</button><button class="btn" data-action="stream-dismiss">Keep on current / rolling terms</button>';}
 else if(d.kind==='investment'){body='<p>You could invest while retaining four weekly payrolls in cash. Nothing is spent until you confirm.</p>'+d.kinds.map(kind=>{const q=investmentStatus(career,source,kind);return `<div class="stream-player-choice"><b>${q.title} · ${q.level} → ${q.target}★</b><span>${fmtMoney(q.cost)}</span><button class="btn slim" data-action="stream-investment" data-kind="${kind}">Review investment →</button></div>`;}).join('');actions='<button class="btn" data-action="stream-dismiss">Save the money</button>';}
 else if(d.kind==='stadium-review'){body=stadiumReviewStats();actions='<button class="btn primary" data-action="stream-stadium-review">Review upgrades</button>'+(d.stage==='mid'?'<button class="btn" data-action="stream-stadium-later">Remind me at season end</button>':'')+'<button class="btn" data-action="stream-dismiss">Keep the stadium as it is</button>';}
 else if(d.kind==='youth'){const prospect=career.prospects.find(p=>p.id===d.playerId);body=`<h3>${namedPlayer(prospect)}</h3><p>${prospect.primary} · Age ${prospect.age}</p><p>${youthReadinessText(prospect)}</p><p>Estimated potential ${estimatedStars(prospect.potential)}★</p>${youthAdvicePanel(prospect)}<p>A trial adds wages while registered. Promotion keeps him on senior terms.</p><p>Weekly wage: ${fmtMoney(prospect.wage)}</p>`;actions='<button class="btn" data-action="stream-call-up">Trial call-up</button><button class="btn primary" data-action="stream-promote">Promote to squad</button><button class="btn" data-action="stream-dismiss">Stay in academy</button>';}
 else if(d.kind==='sale'){body=`<h3>${namedPlayer(p)}</h3><p>${html(playerState(p.id).reason)} · ${fmtMoney(p.wage)}/week.</p><p>Estimated value ${fmtMoney(transferValue(p))}. Listing invites offers; it does not sell him automatically.</p>`;actions='<button class="btn primary" data-action="stream-list-sale">List for transfer</button><button class="btn" data-action="stream-dismiss">Keep him</button>';}
 else{body=`<p>Your club balance is ${fmtMoney(career.balance)}. Weekly wages are ${fmtMoney(weeklyWages())}.</p><p>Consider sales and avoid optional spending until the balance recovers.</p>`;actions='<button class="btn primary" data-action="stream-dismiss">Understood</button>';}
 return `<div class="overlay stream-decision-overlay" role="dialog" aria-modal="true" aria-label="Management decision"><article class="modal"><button class="panel-close" data-action="stream-decision-close" aria-label="Close; leave decision pending">×</button><span class="eyebrow">${d.urgent?'Important decision':'Club update'} · ${fmtDate(d.date)}</span><h2>${html(d.title)}</h2>${body}${!d.urgent?calendarStopControls(d.kind,d.key):''}<div class="modal-actions">${actions}${d.afterMatch>career.reports.length?'<button class="btn ghost" data-action="stream-restore">Move back to decisions</button>':d.kind!=='draw'?'<button class="btn ghost" data-action="stream-defer" >Remind me after match</button>':''}</div></article></div>`;
}
function handleStreamlinedAction(el){const action=el.dataset.action;
 if(action==='finish-team'){
  const team=el.closest('.stream-match-team');
  team.open=false;
  team.querySelector('summary').focus({preventScroll:true});
  root.querySelector('.cl-kickoff')?.scrollIntoView({block:'start'});
  return true;
 }
 if(Date.now()<spotlightClickUntil&&el.closest('[data-spotlight]')){event.preventDefault();return;}if(!action.startsWith('stream-'))return false;if(calendarAdvancing)return true;
 if(!isStreamlined())return true;const d=streamPending(true).find(x=>x.key===streamDecisionOpen),done=()=>{if(d)d.status='done';streamDecisionOpen=null;};
 if(action==='stream-defer-routine'){
  const rows=streamPending().filter(streamRoutine);
  if(!rows.length||!nextFixture())return true;
  for(const item of rows)item.afterMatch=career.reports.length+1;
  save();render();toast('Suggestions moved to after the next match.');return true;
 }
 if(action==='stream-toggle-suggestions'){const st=streamState();st.pauseSuggestions=!st.pauseSuggestions;save();render();return true;}
 if(action==='stream-pending'||action==='stream-summary'){openRoute('hub',action==='stream-summary'?'summary':'pending');return true;}
 if(action==='stream-find-player'){openRoute('squad','stream-market');return true;}
 if(action==='stream-budget'){streamBudgetOpen=true;render();return true;}if(action==='stream-budget-close'){streamBudgetOpen=false;render();return true;}
 if(action==='stream-open-decision'){streamDecisionOpen=el.dataset.key;render();return true;}if(action==='stream-decision-close'){streamDecisionOpen=null;render();return true;}
 if(!d)return true;
 if(action==='stream-restore'){delete d.afterMatch;streamDecisionOpen=null;}
 else if(action==='stream-defer'){d.afterMatch=career.reports.length+1;streamDecisionOpen=null;}
 else if(action==='stream-dismiss')done();
 else if(action==='stream-loan-report'){loanReportPlayer=d.playerId;done();}
 else if(action==='stream-review-team'){done();openRoute('squad','lineup');return true;}
 else if(action==='stream-review-offer'){transferReview=activeDeskOffer(d)||null;streamDecisionOpen=null;}
 else if(action==='stream-decline-offer'){const o=career.offers.find(o=>o.id===d.playerId&&o.clubId===d.clubId&&o.fee===d.fee);if(o)declineBid(career,source,o);done();}
 else if(action==='stream-signing'){transferReview={id:el.dataset.id,clubId:owner(el.dataset.id),incoming:true,fee:estimatedBid(player(el.dataset.id),career),role:el.dataset.role,bid:true};done();}
 else if(action==='stream-investment'){fundingReview=el.dataset.kind;done();}
 else if(action==='stream-stadium'){done();openRoute('facilities');return true;}
 else if(action==='stream-renew-contract'){const p=player(d.playerId),result=renewContract(career,source,p.id,renewalDemand(career,p,2),2);if(result.error){toast(result.error);return true;}done();outcomeCard={title:'Contract renewed',rows:[['Player',p.name],['Weekly wage',fmtMoney(result.wage)],['Contract ends',fmtDate(result.end)]],note:'The new wage applies to the next payroll.'};}
 else if(action==='stream-stadium-review'){done();openStadiumPlanning();return true;}
 else if(action==='stream-stadium-later'){done();toast('We’ll review the stadium again at season end.');}
 else if(action==='stream-call-up'){const error=callUpProspect(career,source,d.playerId);if(error){toast(error);return true;}done();toast('Called up; available in reserves.');}
 else if(action==='stream-promote'){const error=promoteProspect(career,source,d.playerId);if(error){toast(error);return true;}done();toast('Promoted to your squad.');}
 else if(action==='stream-list-sale'){career.transferList=[...new Set([...career.transferList,d.playerId])];done();toast('Listed for transfer. Offers still need your approval.');}
 save();render();return true;
}

function streamlinedPlayerPanel(){const p=player(instructionPlayer);if(!p||owner(p.id)!==career.clubId)return '';return `<article class="player-panel" role="dialog" aria-label="Player details"><button class="panel-close" data-action="close-player-panel" aria-label="Close player details">×</button><h3>${namedPlayer(p)}</h3>${attributePanel(p)}<p>${p.primary} · Age ${p.age} · ${p.overall} OVR · ${playerFitness(p.id)}% condition</p><p>${html(clubAvailability(p.id))} · ${fmtMoney(p.wage)}/week</p><p>${html(playerState(p.id).reason||'')}</p>${!match&&!p.academy?`<button class="btn slim" data-action="renew-player" data-id="${p.id}">Negotiate contract</button><button class="btn slim" data-action="offer-loan" data-player="${p.id}">Review outgoing loan</button>`:''}</article>`;}

let preparingCareerPitch=false;
const canWatchOnPitch=()=>match?.kind==='league'&&!match.friendly&&!match.neutral;
function coverRoles(p){
 return p.primary==='GK'?[]:Object.keys(p.positions||{}).filter(r=>r!==p.primary&&r!=='GK'&&positionRatio(p,r)>=.75).sort((a,b)=>p.positions[b]-p.positions[a]);
}
function roleTags(p){
 const other=coverRoles(p);
 return '<strong class="native-role">'+html(p.primary)+'</strong>'+(other.length?' <span class="cover-roles" aria-label="Also plays '+other.join(', ')+'">'+other.join(' · ')+'</span>':'');
}
function teamColumn(id,ids,shape,side){
 const slots=slotsFor(shape),rank=r=>r==='GK'?0:['LB','CB','RB'].includes(r)?1:r==='ST'?3:2;
 const rows=ids.map((pid,i)=>({p:player(pid),r:slots[i]})).sort((a,b)=>rank(a.r)-rank(b.r));
 return '<section><small>'+side+' · '+html(shape)+'</small><h3>'+html(clubName(id))+'</h3>'+rows.map(({p,r})=>{
  if(!p)return '<div>Vacant</div>';
  const name=p.name.replace(/^(\S)\S*\s+/,'$1. ');
  return '<div title="'+html(p.name)+'"><b>'+(p.number||'')+'</b><span>'+html(name)+'</span><small>'+roleTags(p)+(r!==p.primary?' → '+html(r):'')+'</small></div>';
 }).join('')+'</section>';
}
let kickoffMatch=null;
function showTeams(control){
 if(!validLineup()){toast('Select eleven available starters, including a goalkeeper.');return;}
 if(document.querySelector('.xi-preview'))return;
 const game=match,rival=opposition(game,career.clubId),shape=clubShape(rival),opponent=bestLineup(rival,shape);
 if(!game.watchPitch&&game.phase==='confirm')opponent.lineup=game.oppLineup;
 const column=(id,side)=>id===career.clubId?teamColumn(id,career.lineup,career.formation,side):teamColumn(id,opponent.lineup,shape,side);
 const box=document.createElement('dialog');
 box.className='xi-preview';
 box.setAttribute('aria-label','Starting elevens');
 box.innerHTML='<header>'+html(matchVenue().name)+' · '+html(game.kickoff||'')+'</header><main>'+column(game.home,'Home')+column(game.away,'Away')+'</main><footer><button class="btn">Back</button><button class="btn primary">Kick off</button></footer>';
 box.onclose=()=>box.remove();
 box.querySelector('button').onclick=()=>box.close();
 box.querySelector('footer button:last-child').onclick=()=>{
  box.close();box.remove();
  if(match!==game||!['choice','confirm'].includes(game.phase)||!validLineup())return;
  if(game.watchPitch){void openCareerPitch(control,opponent);return;}
  if(game.phase==='choice')beginMatch('watch',{defer:true,opponentLineup:opponent.lineup});
  confirmSelectedLineup();
 };
 document.body.append(box);box.showModal();
}
async function openCareerPitch(control=null,announced=null){
 if(preparingCareerPitch||!['choice','confirm'].includes(match?.phase)||!canWatchOnPitch())return;
 if(!validLineup()){toast('Select eleven available starters, including a goalkeeper. Bench places may be left empty.');return;}
 const fixture=match;
 preparingCareerPitch=true;
 const label=control?.textContent;
 if(control){control.disabled=true;control.textContent='Opening match…';}
 try{
  const {createCareerPitch}=await import('./career-pitch.js?v=1.260.0');
  if(view!=='career'||match!==fixture||!['choice','confirm'].includes(match.phase)||!validLineup())return;
  const rival=opposition(match,career.clubId);
  const ids=[career.clubId,rival],homeSide=ids.indexOf(match.home);
  const opponent=announced??bestLineup(rival,clubShape(rival));
  if(opponent.lineup.some(id=>!id)){toast('The opponent needs eleven available players.');return;}
  const selected=id=>({...player(id),fitness:playerFitness(id),instruction:playerState(id).instruction});
  const sides=ids.map((id,team)=>{
   const picks=team?opponent:career;
   return {club:{...club(id),name:clubName(id)},shape:clubShape(id),style:clubStyle(id),
    starters:picks.lineup.map(selected),bench:picks.bench.filter(Boolean).map(selected)};
  });
  if(homeSide<0)return;
  const sim=createCareerPitch(sides,homeSide,Date.now(),career.order);
  if(match.phase==='choice')beginMatch('watch',{defer:true,opponentLineup:opponent.lineup});
  match.oppLineup=[...opponent.lineup];
  match.oppStarters=[...opponent.lineup];
  match.assistant=false;
  kickoffMatch=match;
  confirmSelectedLineup({sim,clubs:ids,homeSide,shirts:sides.map(side=>side.club)});
 }catch(error){console.error(error);toast('The pitch view could not open.');}
 finally{
  preparingCareerPitch=false;
  if(control?.isConnected){control.disabled=false;control.textContent=label;}
 }
}

function activePitchFrame(frame){
 return view==='career'&&match?.phase==='live'&&match.pitch&&
  root.querySelector('[data-career-pitch]')?.contentWindow===frame;
}

globalThis.clublineCareerPitch={
 ground(frame){return activePitchFrame(frame)?venueSceneSvg('broadcast','live'):null},
 open(frame){
  if(!activePitchFrame(frame))return null;
  const autoKick=kickoffMatch===match;
  kickoffMatch=null;
  const roles=Object.fromEntries([...career.lineup,...career.bench].filter(Boolean).map(playerId=>player(playerId)).filter(Boolean).map(p=>[p.id,{primary:p.primary,cover:coverRoles(p)}]));
  return {...structuredClone(match.pitch),autoKick,roles};
 },
 checkpoint(frame,state,exit=false,playback=null){
  if(!activePitchFrame(frame))return false;
  match.pitch.sim=structuredClone(state);
  if(playback){
   const {view,speed,sound}=playback;
   match.pitch.playback={view:['full','highlights','extended'].includes(view)?view:'highlights',
    speed:[1,2,4,8].includes(speed)?speed:2,sound:sound!==false,
    ...normalisePitchContinuity(playback,state.time)};
  }
  match.minute=state.fullMatch?.half===2?Math.min(90,45+Math.floor((state.time-(state.fullMatch.secondStart??state.duration-2700))/60)):Math.min(45,Math.floor(state.time/60));
  match.homeGoals=state.score[match.pitch.homeSide];
  match.awayGoals=state.score[1-match.pitch.homeSide];
  const saved=save();
  if(saved&&exit){view='title';render();}
  return saved;
 },
 async finish(frame,state){
  if(!activePitchFrame(frame)||state.phase!=='ended')return false;
  const {careerPitchResult}=await import('./career-pitch.js?v=1.260.0');
  if(!activePitchFrame(frame))return false;
  const fixture=career.schedule.filter(r=>r.date===match.fixtureDate).flatMap(r=>r.fixtures)
   .find(f=>f.home===match.home&&f.away===match.away&&f.competition===match.competition);
  if(!fixture||fixture.homeGoals!==null)return false;
  const {played,injured,...result}=careerPitchResult(state,match.pitch.clubs,match.pitch.homeSide);
  const ours=new Set(state.players.filter(p=>p.team===0).map(p=>p.rosterId));
  Object.assign(match,result,{minute:90,injured,participants:Object.fromEntries(Object.entries(played).filter(([id])=>ours.has(id))),
   pitchOpposition:Object.fromEntries(Object.entries(played).filter(([id])=>!ours.has(id))),
   pitchFitness:Object.fromEntries(state.players.filter(p=>played[p.rosterId]).map(p=>[p.rosterId,Math.round(p.energy)]))});
  for(const id of new Set(injured))applyInjury(id,'Match injury');
  finishMatch();
  render();
  if(saveWarning)toast(saveWarning);
  return true;
 }
};

function confirmSelectedLineup(pitch=null){if(!validLineup()){toast('Select eleven available starters, including a goalkeeper. Bench places may be left empty.');return}updateChecklist(career,managerItems());setChecklistChecked(career,'lineup',true);scoutedPlayer=null;opponentScoutExpanded=false;match.lineup=[...career.lineup];match.bench=[...career.bench];match.participants=Object.fromEntries(match.lineup.map(id=>[id,{start:0,end:null}]));match.phase='live';if(pitch){match.pitch=pitch;match.paused=true;}selectedPlayer=null;selectedSlot=null;match.pendingSubIndex=null;ensureMatchStats(match);match.speed=4;match.drawerOpen=false;match.startConditions=Object.fromEntries([...match.lineup,...match.oppLineup].filter(Boolean).map(id=>[id,playerFitness(id)]));career.time=match.kickoff||'15:00';match.events.push({minute:0,type:'info',text:'Kick-off! The match is underway.'});captureMatchTactics();save();render()}

function pitchCommentaryChoice(){
 if(!canWatchOnPitch())return '';
 return `<button class="btn" data-action="watch-commentary" ${isStreamlined()&&!validLineup()?'disabled':''}>Text match${isStreamlined()?'<small class="cl-sub-mode">'+(match.assistant?'Auto subs':'Manual subs')+'</small>':''}</button>`;
}
function matchFormStrip(){
 const teams=[match.home,match.away],history=[[],[]];let previous=null;
 for(const round of career.schedule||[]){
  if(round.date>career.date)continue;
  for(const f of round.fixtures){
   if(f.friendly||!Number.isFinite(f.homeGoals)||!Number.isFinite(f.awayGoals))continue;
   if(teams.includes(f.home)&&teams.includes(f.away)&&(!previous||previous.date<round.date))previous={...f,date:round.date};
   for(const [index,id] of teams.entries()){
    if(f.home!==id&&f.away!==id)continue;
    const margin=(f.homeGoals-f.awayGoals)*(f.home===id?1:-1);
    history[index].push({date:round.date,result:margin>0?'W':margin<0?'L':'D'});
   }
  }
 }
 const occasion=match.friendly?'Friendly':match.kind==='playoff'?'Play-off':match.replay?'Cup replay':match.kind==='cup'?'Cup tie':match.kind==='league'&&!history.some(list=>list.length)?'First competitive fixture':'';
 const banner=occasion?`<div class="cl-occasion">${occasion}</div>`:'';
 if(!history.some(list=>list.length))return banner;
 const form=history.map((list,i)=>`<span aria-label="${html(clubName(teams[i]))}">${list.sort((a,b)=>a.date.localeCompare(b.date)).slice(-5).map(x=>`<b class="form-${x.result}">${x.result}</b>`).join('')||'–'}</span>`);
 let note='';
 if(previous&&!match.friendly)note='Last meeting · '+html(clubName(previous.home))+' '+previous.homeGoals+'–'+previous.awayGoals+' '+html(clubName(previous.away));
 else if(!match.friendly){
  for(const [i,list] of history.entries()){
   const last=list.slice(-5).reverse(),streak=last.findIndex(x=>x.result!==last[0].result),n=streak<0?last.length:streak;
   if(n>=3){note=html(clubName(teams[i]))+' · '+({W:'Won',L:'Lost',D:'Drew'}[last[0].result])+' the last '+n;break;}
  }
 }
 return banner+`<div class="cl-form-strip">${form[0]}<small>Last 5</small>${form[1]}</div>${note?`<div class="cl-form-note">${note}</div>`: ''}`;
}
function streamlinedMatchChoice(){
 const ready=validLineup(),venue=matchVenue();
 return `<div class="cl-kickoff"><span class="eyebrow">${match.kind==='cup'?cupStage(match):match.friendly?'Friendly':ownDivisionName()} · ${fmtDate(career.date)}</span>
 <div class="scoreline"><span>${html(clubName(match.home))}</span><strong>${html(match.kickoff||'v')}</strong><span>${html(clubName(match.away))}</span></div>
 ${career.schedule?.length?matchFormStrip():''}<small>${html(venue.name)}${match.neutral?' · Neutral':''} · ${matchCapacityLabel(venue)}</small></div>
 ${matchReadinessBrief()}
 <details class="stream-match-team" ${!ready||root.querySelector('.stream-match-team[open]')?'open':''}><summary>${ready?'Team & tactics · '+html(career.formation):'Fix selection'}</summary>${lineupEditor(true)}
 ${ready?'<button class="btn cl-done" data-action="finish-team">Back to kick-off</button>':''}</details>${canWatchOnPitch()?'':'<p class="compact-note">'+(match.assistant?'Assistant makes subs':'You make subs')+'</p>'}<div class="modal-actions report-continue match-choice-actions"><button class="btn primary" data-action="watch-match" ${!ready?'disabled':''}>Watch match</button>${pitchCommentaryChoice()}<button class="btn" data-action="simulate-match" ${!ready?'disabled':''}>Simulate</button><button class="btn ghost" data-action="close-choice">Back to club</button></div>`;}

// Mobile overview and squad helpers.
function reservePicker(pool){return `<label class="field reserve-picker">Choose a reserve<select class="select" data-reserve-picker aria-label="Choose a reserve player"><option value="">Select player, then tap an XI or bench place</option>${pool.map(p=>`<option value="${p.id}" ${selectedPlayer===p.id?'selected':''} ${!eligible(p.id)?'disabled':''}>${html(p.name)} · ${p.primary} · ${p.overall} OVR · ${playerFitness(p.id)}%${!eligible(p.id)?' · unavailable':''}</option>`).join('')}</select></label>`;}
function youthCallupPanel(short=false){const prospects=career.prospects.filter(p=>!p.promoted);return `<details class="youth-callups" ${short?'open':''}><summary>${short?'Need cover? Call up a youth player':'Youth squad · call-ups & returns'}</summary><p class="compact-note">Temporary call-ups occupy a registration place and add the displayed weekly wage while in the senior squad. Return them between matches. Permanent promotion retains senior terms and cannot be undone here.</p>${prospects.map(p=>`<div class="youth-callup-row"><span><b>${namedPlayer(p)}</b><small>${roleTags(p)} · Age ${p.age} · ${youthReadinessText(p)} · ${estimatedStars(p.potential)}★ potential · ${fmtMoney(player(p.id)?.wage||p.wage)}/week${p.calledUp?' · Called up':''}</small></span><button class="btn slim" data-action="${p.calledUp?'return-youth':'call-up-youth'}" data-id="${p.id}">${p.calledUp?'Return to youth':'Call up'}</button><details><summary>Permanent promotion</summary><p class="compact-note">Keep this player permanently in the senior squad at ${fmtMoney(player(p.id)?.wage||p.wage)}/week. This removes the temporary return option.</p><button class="btn slim" data-action="permanent-youth" data-id="${p.id}">Confirm permanent promotion</button></details></div>`).join('')||'<p>No academy prospects available.</p>'}</details>`;}
function goalTimeline(r,home,away){
 const goals=(r.events||[]).filter(e=>e.type==='goal'&&(e.team===home||e.team===away)).sort((a,b)=>a.minute-b.minute);
 if(!goals.some(g=>g.finishText))return '';
 let h=0,a=0;
 const rows=goals.map(g=>{
  const level=h===a;
  if(g.team===home)h++;else a++;
  const label=h===a?'Equaliser':level&&h+a>1?'Takes the lead':'';
  const minute=g.addedLabel?html(g.addedLabel)+'′':clockLabel(g.minute);
  const assist=!g.ownGoal&&g.assistId&&g.assistId!==g.playerId?player(g.assistId)?.name:null;
  const sourceLabel=new Map([['square-ball','Squared by'],['corner','Corner from'],['cross','Cross by'],['cutback','Cut back by'],['through-ball','Through ball from'],['one-two-return','Return pass from'],['long-ball','Long ball from']]).get(g.setup)||'Assist by';
  return `<li style="padding:9px 0;border-top:1px solid #526778;overflow-wrap:anywhere">
   <b style="color:#ffe08a">${minute} · ${h}–${a}</b> · ${html(clubName(g.team))}${label?' · '+label:''}
   <div><strong>${html(player(g.playerId)?.name||'Unknown player')}</strong>${g.ownGoal?' (OG)':''}${assist?' · '+sourceLabel+' <strong>'+html(assist)+'</strong>':''}</div>
   ${g.finishText?html(g.finishText):''}</li>`;
 }).join('');
 return `<details class="report-details"><summary style="min-height:44px;align-content:center">How the goals went in</summary><ol style="list-style:none;padding:0;margin:0">${rows}</ol></details>`;
}
function reportScoreEvents(r){const home=r.homeId||(r.home?career.clubId:r.opponent),away=r.awayId||(r.home?r.opponent:career.clubId);return `<div class="score-events" aria-label="Goals and sending offs">${[home,away].map(team=>{const events=(r.events||[]).filter(e=>e.team===team&&['goal','red'].includes(e.type)).sort((a,b)=>a.minute-b.minute),goals=new Map(),reds=[];for(const e of events){if(e.type==='red')reds.push(e);else{const key=e.playerId;
 const goalsByPlayer=goals.get(key)||[];
 goalsByPlayer.push(e);
 goals.set(key,goalsByPlayer);}}return `<section class="score-event-team"><h3>${html(clubName(team))}</h3>${[...goals.values()].map(entries=>`<p class="score-event goal"><span class="score-event-label" aria-label="Goal"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#fff" stroke="#244354"/><path d="M8 4l3 2-1 4H6L5 6zM2 5l3 1M11 6l3-1M6 10l-2 3M10 10l2 3" fill="#244354" stroke="#244354" stroke-width="1"/></svg></span><span>${html(player(entries[0].playerId)?.name||'Unknown player')}${entries.map(goal=>`<small class="goal-detail"><b>${goal.addedLabel?html(goal.addedLabel)+'′':clockLabel(goal.minute)}</b>${goal.ownGoal?' (own goal)':goal.delivery==='penalty'?' (pen)':''}${!goal.ownGoal&&goal.assistId&&goal.assistId!==goal.playerId?` · Assist: ${html(player(goal.assistId)?.name||'Unknown player')}`:''}</small>`).join('')}</span></p>`).join('')}${reds.map(e=>`<p class="score-event red"><span class="score-event-label" aria-label="Sent off"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="1" width="10" height="14" rx="1" fill="#e54059" stroke="#ff9cab"/></svg></span><span>${html(player(e.playerId)?.name||'Unknown player')}${e.secondYellow?' (2nd yellow)':''}</span><b>${e.addedLabel?html(e.addedLabel)+'′':clockLabel(e.minute)}</b></p>`).join('')}${events.length?'':'<p class="muted">No goals or dismissals</p>'}</section>`;}).join('')}</div>${goalTimeline(r,home,away)}`;}

function liveActionFeed(){const important=match.paused&&['red','injury'].includes(match.pauseReason)?match.events.findLast(e=>e.type===match.pauseReason):null,events=[...new Set([important,...match.events.slice(-2).reverse()].filter(Boolean))].slice(0,2),labels={goal:'GOAL',yellow:'BOOKING',red:'SENT OFF',injury:'INJURY',pass:'PASS',tackle:'TACKLE',switch:'SWITCH',run:'RUN',cross:'CROSS',link:'BUILD-UP'};return `<section class="live-action-feed ${match.paused?'incident-paused':''}" aria-label="Latest match action" aria-live="polite" aria-atomic="true" data-live-action-count="${match.events.length}">${events.map((e,i)=>`<p class="${e.type} ${i?'previous-action':'current-action'}"><span class="action-tag">${e.type==='chance'?(e.onTarget?'SAVED':'WIDE'):labels[e.action||e.type]||'PLAY'}</span><b>${clockLabel(e.minute)}</b> ${html(e.text)}</p>`).join('')||'<p>Kick-off · Waiting for the first passage of play.</p>'}</section>`;}

function leagueForm(id){return career.schedule.flatMap(r=>r.fixtures.filter(f=>f.competition===divisionOf(career)&&f.kind!=='playoff'&&!f.friendly&&f.homeGoals!==null&&[f.home,f.away].includes(id)).map(f=>({...f,date:r.date}))).sort((a,b)=>a.date.localeCompare(b.date)).slice(-5).map(f=>{const us=f.home===id?f.homeGoals:f.awayGoals,them=f.home===id?f.awayGoals:f.homeGoals;return us>them?'W':us<them?'L':'D';});}
function miniatureLeague(){const table=standings(),own=table.findIndex(t=>t.id===career.clubId),start=Math.max(0,Math.min(own-2,table.length-5));return `<button class="mini-league" data-action="route" data-section="organiser" data-sub="table" aria-label="Open full league table"><b>${html(ownDivisionName())}</b><table><thead><tr><th>#</th><th>Club</th><th>Pts</th><th>GD</th><th>Form</th></tr></thead><tbody>${table.slice(start,start+5).map((t,i)=>{const form=leagueForm(t.id);return `<tr class="${t.id===career.clubId?'mine':''}" data-mini-club="${t.id}"><td>${start+i+1}</td><td class="mini-club-name" title="${html(clubName(t.id))}">${html(clubName(t.id))}</td><td>${t.Pts}</td><td>${t.GF-t.GA>0?'+':''}${t.GF-t.GA}</td><td class="form-dots" aria-label="Last five league games, oldest to newest: ${form.join(', ')||'none'}">${Array(5-form.length).fill('<i class="no-game" aria-label="No game"></i>').join('')}${form.map(f=>`<i class="form-${f}" title="${{W:'Win',D:'Draw',L:'Loss'}[f]}"></i>`).join('')}</td></tr>`;}).join('')}</tbody></table><small>Full table →</small></button>`;}

function spotlightItems(){const items=[],pool=squadPlayers(career.clubId),pending=isStreamlined()?streamPending():[];
 const add=(title,text,action,attrs='',urgent=false)=>items.push({title,text,action,attrs,urgent});
 if(!validLineup())add('Team needs attention','Select eleven eligible starters, including a goalkeeper.','route','data-section="squad" data-sub="lineup"',true);
 const urgent=pending.find(d=>d.urgent);if(urgent)add('Decision needs attention',urgent.title,'stream-open-decision',`data-key="${html(urgent.key)}"`,true);
 if(career.balance<0)add('Balance needs attention','Review wages and spending before committing to transfers.',isStreamlined()?'stream-budget':'route',isStreamlined()?'':'data-section="finances" data-sub="lineup"',true);
 const players=pool.map(p=>({p,form:playerState(p.id).form.slice(-5)})).filter(x=>x.form.length).map(x=>({...x,average:x.form.reduce((a,b)=>a+b,0)/x.form.length})).sort((a,b)=>b.average-a.average);
 for(const x of players.slice(0,2))add('Player in form',`${x.p.name} · ${x.average.toFixed(1)} average over ${x.form.length} recent matches.`,'spotlight-player',`data-player="${x.p.id}"`);
 for(const [stat,label]of [['goals','Leading scorer'],['assists','Assist leader']]){const best=pool.filter(p=>(career.stats[p.id]?.[stat]||0)>0).sort((a,b)=>career.stats[b.id][stat]-career.stats[a.id][stat])[0];if(best)add(label,`${best.name} · ${career.stats[best.id][stat]} league ${stat}.`,'spotlight-player',`data-player="${best.id}"`);}
 const keeper=pool.filter(p=>p.primary==='GK'&&(career.stats[p.id]?.cleanSheets||0)>0).sort((a,b)=>career.stats[b.id].cleanSheets-career.stats[a.id].cleanSheets)[0];if(keeper)add('Safe hands',`${keeper.name} · ${career.stats[keeper.id].cleanSheets} league clean sheets.`,'spotlight-player',`data-player="${keeper.id}"`);
 const tired=career.lineup.map(player).filter(p=>p&&playerFitness(p.id)<80).sort((a,b)=>playerFitness(a.id)-playerFitness(b.id))[0];if(tired)add('Consider resting',`${tired.name} · ${playerFitness(tired.id)}% condition. Check your cover.`,'route','data-section="squad" data-sub="lineup"');
 const decision=pending.find(d=>!d.urgent);if(decision)add('Assistant recommendation',decision.title,'stream-open-decision',`data-key="${html(decision.key)}"`);
 const form=leagueForm(career.clubId);if(form.length){const wins=form.filter(x=>x==='W').length,streak=[...form].reverse().findIndex(x=>x==='L');add('Team form',`${wins} wins in your last ${form.length} league games${form.at(-1)!=='L'?' · unbeaten in '+(streak<0?form.length:streak):''}.`,'route','data-section="organiser" data-sub="table"');}
 if(!items.length)add('Ready for the season','Pick your XI and approach. Continue takes you to the next match or decision.','route','data-section="squad" data-sub="lineup"');return items;
}
function spotlightMarkup(){const items=spotlightItems(),pinned=items.find(x=>x.urgent),item=pinned||items[spotlightIndex%items.length];return `<div class="club-spotlight ${pinned?'needs-urgent':''}"><button class="spotlight-content" data-action="${item.action}" ${item.attrs}><small>Club spotlight${pinned?' · urgent':''}</small><b>${html(item.title)}</b><span>${html(item.text)}</span></button>${!pinned&&items.length>1?`<div class="spotlight-controls"><button data-action="spotlight-prev" aria-label="Previous spotlight">‹</button><span>${spotlightIndex%items.length+1} / ${items.length}</span><button data-action="spotlight-next" aria-label="Next spotlight">›</button><button data-action="spotlight-pause" aria-label="Pause or resume spotlight rotation">${career.ui.spotlightPaused?'▶':'Ⅱ'}</button></div>`:'<small class="spotlight-note">'+(pinned?'Tap to review':'Updates as your season progresses')+'</small>'}</div>`;}
function stadiumDashboard(){if(match||careerPanelOpen)return '';return `<div class="stadium-dashboard" aria-label="Club season overview"><div data-spotlight>${spotlightMarkup()}</div>${miniatureLeague()}</div>`;}
function syncSpotlight(){clearInterval(spotlightTimer);spotlightTimer=null;if(view!=='career'||match||careerPanelOpen||document.hidden||career.ui.spotlightPaused||matchMedia('(prefers-reduced-motion:reduce)').matches)return;spotlightTimer=setInterval(()=>{const target=root.querySelector('[data-spotlight]');if(!target||document.hidden||Date.now()<spotlightPauseUntil||document.activeElement?.closest?.('[data-spotlight]')||career.ui.spotlightPaused||spotlightItems().some(x=>x.urgent))return;spotlightIndex=(spotlightIndex+1)%spotlightItems().length;target.innerHTML=spotlightMarkup();},9000);spotlightTimer?.unref?.();}
function moveSpotlight(delta){spotlightPauseUntil=Date.now()+18000;const items=spotlightItems();spotlightIndex=(spotlightIndex+delta+items.length)%items.length;const target=root.querySelector('[data-spotlight]');if(target)target.innerHTML=spotlightMarkup();}
root.addEventListener('pointerdown',e=>{if(e.target.closest('[data-spotlight]')){spotlightPauseUntil=Date.now()+18000;spotlightSwipe={x:e.clientX,y:e.clientY};}},true);
root.addEventListener('pointerup',e=>{if(!spotlightSwipe)return;const start=spotlightSwipe;spotlightSwipe=null,spotlightClickUntil=0;if(e.target.closest('[data-spotlight]')&&Math.abs(e.clientX-start.x)>45&&Math.abs(e.clientY-start.y)<30){moveSpotlight(e.clientX<start.x?1:-1);spotlightPauseUntil=Date.now()+18000;spotlightClickUntil=Date.now()+500;}},true);
function stadiumReviewStats(){const home=career.reports.filter(r=>r.home&&!r.friendly),average=home.length?Math.round(home.reduce((n,r)=>n+r.attendance,0)/home.length):0,cap=usableCapacity(career,myClub()),sellouts=home.filter(r=>r.occupancy>=.95||r.attendance>=cap*.95).length;return `<div class="detail-row"><span>Average home attendance</span><b>${average.toLocaleString('en-GB')}</b></div><div class="detail-row"><span>Home games at least 95% full</span><b>${sellouts} / ${home.length}</b></div><div class="detail-row"><span>Current usable capacity</span><b>${cap.toLocaleString('en-GB')}</b></div><div class="detail-row"><span>Available cash</span><b>${fmtMoney(career.balance)}</b></div><p>${home.length&&average>=cap*.85?'Demand is strong. Consider extra capacity if the costs leave enough for wages.':'Consider improving existing stands or waiting until demand justifies expansion.'}</p>${constructionStatus()}<p class="compact-note">Free preview. Check build time, closures and affected fixtures before confirming.</p>`;}
function collectStadiumReviews(){if(!isStreamlined())return;const league=clubFixtures().filter(f=>f.competition===divisionOf(career)&&f.kind!=='playoff'&&!f.friendly),played=league.filter(f=>f.homeGoals!==null).length,ended=seasonReady(career),stage=ended?'end':played>=Math.ceil(league.length/2)?'mid':null;if(stage)streamEnqueue('stadium-review',`stadium:${career.season}:${stage}`,stage==='end'?'Summer stadium planning':'Mid-season stadium review',{stage});}
function openStadiumPlanning(){stadiumVisual='preview';stadiumAdvanced=false;stadiumBuildReview=false;blueprintScrollLeft=0;stadiumSectionPickerOpen=false;editing=normaliseLayout(career.stadium,myClub());selectedStand='N4';selectedStands=new Set([selectedStand]);openRoute('facilities','designer');}

function newsClubStrength(id){const ps=squadPlayers(id).slice().sort((a,b)=>b.overall-a.overall).slice(0,11);return ps.reduce((n,p)=>n+p.overall,0)/Math.max(1,ps.length);}
function drawInvitation(e){return `<div class="overlay draw-event-overlay"><article class="modal"><h2>${cupName(e.competition)} draw is ready</h2><p>${html(e.round.name)} · Your club are involved.</p>${calendarJourneyActive()?'':`<label><input type="checkbox" data-suppress-draw> Don't offer to watch this competition's draws again</label>`}<p class="compact-note">You can restore prompts in Options. Complete draws remain available under Season.</p>${calendarStopControls('draw:'+e.competition,'')}<div class="modal-actions"><button class="btn primary" data-action="draw-watch-choice">Watch draw</button><button class="btn" data-action="draw-complete-choice">Show complete draw</button></div></article></div>`;}
function drawPreferences(){return `<details><summary>Optional draw prompts</summary><p>Continue offers draws involving your club. Suppressed competitions: ${Object.keys(career.ui.skipDrawPrompts||{}).filter(k=>career.ui.skipDrawPrompts[k]).map(cupName).join(', ')||'None'}.</p><button class="btn" data-action="restore-draw-prompts">Restore all draw prompts</button></details>`;}

function attributePanel(p,{compare=true}={}){return `${nationalityDetail(p)}${dressingRoomProfile(p)}${playerAbilityStars(p)}${roleSummary(p)}${playerProgressPanel(p)}<section class="attribute-profile"><p class="muted">${owner(p.id)===career.clubId?'Ability / 100 · condition is shown separately':'Scout estimates / 100 · ranges narrow with better scouting'}</p>${attributeBars(p)}${compare?`<button class="btn slim" data-action="compare-player" data-player="${p.id}">Compare player</button>`:''}</section>`;}
function attributeBars(p,other=null){const compatible=!other||(p.primary==='GK')===(other.primary==='GK');if(!compatible)return '<p>Choose another goalkeeper for a like-for-like comparison.</p>';const range=(x,k)=>attributeEstimate(x,k,career.scoutingFunding||0,owner(x.id)===career.clubId);return `<div class="attribute-groups">${attributeGroups(p).map(([group,keys])=>`<section><h4>${group}</h4>${keys.map(k=>`<div class="attribute-row"><span>${k}</span>${[p,other].filter(Boolean).map((x,i)=>{const r=range(x,k);return `<div class="attribute-meter ${i?'comparison-second':''}" aria-label="${html(x.name)} ${k} ${r.low===r.high?r.low:r.low+' to '+r.high}"><i style="width:${r.centre}%"></i><b>${r.low===r.high?r.low:r.low+'–'+r.high}</b></div>`}).join('')}</div>`).join('')}</section>`).join('')}</div>`;}
function comparisonCandidates(){const p=player(comparisonPlayer);if(!p)return [];const query=normaliseName(comparisonQuery);return source.players.filter(x=>x.id!==p.id&&!career.players[x.id]?.retired&&!career.players[x.id]?.unregistered&&(x.primary==='GK')===(p.primary==='GK')&&(comparisonScope!=='own'||owner(x.id)===career.clubId)&&(comparisonScope==='own'||((!comparisonFilters.league||divisionOf(career,owner(x.id))===comparisonFilters.league)&&(!comparisonFilters.club||owner(x.id)===comparisonFilters.club)&&(!comparisonFilters.nationality||x.nationality===comparisonFilters.nationality)&&(!comparisonFilters.position||x.primary===comparisonFilters.position)&&(!comparisonFilters.free||x.freeAgent)))&&normaliseName(x.name+' '+(x.parodyName||'')+' '+(playerAliases[x.id]||'')).includes(query)).sort((a,b)=>a.name.localeCompare(b.name));}
let comparisonLimit=80;
function comparisonResults(){const rows=comparisonCandidates(),visible=rows.slice(0,comparisonLimit),selected=rows.find(x=>x.id===comparisonOther);if(selected&&!visible.includes(selected))visible.push(selected);return `<label class="field">Choose player · ${rows.length} matches<select class="select" data-comparison-player><option value="">Select a player</option>${visible.map(x=>`<option value="${x.id}" ${x.id===comparisonOther?'selected':''}>${html(x.name)} · ${x.primary}${comparisonScope==='all'?' · '+html(clubName(owner(x.id))):''}</option>`).join('')}</select></label>${rows.length>comparisonLimit?`<p class="compact-note">Showing ${Math.min(comparisonLimit,rows.length)} of ${rows.length}. Search or filter to narrow the list.</p><button class="btn slim" data-action="comparison-more">Show 80 more</button>`:''}`;}
function comparisonControls(){const filter=(key,label,rows)=>`<label>${label}<select class="select" data-comparison-filter="${key}"><option value="">Any</option>${rows.map(([id,name])=>`<option value="${id}" ${comparisonFilters[key]===id?'selected':''}>${html(name)}</option>`).join('')}</select></label>`;return `<div class="comparison-picker"><label class="field">Compare with<select class="select" data-comparison-scope><option value="own" ${comparisonScope==='own'?'selected':''}>Your squad</option><option value="all" ${comparisonScope==='all'?'selected':''}>All clubs & free agents</option></select></label><input class="input" type="search" data-comparison-search placeholder="Search name or historical counterpart" value="${html(comparisonQuery)}">${comparisonScope==='all'?`<details class="comparison-filters" open><summary>Filters</summary><div class="designer-fields">${filter('league','League',[...DIVISIONS.map(d=>[d.id,d.name]),['european','European clubs']])}${filter('club','Club',source.clubs.filter(c=>!comparisonFilters.league||divisionOf(career,c.id)===comparisonFilters.league).map(c=>[c.id,clubName(c.id)]))}${filter('nationality','Nationality',Object.entries(COUNTRIES).map(([id,c])=>[id,c[0]]).sort((a,b)=>a[1].localeCompare(b[1])))}${filter('position','Position',['GK','LB','CB','RB','DM','CM','AM','LW','RW','ST'].map(x=>[x,x]))}${filter('free','Availability',[['yes','Free agents only']])}</div></details>`:''}<div data-comparison-results>${comparisonResults()}</div></div>`;}
function comparisonPanel(comparisonSearchOpen=false){const p=player(comparisonPlayer),other=player(comparisonOther);if(!p)return '';return `<div class="overlay comparison-overlay ${transferReview?.id===p.id?'offer-comparison-overlay':''}" role="dialog" aria-modal="true" aria-label="Player profile and comparison"><article class="modal"><button class="panel-close" data-action="comparison-close" aria-label="Close player comparison">×</button><h2>Player comparison</h2><div class="cl-compare-top">${transferReview?.id===p.id?offerComparisonCover(p):comparisonSelection(p)}
<details class="other-comparisons" ${comparisonSearchOpen||!other?'open':''}><summary>Find another player</summary>${comparisonControls()}</details></div><div class="comparison-head">${[p,other].filter(Boolean).map((x,i)=>`<section class="${i?'comparison-second':''}"><b>${namedPlayer(x)}</b><small>${x.primary} · Age ${x.age} · ${scoutRating(x,owner(x.id))} OVR</small><small>Value ${fmtMoney(transferValue(x))} · ${fmtMoney(x.wage)}/week · ${x.freeAgent?'No fee':'Est. fee '+fmtMoney(estimatedBid(x,career))}</small></section>`).join('')}</div>${positionComparison(p,other)}<details class="cl-extra"><summary>Ability, roles & progress</summary>${playerAbilityStars(p)}${other?playerAbilityStars(other):''}${roleSummary(p)}${other?roleSummary(other):''}${playerProgressPanel(p)}</details>${attributeBars(p,other)}</article></div>`;}
function handlePlayerTools(el){const a=el.dataset.action;if(a==='market-toggle'){
 const form=el.closest('.league-search');
 if(el.dataset.key==='expiry'){
  const field=form.querySelector('[data-transfer-filter="expiry"]');
  if(transferFilters.listed==='free'){transferFilters.listed='all';form.querySelector('[data-transfer-filter="listed"]').value='all'}
  field.value=field.value?'':'366';handleTransferFilter(field);return true;
 }
 if(el.dataset.key==='free'){form.querySelector('[data-transfer-filter="expiry"]').value='';transferFilters.expiry=''}
 const key=el.dataset.key,hot=key==='hotOnly',field=el.closest('.league-search').querySelector(hot?'[data-transfer-filter="hotOnly"]':'[data-transfer-filter="listed"]');
 if(hot)field.checked=!field.checked;else field.value=field.value===key?'all':key;
 handleTransferFilter(field);return true;
}if(a==='market-role'){marketRole(el.dataset.role);return true;}if(a==='sale-succession'){transferReview=null;openRoute('squad','succession');return true;}if(handleSuccessionAction(el))return true;if(a==='first-week-ack'){if(career.clubLife?.firstWeekEvent)career.clubLife.firstWeekEvent.read=true;save();render();return true;}if(a==='comparison-more'){comparisonLimit+=80;const list=root.querySelector('[data-comparison-results]');if(list)list.innerHTML=comparisonResults();return true;}if(a==='compare-player'){comparisonLimit=80;comparisonPlayer=el.dataset.player;
const subject=player(comparisonPlayer);
comparisonOther=subject?transferPositionCover(subject,transferReview?.id===subject.id?!transferReview.incoming:owner(subject.id)===career.clubId).find(row=>row.available)?.player.id??null:null;
comparisonQuery='';comparisonScope='own';
comparisonFilters={league:'',club:'',nationality:'',position:'',free:''};renderComparisonOverlay();return true;}if(a==='comparison-select'){comparisonOther=el.dataset.player;renderComparisonOverlay();root.querySelector('.comparison-head')?.scrollIntoView({block:'nearest'});return true;}if(a==='comparison-close'){comparisonPlayer=null;renderComparisonOverlay();return true;}if(a==='agree-future-transfer'){const o=transferReview,p=player(el.dataset.id);if(!o||o.id!==p?.id||!validIncomingQuote(o,p)||!o.incoming||p.freeAgent||career.loans[p.id]||contractStatus(career,p).days>366)return true;career.futureTransfers??=[];if(career.futureTransfers.some(x=>x.id===p.id&&x.status==='agreed'))return true;if(owner(p.id)!==o.clubId){toast('This player has moved clubs. Please make a new enquiry.');return true;}const stance=sellingPosition(p,{future:true});if(stance.blocked){toast(stance.reason);return true;}if(o.fee<stance.askingPrice){o.fee=stance.askingPrice;o.futureQuoted=true;render();toast('Selling club terms updated. Review the fee before agreeing.');return true;}if(career.balance<o.fee){toast('Insufficient funds for the agreed fee.');return true;}const arrival=nextSigningDay(career.date);career.balance-=o.fee;settleClubFee(career,source,owner(p.id),career.clubId,o.fee);for(const offer of career.offers||[])if(offer.incoming&&offer.id===p.id&&offer.status==='counter')offer.status='accepted';career.futureTransfers.push({id:p.id,from:owner(p.id),to:career.clubId,fee:o.fee,wage:o.personalTerms.wage,years:o.personalTerms.years,role:o.personalTerms.role,arrival,status:'agreed',ledgerPaid:true});career.news.push({date:career.date,kind:'transfer',important:true,text:`${p.name}: club-approved summer transfer agreed for ${fmtMoney(o.fee)}. Arrival ${fmtDate(arrival)}; wages begin on arrival.`});transferReview=null;save();render();return true;}return false;}
root.addEventListener('input',e=>{if(e.target.matches('[data-comparison-search]')){comparisonQuery=e.target.value;comparisonLimit=80;const list=root.querySelector('[data-comparison-results]');if(list)list.innerHTML=comparisonResults();}});
root.addEventListener('change',e=>{if(e.target.matches('[data-comparison-scope]')){comparisonScope=e.target.value;renderComparisonOverlay();}});
function settleFutureTransfers(){for(const deal of career.futureTransfers||[]){if(deal.status!=='agreed'||deal.arrival>career.date)continue;const p=player(deal.id);if(!p||career.players[p.id]?.retired||owner(p.id)!==deal.from){deal.status='cancelled';if(deal.to===career.clubId)career.balance+=deal.fee;if(deal.ledgerPaid)settleClubFee(career,source,deal.to,deal.from,deal.fee);if(!deal.world||deal.to===career.clubId)career.news.push({date:career.date,important:true,text:deal.preContract?'A pre-contract move could not complete. No fee was paid.':'An agreed summer transfer could not complete. The fee has been refunded.'});continue;}const space=canRegister({...career,clubId:deal.to},source,p);deal.status='completed';deal.completedOn=career.date;career.owners[p.id]=deal.to;registerNumber(career,source,p,deal.to);if(deal.to===career.clubId){initialisePlayerProgress(career,source);trackPlayer(career,p,'joined');career.players[p.id].joinedHere=career.date;}career.players[p.id].unregistered=!space;if(validTerms({wage:deal.wage,years:deal.years||2,role:deal.role}))commitTerms(career,p,{wage:deal.wage,years:deal.years||2,role:deal.role});else career.contracts[p.id]={end:String(Number(career.date.slice(0,4))+2)+'-06-30'};career.players[p.id].request=null;career.transferList=career.transferList.filter(id=>id!==p.id);if(deal.to!==career.clubId){if(deal.from===career.clubId||career.hotList?.includes(p.id))career.news.push({date:career.date,kind:'world-transfer',playerId:p.id,clubId:deal.to,text:p.name+' has joined '+clubName(deal.to)+' on a free transfer.'});continue;}career.news.push({date:career.date,kind:'transfer',important:true,text:`${p.name} has arrived on his agreed ${fmtMoney(p.wage)}/week terms.${career.players[p.id].unregistered?' Registration is pending: free a squad place.':''}`});}}
function recruitmentBulletin(){const month=career.date.slice(0,7);if(!['07','08','12','01','03'].includes(career.date.slice(5,7))||career.recruitmentBulletinMonth===month)return;career.recruitmentBulletinMonth=month;const result=recruitmentRecommendations(career,source.players,slotsFor(career.formation),month),rows=result.rows.filter(x=>recommendationState(x)==='new').slice(0,3);if(!rows.length)return;career.news.push({date:career.date,kind:'scouting',action:'coverage',text:'Scouting shortlist: '+rows.map(x=>`${x.p.name} (${x.assessment.role}) — ${x.assessment.row?.status!=='covered'?'fills a squad need':x.p.age<=21?'development opportunity':'possible upgrade'}, ${fmtMoney(x.fee)} plus ${fmtMoney(x.p.wage)}/week`).join('; ')+'. Review Transfers.'});if(isStreamlined())streamEnqueue('recruitment','scouting:'+month,'Scouting recommendations',{ids:rows.map(x=>x.p.id),roles:rows.map(x=>x.assessment.role)});}
function weeklyWages(){return clubPayroll(career,source);}
function youthReadinessText(p){const r=youthReadiness(career,source,p);return `Current readiness ${r.low}–${r.high}/100 · ${r.label}`;}
function loanManagementPanel(){const held=source.players.filter(p=>owner(p.id)===career.clubId&&playerState(p.id).unregistered&&!playerState(p.id).retired&&!playerState(p.id).academyOnly),loans=Object.entries(career.loans||{}).filter(([,l])=>l.parent===career.clubId),candidates=loanCandidates(career,source).slice(0,4);return `<details class="loan-management"><summary>Loans & squad places · ${squadSpace(career,source).total}/${registrationLimit(career)} active</summary><p>Academy players are separate. Outgoing loans free a place; returning players await registration if full. Contracted players still receive wages while awaiting registration.</p>${held.map(p=>`<p><b>${namedPlayer(p)}</b> · Awaiting registration <button class="btn slim" data-action="register-senior" data-id="${p.id}">Register</button></p>`).join('')}${loans.map(([id,l])=>`<article class="loan-card"><b>${html(player(id).name)} · ${html(clubName(l.to))}</b><p>Until ${l.end||l.season} · borrower pays ${l.contribution??100}% · ${l.role||'Squad role'}</p><p>${l.appearances||0} appearances · ${l.minutes||0} minutes · ${l.minutes?(l.ratingTotal/l.minutes).toFixed(1):'—'} rating</p>${l.recall?`<button class="btn slim" data-action="recall-loan" data-id="${id}" ${career.date<l.recallDate?'disabled':''}>Recall${career.date<l.recallDate?' from '+l.recallDate:''}</button>`:'<small>No early recall agreed.</small>'}</article>`).join('')}${loans.map(([id])=>loanReportLink(id)).join('')}<h4>Assistant loan candidates</h4>${candidates.map(p=>`<p>${html(p.name)} · ${p.primary} · Age ${p.age} — ${p.age<=23?'senior experience could help development':'currently outside the starting XI'} <button class="btn slim" data-action="offer-loan" data-player="${p.id}">Review loan</button></p>`).join('')||'<p>No suitable candidates at present.</p>'}</details>`;}
function loanReviewPanel(){const p=player(loanReviewPlayer);if(!p)return '';const destinations=loanDestinations(career,source,p);return `<div class="overlay loan-review-overlay" role="dialog" aria-modal="true" aria-label="Loan agreement"><article class="modal"><button class="panel-close" data-action="close-loan-review">×</button><h2>Loan · ${namedPlayer(p)}</h2><p>${p.primary} · Age ${p.age} · ${fmtMoney(p.wage)}/week</p><label class="field">Interested club<select class="select" data-loan-club>${destinations.map(d=>`<option value="${d.club.id}">${html(clubName(d.club.id))} · ${d.role} · level ${d.strength}</option>`).join('')}</select></label><label class="field">Duration<select class="select" data-loan-months><option value="3">Three months</option><option value="6">Six months</option><option value="12">To season end (30 June)</option></select></label><label class="field">Borrower wage contribution<select class="select" data-loan-share>${[25,50,75,100].map(n=>`<option value="${n}" ${n===50?'selected':''}>${n}% · you retain ${fmtMoney(p.wage*(1-n/100))}/week</option>`).join('')}</select></label><label><input type="checkbox" data-loan-recall checked> Allow recall after 28 days</label><p>Playing time depends on selection, form and availability. Match minutes drive reports and development. Nothing changes until you confirm.</p><div class="modal-actions"><button class="btn primary" data-action="confirm-loan" data-id="${p.id}" ${!destinations.length?'disabled':''}>Confirm loan</button><button class="btn" data-action="close-loan-review">Cancel</button></div></article></div>`;}
function handleLoanTools(el){const a=el.dataset.action;if(a==='open-loan-report'){loanReportPlayer=el.dataset.id;render();return true;}if(a==='close-loan-report'){loanReportPlayer=null;render();return true;}if(a==='review-loan-enquiry'){const d=streamState().decisions.find(x=>x.key===el.dataset.key);if(d)d.status='done';streamDecisionOpen=null;loanReviewPlayer=el.dataset.player;render();return true;}if(a==='close-loan-review'){loanReviewPlayer=null;render();return true;}if(a==='confirm-loan'){if(match)return true;const error=acceptLoan(career,source,el.dataset.id,root.querySelector('[data-loan-club]')?.value,Number(root.querySelector('[data-loan-months]')?.value),Number(root.querySelector('[data-loan-share]')?.value),!!root.querySelector('[data-loan-recall]')?.checked);if(error){toast(error);return true;}loanReviewPlayer=null;instructionPlayer=null;const picks=bestLineup(career.clubId,career.formation);career.lineup=picks.lineup;career.bench=picks.bench;save();render();return true;}if(a==='recall-loan'){if(match)return true;const error=returnLoan(career,source,el.dataset.id,true);if(error)toast(error);else{loanReportPlayer=null;save();render();}return true;}return false;}
function loanEnquiries(){const month=career.date.slice(0,7);if(career.loanEnquiryMonth===month)return;career.loanEnquiryMonth=month;const p=loanCandidates(career,source).find(x=>loanDestinations(career,source,x).length);if(!p||squadSpace(career,source).total<=18)return;const dest=loanDestinations(career,source,p)[0],text=`${clubName(dest.club.id)} have asked about a loan for ${p.name}. Your assistant sees a chance for ${p.age<=23?'development through senior matches':'regular match involvement'}. Review Loans & squad places.`;career.news.push({date:career.date,kind:'loan-enquiry',text});if(isStreamlined())streamEnqueue('loan-enquiry','loan:'+month,'Loan enquiry',{playerId:p.id,text});}
function revealDrawTeam(r){if(r.revealed>=r.ties.length)return;if(r.partialReveal){r.revealed++;r.partialReveal=false;}else r.partialReveal=true;}
function partialDrawTeam(r){const t=r.ties?.[r.revealed];return r.partialReveal&&t?`<p class="${t.home===career.clubId?'mine':''}">${html(clubName(t.home))} v <span class="muted">Next team…</span></p>`:'';}
function lateSeasonRivalResult(f){if(f.competition!==divisionOf(career)||career.date.slice(5,7)<'03'||career.date.slice(5,7)>'06')return false;const rows=standings(),at=rows.findIndex(t=>t.id===career.clubId),near=new Set(rows.slice(Math.max(0,at-2),at+3).map(t=>t.id));return near.has(f.home)||near.has(f.away);}

function namedPlayer(p,short=false){return `<span class="player-name-with-flag"><span>${html(short?shortPlayerName(p):p.name)}</span>${flagMarkup(p.nationality)}</span>`;}
function nationalityDetail(p){return `<p class="nationality-detail">Nationality: ${html(COUNTRIES[p.nationality]?.[0]||'Not yet verified')}</p>`;}
function runManagerDay(checkEmployment=true){initialiseManagers(career,source);applyHistoricalManagers(career,realNamesEnabled());initialiseAIFunding(career);managerDay(career,source);const a=assessSeason(career,ownLeague(),standings()),weekly=weeklyWages();const r=boardReviewDay(career,a,{weekly});
 if(r&&!match){
  boardReviewOpen=r.id;
  if(checkEmployment&&!(career.managerTrack?.pledge>career.date)){
   const change=reviewEmployment(career,source,r);
   if(change==='warning')r.priorities.push('Final warning. The board will review your position after at least three more competitive matches.');
   if(change==='dismissed'){
    career.matchday=null;boardReviewOpen=null;calendarRunTarget=null;
    return;
   }
  }
 }careerMarket();const media=mediaDay(career,source);if(media&&!match)mediaOpen=media.key;}
function boardShortcut(){const r=pendingBoardReview(career);return `<button class="btn slim ghost ${r?(r.urgent?'needs-urgent':'needs-review'):''}" data-action="board-review">${r?'Board report ready':career.managerTrack?.offer?'Manager jobs · 1':'Manager & board'}</button>`;}
function boardHub(){const r=pendingBoardReview(career);return `<section class="board-hub">${boardShortcut()}${mediaShortcut()}${r?`<p>${fmtDate(r.date)} · ${html(r.status)}</p>`:''}</section>`;}
function managerFormLine(m){
 const games=(m.recent||[]).slice(-10);
 if(games.length<6)return '';
 const form=managerMomentum(m);
 const points=games.reduce((n,x)=>n+x.points,0);
 return `<p>Last ${games.length} · ${points} pts · ${form>=2?'Above expectations':form<=-2?'Below expectations':'On track'}</p>`;
}
function managerCard(id){const m=managerFor(career,id);if(!m)return '';const r=m.jobRecord,own=id===career.clubId;return `<details class="manager-profile"><summary>Manager · ${html(m.name)} ${flagMarkup(m.nationality)}</summary><p>${own?'Your managerial career':m.historical?'Historical starting manager · simulated career':'Fictional manager'}${m.fictional&&!m.historical?' · Age '+(Number(career.date.slice(0,4))-m.birthYear):''} · ${html(COUNTRIES[m.nationality]?.[0]||'Nationality not selected')}</p><p>In charge since ${fmtDate(m.joined)} · ${own?career.formation:m.formation} · ${html(own?career.style:m.style)}</p>${managerFormLine(m)}<p>Current spell: ${r.played} played · ${r.won}W ${r.drawn}D ${r.lost}L</p>${r.played?`<p>Win rate ${Math.round(r.won/r.played*100)}% · Goals ${r.gf}–${r.ga}</p>`:'<p>No recorded competitive matches in this spell.</p>'}<p>${own?'Board confidence: '+assessSeason(career,ownLeague(),standings()).boardBand.label:'Job status: '+(m.recent.length<8?'Still being assessed':m.confidence<30?'Under pressure':m.confidence<50?'Under scrutiny':'Secure')}</p>${own?`<label class="field">Manager name<input class="input" data-manager-name maxlength="61" value="${html(m.name==='You'?'':m.name)}"></label><label class="field">Your nationality<select class="select" data-manager-nationality><option value="">Choose nationality</option>${Object.entries(COUNTRIES).sort((a,b)=>a[1][0].localeCompare(b[1][0])).map(([key,c])=>`<option value="${key}" ${m.nationality===key?'selected':''}>${c[0]}</option>`).join('')}</select></label>`:''}${m.history.length?`<h4>Previous appointments</h4>${m.history.slice().reverse().map(h=>`<p>${html(clubName(h.clubId))} · ${fmtDate(h.from)}–${fmtDate(h.to)}<br>${html(h.reason)} · ${h.record.won}W ${h.record.drawn}D ${h.record.lost}L</p>`).join('')}`:''}${m.fictional?'<p>Press style: '+html(managerPersonality(m.id))+'.</p>':''}${!own?'<small>Records cover matches simulated during this career.</small>':''}</details>`;}
function boardReportBody(r){return `<span class="eyebrow">${r.monthly?'Monthly':'Quarterly'} review · ${fmtDate(r.date)}</span><h2>Board confidence: ${html(r.status)}</h2>${career.managerProfile?.firstName?`<p>${html(career.managerProfile.firstName)}, here is our assessment of your progress.</p>`:''}<div class="board-confidence ${r.urgent?'board-concern':''}"><strong>${r.confidence}/100</strong><span>${r.urgent?'We will review progress monthly while concerns remain.':'Routine reviews every three months.'}</span></div><h3>What pleases us</h3><ul>${r.positives.map(t=>`<li>${html(t)}</li>`).join('')}</ul><h3>Where we want improvement</h3><ul>${r.improvements.map(t=>`<li>${html(t)}</li>`).join('')}</ul><h3>Priorities before the next review</h3><ul>${r.priorities.map(t=>`<li>${html(t)}</li>`).join('')}</ul><details><summary>Report figures</summary><p>League ${r.position} · Target top ${r.target}<br>${r.points} points from ${r.played} games<br>Balance ${fmtMoney(r.balance)} · Weekly wages ${fmtMoney(r.weekly)}${Number.isFinite(r.forecast)?'<br>Four-week cash forecast at review: '+fmtMoney(r.forecast):''}</p></details>`;}
function boardReviewPanel(){if(!boardReviewOpen||match)return '';const reports=career.managerReviewState?.reports||[],r=reports.find(x=>x.id===boardReviewOpen);return `<div class="overlay board-review-overlay" role="dialog" aria-modal="true" aria-label="Manager and board"><article class="modal"><button class="panel-close" data-action="close-board-review" aria-label="Close board report">×</button>${r?boardReportBody(r)+(!r.urgent?calendarStopControls('board-review',r.id):''):`<h2>Manager & board</h2>${careerPapers()}${managerCard(career.clubId)}${mediaShortcut()}<label class="assistant-choice"><input type="checkbox" data-media-enabled ${career.managerMedia?.enabled!==false?'checked':''}> Press questions enabled</label>${boardFinanceOutlook(assessSeason(career,ownLeague(),standings()))}<p>Quarterly reviews, with extra checks if the board has concerns.</p><section class="job-security"><h3>Job security</h3><p>${career.employment?.enabled?'On · The board can dismiss you after a final warning.':'Off · Board reports are advisory.'}</p><button class="btn slim" data-action="employment-toggle">${career.employment?.enabled?'Disable player sackings':'Enable player sackings'}</button></section>`}${r&&!r.read?`<button class="btn primary" data-action="acknowledge-board-review" data-id="${r.id}">Acknowledge report</button>`:''}<details class="board-report-archive"><summary>Report archive · ${reports.length}</summary>${reports.slice().reverse().map(x=>`<button class="btn slim ${!x.read?'needs-review':''}" data-action="board-review" data-id="${x.id}">${fmtDate(x.date)} · ${html(x.status)}${x.read?'':' · Unread'}</button>`).join('')||'<p>Your first report is still to come.</p>'}</details>${r?'<button class="btn slim ghost" data-action="manager-home">Your manager profile</button>':''}</article></div>`;}
function handleManagerTools(el){const a=el.dataset.action;if(handleMediaAction(el))return true;if(a==='board-review'||a==='manager-home'){boardReviewOpen=a==='manager-home'?'home':el.dataset.id||pendingBoardReview(career)?.id||'home';render();return true;}if(a==='close-board-review'){boardReviewOpen=null;render();return true;}if(a==='acknowledge-board-review'){const r=career.managerReviewState.reports.find(x=>x.id===el.dataset.id);if(r)r.read=true;boardReviewOpen=null;save();render();return true;}return false;}
root.addEventListener('change',event=>{if(event.target.matches?.('[data-manager-nationality]')){const code=event.target.value;if(code&&!COUNTRIES[code])return;managerFor(career,career.clubId).nationality=code;career.managerProfile={firstName:'',surname:'',...career.managerProfile,nationality:code};save();render();const panel=root.querySelector('.board-review-overlay .manager-profile');if(panel)panel.open=true;}});

function firstWeekEventPending(){return career?.clubLife?.firstWeekEvent&&!career.clubLife.firstWeekEvent.read&&!calendarIgnored('club-event');}
function firstWeekEventPanel(){
 if(!firstWeekEventPending()||match)return '';
 const story=career.clubLife.stories.find(s=>s.id===career.clubLife.firstWeekEvent.id);
 if(!story)return '';
 return `<div class="overlay board-review-overlay" style="z-index:220" role="dialog" aria-modal="true" aria-label="Club event"><article class="modal"><span class="eyebrow">Life at the club · ${fmtDate(story.date)}</span><h2>${html(story.title)}</h2><p>${html(story.text)}</p><p>${html(story.result)}</p>${actualEffects(story.effects)}${calendarStopControls('club-event',story.id)}<button class="btn primary" data-action="first-week-ack">Back to the club →</button></article></div>`;
}

function stadiumSectionLabel(id){const x=SECTIONS.find(x=>x.id===id),directions={N:'North stand',S:'South stand',E:'East end',W:'West end',NW:'North-west corner',NE:'North-east corner',SW:'South-west corner',SE:'South-east corner'};return x?.corner?directions[id]:directions[x?.side]+' · section '+(x.i+1);}
function stadiumBlueprint(){const review=new Map(stadiumSectionReview(career,editing||career.stadium).map(r=>[r.id,r]));requestAnimationFrame(()=>{const el=root.querySelector('.blueprint-scroll');if(el)el.scrollLeft=blueprintScrollLeft;});return `<h3>Choose stadium sections</h3>${stadiumSectionLegend()}<p class="compact-note">Swipe the blueprint sideways to reach every section, or use the section picker below. Yellow outlines link your selection to the stadium preview.</p><div class="blueprint-scroll" data-rotation-scroll="blueprint"><div class="section-blueprint" aria-label="Select individual stadium sections">${SECTIONS.map(x=>{const col=x.corner?(x.id.includes('W')?1:10):x.side==='N'||x.side==='S'?x.i+2:x.side==='W'?1:10,row=x.corner?(x.id.includes('N')?1:6):x.side==='N'?1:x.side==='S'?6:x.i+2;const r=review.get(x.id),states=stadiumSectionState(r);return `<button style="grid-column:${col};grid-row:${row}" data-action="toggle-stand" data-id="${x.id}" aria-label="${stadiumSectionLabel(x.id)}${states.length?' · '+states.join(', '):''}" title="${stadiumSectionLabel(x.id)}${states.length?' · '+states.join(', '):''}" aria-pressed="${selectedStands.has(x.id)}" class="${selectedStands.has(x.id)?'selected':''} ${r.closed?'section-closed':r.previewChanged?'section-preview':r.targetRemaining?'section-target':r.targetBuilt?'section-built':''}">${x.id}</button>`}).join('')}<div class="blueprint-pitch" style="grid-column:2/10;grid-row:2/6"><i></i></div></div></div><details class="designer-section-picker" ${stadiumSectionPickerOpen?'open':''}><summary>Section picker · ${selectedStands.size} selected</summary><div class="section-picker-buttons">${SECTIONS.map(x=>`<button class="btn slim ${selectedStands.has(x.id)?'selected':''}" data-action="toggle-stand" data-id="${x.id}" aria-pressed="${selectedStands.has(x.id)}">${x.id} · ${stadiumSectionLabel(x.id)}</button>`).join('')}</div></details><button class="btn slim" data-action="blueprint-clear">Clear selection</button>${stadiumChangeRegister([...review.values()])}`;}
root.addEventListener('toggle',e=>{if(e.target.matches?.('.designer-section-picker'))stadiumSectionPickerOpen=e.target.open;},true);
root.addEventListener('scroll',e=>{if(e.target.matches?.('.blueprint-scroll'))blueprintScrollLeft=e.target.scrollLeft;},true);
root.addEventListener('change',event=>{const el=event.target;if(el.matches('[data-comparison-player]')){comparisonOther=el.value||null;renderComparisonOverlay();if(comparisonOther)root.querySelector('.comparison-head')?.scrollIntoView({block:'nearest'});}if(el.matches('[data-comparison-filter]')){comparisonFilters[el.dataset.comparisonFilter]=el.value;if(el.dataset.comparisonFilter==='league')comparisonFilters.club='';const out=root.querySelector('[data-comparison-results]');if(out)out.innerHTML=comparisonResults();if(el.dataset.comparisonFilter==='league'){renderComparisonOverlay();root.querySelector('.comparison-filters')?.setAttribute('open','');}}});

function subPlayerCard(id,index){const p=player(id),bench=index===null,pos=bench?p?.primary:slotsFor(career.formation)[index],disabled=bench?match.subCount>=SUBSTITUTION_LIMIT||!eligible(id):!canFillMatchSlot(index),selected=bench?selectedPlayer===id:match.pendingSubIndex===index,incoming=player(selectedPlayer),suitable=bench?Number.isInteger(match.pendingSubIndex)&&suitsRole(p,slotsFor(career.formation)[match.pendingSubIndex]):incoming&&suitsRole(incoming,pos);return `<button class="sub-player ${selected?'selected':''} ${suitable?'suitable':''}" ${disabled?'disabled':''} data-action="${bench?'match-bench':'match-replace'}" aria-label="${html(p?.name||'Vacant')} · ${pos}" data-player="${id||''}" ${bench?`draggable="${!disabled}"`:`data-index="${index}" data-live-drop="${index}"`} style="--sub-row:${bench?1:pos==='GK'?4:['LB','CB','RB'].includes(pos)?3:pos==='ST'?1:2}">${shirt(p,true)}<span><b>${p?html(p.name.split(' ').at(-1)):'Vacant'}</b><small>${bench&&p?roleTags(p):pos} · ${p?(bench?playerFitness(id):matchInsight(id,career.clubId,pos).condition)+'%':'—'}</small>${!bench&&p?`<small>Rating ${matchInsight(id,career.clubId,pos).rating??'—'}</small>`:''}</span></button>`;}

function sellingPosition(p,{future=false}={}){const seller=p&&owner(p.id),same=seller&&divisionOf(career,seller)===divisionOf(career),table=same?standings(divisionOf(career)):[],a=table.findIndex(x=>x.id===seller),b=table.findIndex(x=>x.id===career.clubId),played=table[a]?.P||0,challenger=same&&played>=8&&a>=0&&b>=0&&Math.abs(a-b)<=3;return sellerAssessment(career,source,p,career.clubId,{future,challenger});}
function sellingFeedback(p){const stance=sellingPosition(p);return `<p class="selling-feedback"><b>Selling club:</b> ${html(stance.reason)}</p>`;}

function leagueArchive(id){
 const seasons=(career.divisionHistory||[]).filter(h=>h?.tables?.[id]?.length).reverse();
 if(!seasons.length)return '';
 const label=h=>(1997+h.season)+'/'+String(1998+h.season).slice(-2);
 const best=seasons.reduce((a,b)=>a.tables[id][0].Pts>=b.tables[id][0].Pts?a:b);
 const leader=best.tables[id][0];
 return `<details class="competition-history season-archive"><summary>Final tables · ${seasons.length} ${seasons.length===1?'season':'seasons'}</summary>
 <p>Most points · ${html(clubName(leader.id))} ${Number(leader.Pts)} (${label(best)})</p>
 ${seasons.map(h=>{
 const rows=h.tables[id],winner=rows[0],runner=rows[1],gap=winner.Pts-runner?.Pts;
 const movement=t=>h.promoted?.[id]?.includes(t.id)?'Promoted':h.relegated?.[id]?.includes(t.id)?'Relegated':'';
 return `<details><summary>${label(h)} · ${html(clubName(winner.id))} · ${Number(winner.Pts)} pts</summary>
 ${runner?`<p>${gap===0?'Level on points with':gap+' point'+(gap===1?'':'s')+' ahead of'} ${html(clubName(runner.id))}</p>`:''}
 <ol>${rows.map((t,i)=>{
 const change=movement(t),diff=t.GF-t.GA;
 return `<li class="${t.id===career.clubId?'archive-current':''}"><span>${i+1}</span><div><b>${html(clubName(t.id))}</b>${change?` <em class="${change}">${change}</em>`:''}<small>W ${+t.W} · D ${+t.D} · L ${+t.L} · GF ${+t.GF} · GA ${+t.GA}</small></div><span>GD ${diff>0?'+':''}${diff}</span><strong>${+t.Pts} pts</strong></li>`
 }).join('')}</ol></details>`
 }).join('')}</details>`;
}
function historicalWinnersPanel(id){return leagueArchive(id)+pastHonours(id)}
function pastHonours(id){if(id.startsWith('scot-')){const rows=(career.divisionHistory||[]).map(h=>({season:h.season,id:h.tables[id]?.[0]?.id})).filter(x=>x.id);return '<details class="competition-history"><summary>Scottish league honours · this career</summary>'+rows.map(x=>'<p>Season '+x.season+': '+html(clubName(x.id))+'</p>').join('')+(rows.length?'':'<p>No completed seasons yet.</p>')+'</details>';}if(scottishCareer(career)&&[FA_ID,CUP_ID].includes(id)){const rows=[...(id===FA_ID?career.faHistory:career.cupHistory)||[],...(cupState(id)?.status==='complete'?[cupState(id)]:[])];return '<details class="competition-history"><summary>Scottish cup honours · this career</summary>'+rows.map(x=>'<p>Season '+x.season+': '+html(clubName(x.winner))+'</p>').join('')+(rows.length?'':'<p>No completed editions yet.</p>')+'</details>';}const key=id===CL_ID?'cl':id===UC_ID?'uc':id===FA_ID?'fa':id===CUP_ID?'lc':id,history=HISTORICAL_WINNERS[key]||[];let recent=[];if(['premier','first','second'].includes(key))recent=(career.divisionHistory||[]).map(h=>({year:1998+h.season,club:h.tables[key]?.[0]?.id}));else recent=(key==='cl'?career.clHistory:key==='uc'?career.ucHistory:key==='fa'?career.faHistory:career.cupHistory)||[];if(!['premier','first','second'].includes(key)){recent=recent.filter(x=>x.winner).map(x=>({year:1998+x.season,club:x.winner}));const state=cupState(id);if(state?.winner)recent.push({year:1998+career.season,club:state.winner});}const rows=[...history,...recent].sort((a,b)=>b.year-a.year),row=x=>`<div class="detail-row"><span>${x.year-1}–${String(x.year).slice(-2)}${x.region?' · '+x.region:''}</span><b>${html(x.club?clubName(x.club):x.name)}</b></div>`;return `<details class="competition-history"><summary>Past winners · ${rows.length} titles</summary><p class="compact-note">Historical champions through 1997–98, followed by your career results. Club names use their game counterparts. Regional third-tier titles are labelled North and South.</p>${rows.slice(0,10).map(row).join('')}${rows.length>10?`<details><summary>Earlier winners</summary>${rows.slice(10).map(row).join('')}</details>`:''}</details>`;}

function subPitchRows(){const slots=slotsFor(career.formation),groups=[['ST'],['LW','RW','AM','CM','DM'],['LB','RB','CB'],['GK']];return groups.map(positions=>{const indices=slots.map((p,i)=>positions.includes(p)?i:-1).filter(i=>i>=0);return `<div class="sub-pitch-row" style="--players:${indices.length}">${indices.map(i=>subPlayerCard(match.lineup[i],i)).join('')}</div>`}).join('');}

function managerSetupFields(){return `<fieldset class="manager-setup"><legend>Your manager</legend><label>First name<input class="input" data-manager-setup="firstName" maxlength="30" autocomplete="given-name" value="${html(setup.firstName||'')}"></label><label>Surname<input class="input" data-manager-setup="surname" maxlength="30" autocomplete="family-name" value="${html(setup.surname||'')}"></label><label>Nationality<select class="select" data-manager-setup="nationality"><option value="">Choose nationality</option>${Object.entries(COUNTRIES).sort((a,b)=>a[1][0].localeCompare(b[1][0])).map(([k,v])=>`<option value="${k}" ${setup.nationality===k?'selected':''}>${v[0]}</option>`).join('')}</select></label><small>Optional. Leave names blank to be addressed as boss.</small></fieldset>`;}
root.addEventListener('input',e=>{if(e.target.matches('[data-manager-setup]'))setup[e.target.dataset.managerSetup]=e.target.value;});
root.addEventListener('change',e=>{if(e.target.matches('[data-manager-setup]'))setup[e.target.dataset.managerSetup]=e.target.value;});
root.addEventListener('toggle',e=>{if(e.target.matches('.recruitment-lazy')&&e.target.open){const box=e.target.querySelector('[data-recruitment-content]');if(!box.innerHTML)box.innerHTML=recruitmentPanel(true);markRecruitmentViewed();}},true);
function markRecruitmentViewed(){if(!career)return;for(const el of root.querySelectorAll('[data-recommendation-key]')){const key=el.dataset.recommendationKey;if(career.ui.recommendationReviews?.[key]!=='dismissed')setRecommendationState(key,'viewed');}for(const d of career.streamlined?.decisions||[])if(d.kind==='recruitment'&&d.status==='pending')d.status='done';for(const d of streamState().decisions)if(d.kind==='recruitment'&&d.status==='pending')d.status='done';career.noticeRead=[...new Set([...(career.noticeRead||[]),...career.news.flatMap((n,i)=>(n.kind==='recruitment'||n.kind==='scouting'&&n.action==='coverage')?['news:'+i+':'+n.date]:[])])];save();}
function playerAbilityStars(p){const own=squadPlayers(career.clubId),baseline=own.length?own.reduce((n,x)=>n+x.overall,0)/own.length:65,known=owner(p.id)===career.clubId,level=known?(p.academy?youthLevel(career,source):3):(career.scoutingFunding||0),hash=[...p.id].reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,7),uncertainty=Math.max(2,10-level*2),estimate=Math.max(p.overall,p.potential+((hash%17)-8)*Math.max(0,4-level)/4),rating=n=>Math.max(.5,Math.min(5,Math.round((2.5+(n-baseline)/10)*2)/2)),current=rating(known?p.overall:scoutEstimate(p,career.scoutingFunding||0,scoutKey(owner(p.id))).centre),future=rating(estimate);return `<section class="ability-stars"><b>${html(p.name)}</b><div>Current ability <span aria-label="${current} out of 5 stars"><i class="star-meter" style="--fill:${current/5*100}%" aria-hidden="true">★★★★★</i> ${current.toFixed(1)}</span></div><div>Estimated potential <span aria-label="${future} out of 5 stars"><i class="star-meter" style="--fill:${future/5*100}%" aria-hidden="true">★★★★★</i> ${future.toFixed(1)}</span></div><small>Relative to your squad. Potential range ${rating(estimate-uncertainty).toFixed(1)}–${rating(estimate+uncertainty).toFixed(1)}★; development is not guaranteed.</small></section>`;}
function loanedReserves(){const rows=Object.entries(career.loans||{}).filter(([,l])=>l.parent===career.clubId);if(!rows.length)return '';return `<section class="loaned-reserves"><h3>Loaned-out players · ${rows.length}</h3>${rows.map(([id,l])=>`<article><b>${namedPlayer(player(id))}</b><p>${html(clubName(l.to))} · Returns ${fmtDate(l.end||l.season)}</p>${loanReportLink(id)}${l.recall?`<button class="btn slim" data-action="recall-loan" data-id="${id}" ${career.date<l.recallDate?'disabled':''}>Recall player</button>${career.date<l.recallDate?`<small>Recall available from ${fmtDate(l.recallDate)}.</small>`:''}`:'<small>No early recall clause in this agreement.</small>'}</article>`).join('')}</section>`;}

function halfTimeAdvice(){
 if(!match||match.minute!==45)return '';
 const a=matchObservations({...match,homeId:match.home,awayId:match.away,stats:ensureMatchStats(match)},career.clubId,{halfTime:true}),slots=slotsFor(career.formation),candidates=match.lineup.map((id,i)=>({p:player(id),i,info:id?matchInsight(id,career.clubId,slots[i]):null})).filter(x=>x.p).sort((a,b)=>a.info.condition-b.info.condition),tired=candidates.find(x=>x.info.condition<85),replacement=tired?match.bench.map(player).filter(p=>p&&eligible(p.id)&&suitsRole(p,slots[tired.i])).sort((a,b)=>playerFitness(b.id)-playerFitness(a.id))[0]:null;
 return `<section class="half-time-advice assistant-report"><h3>Half-time · assistant report</h3>${assistantFacts(a)}${tired?`<p><b>Fitness:</b> ${html(tired.p.name)} is at ${tired.info.condition}% condition.</p>`:'<p>No current player is below 85% condition.</p>'}${a.advice.map(t=>`<p class="assistant-suggestion">${html(t)}</p>`).join('')}${replacement&&match.subCount<SUBSTITUTION_LIMIT?`<p>Fresh legs to consider: ${html(replacement.name)} for ${html(tired.p.name)}.</p><button class="btn slim" data-action="half-sub" data-player="${replacement.id}" data-index="${tired.i}">Review suggested substitution</button>`:''}<p class="compact-note">Review changes before applying.</p>${tacticalReviewMarkup({tacticalRecord:match.tacticalRecord,homeId:match.home,events:match.events})}</section>`;
}
let lastGoldMoment='';
function paintMatchHighlights(){if(!match||match.phase!=='live')return;const e=match.events.findLast(e=>e.type==='goal'||e.type==='chance'&&e.onTarget);if(!e||e.minute!==match.minute)return;const key=career.date+':'+e.minute+':'+e.playerId+':'+e.type;if(key===lastGoldMoment)return;lastGoldMoment=key;if(e.type==='chance'&&e.onTarget&&e.keeperId)for(const keeper of root.querySelectorAll(`[data-live-player="${e.keeperId}"]`)){keeper.classList.add('save-pulse');setTimeout(()=>keeper.classList.remove('save-pulse'),1600);}const nodes=[...root.querySelectorAll(`[data-live-player="${e.playerId}"]`),...(e.type==='goal'?root.querySelectorAll('[data-live-score],.live-action-feed'):[])];for(const node of nodes){node.classList.add(e.type==='goal'?'goal-pulse':'shot-pulse');setTimeout(()=>node.classList.remove('goal-pulse','shot-pulse'),e.type==='goal'?3000:1000);}}

const warmedBackgrounds=new Map();
function prewarmClubBackground(){if(typeof Image==='undefined'||!career)return;const site=fixedSurroundings(career.clubId);if(!site)return;const stem=site.assetStem||career.clubId;for(const layer of ['back','front']){const url=`assets/surroundings/${stem}-${layer}.${site.assetExtension||'webp'}?v=1.74.0`;if(warmedBackgrounds.has(url))continue;const img=new Image();img.src=url;img.decode?.().catch(()=>{});warmedBackgrounds.set(url,img);if(warmedBackgrounds.size>8)warmedBackgrounds.delete(warmedBackgrounds.keys().next().value);}}

root.addEventListener('change',e=>{if(!e.target.matches('[data-manager-name]')||!career)return;const words=e.target.value.trim().split(/\s+/),firstName=(words.shift()||'').slice(0,30),surname=words.join(' ').slice(0,30),manager=managerFor(career,career.clubId);career.managerProfile={firstName,surname,nationality:manager?.nationality||''};if(manager)manager.name=[firstName,surname].filter(Boolean).join(' ')||'You';save();render();});


const CALENDAR_OPTIONAL_PROMPTS={
 'loan-report':'Loan follow-up reports','club-event':'Club event updates','board-review':'Routine board reports',recruitment:'Scouting suggestions',investment:'Facility suggestions','stadium-review':'Stadium planning reviews',youth:'Youth recommendations',sale:'Suggested sales',draw:'Draw outcome updates','club-proposal':'Club proposals',
 'draw:league-cup':'Domestic league cup draws','draw:fa-cup':'Domestic main cup draws','draw:champions-league':'Champions League draws','draw:uefa-cup':'UEFA Cup draws'
};
function calendarJourneyActive(){return !!career?.ui.calendarJourney?.target;}
function calendarIgnored(type){return calendarJourneyActive()&&CALENDAR_OPTIONAL_PROMPTS[type]&&career.ui.calendarIgnoredPrompts?.[type]===true;}
function calendarSkipped(key){return calendarJourneyActive()&&(career.ui.calendarSkippedStops||[]).includes(key);}
function beginCalendarJourney(target){if(target!==career.ui.calendarJourney?.target)career.ui.calendarSkippedStops=[];}
function calendarBoardReview(){return career.managerReviewState?.reports.find(r=>!r.read&&(r.urgent||!calendarIgnored('board-review')&&!calendarSkipped('board:'+r.id)));}
function calendarSkipDecision(d){if(!d.urgent&&['loan-report','recruitment','youth','draw'].includes(d.kind)&&!notifyEnabled(d.kind==='draw'?'draws':d.kind))return true;return !d.urgent&&!!CALENDAR_OPTIONAL_PROMPTS[d.kind]&&(calendarIgnored(d.kind)||calendarSkipped('decision:'+d.key));}
function calendarSkipProposal(x){return calendarIgnored('club-proposal')||calendarSkipped('proposal:'+x.id);}
function calendarProcessIgnoredDraws(){if(calendarIgnored('club-event')&&career.clubLife?.firstWeekEvent)career.clubLife.firstWeekEvent.read=true;let e,count=0;while((e=pendingDraw(career))&&calendarIgnored('draw:'+e.competition)&&count++<30){e.round.revealed=e.round.selections?.length??e.round.ties.length;e.round.eventSeen=true;e.round.partialReveal=false;}}
function calendarStopControls(type,key){const j=career.ui.calendarJourney;if(!j||j.target<=career.date||!CALENDAR_OPTIONAL_PROMPTS[type])return '';return `<section class="calendar-prompt-controls"><p>Calendar destination: <b>${fmtDate(j.target)}</b></p><label><input type="checkbox" data-calendar-ignore-current> Ignore ${html(CALENDAR_OPTIONAL_PROMPTS[type].toLowerCase())} in future calendar journeys</label><button class="btn primary" data-action="calendar-skip-prompt" data-type="${type}" data-key="${html(key)}">Skip this prompt & continue →</button><small>Information remains available to review. No spending or player move is approved.</small></section>`;}
function calendarPromptPreferences(){return `<details class="calendar-prompt-preferences"><summary>Calendar pop-ups</summary><p>Choose which optional updates pause a calendar journey. Matches, transfers, contract decisions, urgent availability changes and pressing board reports still stop advancement.</p>${Object.entries(CALENDAR_OPTIONAL_PROMPTS).map(([type,label])=>`<label><input type="checkbox" data-calendar-prompt-type="${type}" ${career.ui.calendarIgnoredPrompts?.[type]?'':'checked'}> ${html(label)}</label>`).join('')}<p>Unchecked types stay available in the club pages and Inbox. Skipping proposals lets their deadlines pass; it never accepts them.</p></details>`;}
function calendarProposalPanel(){const j=career.ui.calendarJourney;if(section==='inbox'&&careerPanelOpen||isStreamlined()||!j?.paused||j.target<=career.date||match||career.matchday||career.date===nextFixture()?.date||pendingDraw(career)||firstWeekEventPending()||boardReviewOpen||(career.offers||[]).some(o=>['new','counter'].includes(o.status)))return '';const due=x=>career.ui.calendarStopAll||!x.deadline||x.deadline<=addDays(career.date,2),x=[...(career.clubLife?.stories||[]).filter(x=>x.status==='pending'),...(career.clubLife?.bookings||[]).filter(x=>x.status==='offered')].find(x=>due(x)&&!calendarSkipProposal(x));if(!x)return '';return `<div class="overlay calendar-proposal-overlay" role="dialog" aria-modal="true" aria-label="Calendar club proposal"><article class="modal"><h2>${html(x.title||'Club proposal')}</h2><p>${html(x.text||'An optional club proposal is ready to review in Inbox.')}</p>${x.deadline?`<p>Reply by ${fmtDate(x.deadline)}.</p>`:''}${calendarStopControls('club-proposal',x.id)}<button class="btn" data-action="route" data-section="inbox">Review in Inbox</button></article></div>`;}
function skipCalendarPrompt(el){const type=el.dataset.type,key=el.dataset.key,j=career.ui.calendarJourney;if(!j||j.target<=career.date||!CALENDAR_OPTIONAL_PROMPTS[type]||match)return;let token;
 if(type.startsWith('draw:')){const e=pendingDraw(career);if(!e||type!=='draw:'+e.competition)return;stopCLDraw();e.round.revealed=e.round.selections?.length??e.round.ties.length;e.round.eventSeen=true;e.round.partialReveal=false;drawFlowOpen=false;}
 else if(type==='board-review'){const r=career.managerReviewState?.reports.find(r=>r.id===key&&!r.read);if(!r||r.urgent)return;token='board:'+r.id;boardReviewOpen=null;}
 else if(type==='club-event'){const event=career.clubLife?.firstWeekEvent;if(!event||event.id!==key)return;event.read=true;}
 else if(type==='club-proposal'){const x=[...(career.clubLife?.stories||[]),...(career.clubLife?.bookings||[])].find(x=>x.id===key&&['pending','offered'].includes(x.status));if(!x)return;token='proposal:'+key;}
 else{const d=streamPending(true).find(d=>d.key===key&&d.kind===type&&!d.urgent);if(!d)return;token='decision:'+d.key;streamDecisionOpen=null;}
 if(token)career.ui.calendarSkippedStops=[...new Set([...(career.ui.calendarSkippedStops||[]),token])].slice(-200);if((el.closest?.('.modal')?.querySelector('[data-calendar-ignore-current]')||root.querySelector('[data-calendar-ignore-current]'))?.checked){career.ui.calendarIgnoredPrompts??={};career.ui.calendarIgnoredPrompts[type]=true;}save();if(isStreamlined())return streamlinedContinue(j.target);return advanceToDate(j.target);
}

function refreshSubstitutionPicker(){const old=root.querySelector('.substitution-picker'),drawer=root.querySelector('.live-decisions');if(!old||!drawer){render();return;}const scroll=drawer.scrollTop,focused=document.activeElement,action=old.contains(focused)?focused.dataset.action:null,playerId=focused?.dataset.player,index=focused?.dataset.index,holder=document.createElement('div');holder.innerHTML=substitutionPicker();const next=holder.firstElementChild;old.replaceWith(next);drawer.scrollTop=scroll;if(action){const selector=`[data-action="${action}"]`+(playerId?`[data-player="${playerId}"]`:index!==undefined?`[data-index="${index}"]`:'');next.querySelector(selector)?.focus({preventScroll:true});}}
let comparisonReturnFocus=null;
function renderComparisonOverlay(){const old=root.querySelector('.comparison-overlay'),scroll=old?.querySelector('.modal')?.scrollTop||0,focused=document.activeElement,focus=old?.contains(focused)?focused.matches('[data-comparison-scope]')?'[data-comparison-scope]':focused.matches('[data-comparison-player]')?'[data-comparison-player]':focused.dataset.comparisonFilter?`[data-comparison-filter="${focused.dataset.comparisonFilter}"]`:null:null;if(!comparisonPlayer){old?.remove();if(comparisonReturnFocus?.isConnected)comparisonReturnFocus.focus({preventScroll:true});comparisonReturnFocus=null;syncNavigation();return;}if(!old)comparisonReturnFocus=focused;const holder=document.createElement('div');holder.innerHTML=comparisonPanel(!!old?.querySelector('.other-comparisons[open]'));const next=holder.firstElementChild;if(!next)return;if(old)old.replaceWith(next);else root.querySelector('.career-screen')?.append(next);const modal=next.querySelector('.modal');if(modal)modal.scrollTop=scroll;next.querySelector(focus||'[data-action="comparison-close"]')?.focus({preventScroll:true});syncNavigation();}


function progressChange(n){return `<b class="${n>0?'rank-up':n<0?'rank-down':'progress-flat'}">${n>0?'↑ +'+n:n<0?'↓ '+n:'— 0'}</b>`;}
function playerProgressPanel(p){const a=progressSummary(career,p);if(!a)return '';const own=owner(p.id)===career.clubId||career.loans[p.id]?.parent===career.clubId,known=own&&!p.academy,totals=playerTotals(career,p.id),since=a.origin==='joined'?'Since joining':a.origin==='start'?'Since career start':'Since tracking began';return `<section class="player-progress-card"><h3>Development & club record</h3>${known?`<div class="progress-numbers"><div><small>${since} · ${fmtDate(a.since)}</small>${progressChange(a.sinceChange)}</div><div><small>${a.seasonSince===career.seasonStart?'This season':'Tracked this season'} · ${a.seasonLabel}</small>${progressChange(a.seasonChange)}</div></div><p class="compact-note">Changes are overall ability points. Match form and physical condition are separate.</p><p class="development-explanation">${html(developmentAssessment(career,source,p,nextFixture()).reason)}</p>`:''}<p>${totals.appearances} recorded competitive appearances · ${totals.goals} goals for your club.</p><details class="player-season-record"><summary>Season-by-season record · ${a.records.length}</summary><p class="compact-note">Your managed career only; league and cup matches combined. Friendlies excluded. Older saves may have gaps where reports are no longer available.</p><div class="table-wrap"><table><thead><tr><th>Season</th><th>Club</th><th>Apps</th><th>G</th><th>Avg</th></tr></thead><tbody>${a.records.map(r=>`<tr><td>${r.start.slice(0,4)}–${String(Number(r.start.slice(0,4))+1).slice(-2)}</td><td>${html(clubName(r.clubId))}</td><td>${r.apps}</td><td>${r.goals}</td><td>${r.ratedMinutes?(r.ratingTotal/r.ratedMinutes).toFixed(2):'—'}</td></tr>`).join('')||'<tr><td colspan="5">No competitive appearances recorded.</td></tr>'}</tbody></table></div></details>${a.milestones.length?`<details class="player-milestones"><summary>Player milestones</summary>${a.milestones.map(m=>`<p><small>${fmtDate(m.date)}</small><br>${html(m.title)}</p>`).join('')}</details>`:''}</section>`;}
function youthAdvicePanel(p){const subject=p.promoted||p.calledUp?player(p.id)||p:p,a=youthAdvice(career,source,subject);return `<section class="youth-advice"><b>Assistant: ${html(a.title)}</b><p>${html(a.reason)}</p><small>${a.available} suitable senior option${a.available===1?'':'s'} available · ${Math.max(0,registrationLimit(career)-a.space)} registration places free. Estimates are uncertain; development is not guaranteed.</small></section>`;}
function retirementPlanningPanel(){const rows=retirementOutlook(career,source);return `<section class="development-overview retirement-planning"><h3>Retirement & succession</h3><button class="btn slim" data-action="route" data-section="squad" data-sub="succession">Review the whole squad →</button><details class="cl-help"><summary>Age watch</summary><p>Announced plans come first. Age watch is a planning reminder, not a retirement prediction. Goalkeepers enter age watch at 36; outfield players at 33.</p></details>${rows.map(r=>{const p=player(r.id),status=r.planned===null?'Age watch · no retirement announced':r.remaining===0?'Announced retirement · end of this season':r.remaining===1?'Announced retirement · end of next season':`Announced retirement · after season ${r.planned}`;return `<article class="planning-priority"><button class="btn slim" data-action="compare-player" data-player="${r.id}">${namedPlayer(p)} · ${r.position} · Age ${r.age}</button><p><b>${html(status)}</b>${r.onLoan?' · Currently out on loan':''}</p><p>${r.cover.length?`Senior cover: ${r.cover.map(id=>html(player(id).name)).join(', ')}. ${r.available.length} currently fit and unsuspended.`:'No registered permanent senior cover identified for this position.'}</p><p class="compact-note">${r.cover.length?'Compare ability and your formation before choosing a successor.':'Review youth readiness, loans or recruitment before committing to a replacement.'}</p></article>`}).join('')||'<p>No announced retirements or players on age watch.</p>'}<p class="compact-note">Cover includes other registered permanent senior players with at least 75% positional suitability, excluding loans, agreed departures and retirements announced for this or next season. Several players may share the same cover; academy readiness is assessed separately.</p><div class="journey-actions"><button class="btn slim" data-action="open-youth">Review youth prospects →</button><button class="btn slim" data-action="route" data-section="squad" data-sub="${isStreamlined()?'stream-market':'transfers'}">Review recruitment →</button></div></section>`;}
function developmentOverview(){const pool=squadPlayers(career.clubId).filter(p=>!p.academy).sort((a,b)=>{const x=progressSummary(career,a),y=progressSummary(career,b);return (y?.seasonChange||0)-(x?.seasonChange||0)||a.age-b.age;});return `<section class="development-overview"><h3>Player development</h3><p>Development and player careers</p><div class="journey-actions"><button class="btn slim" data-action="open-youth">Youth advice →</button><button class="btn slim" data-action="route" data-section="squad" data-sub="${isStreamlined()?'stream-market':'transfers'}">Loans & squad places →</button></div><details class="cl-help"><summary>Tracking older saves</summary><p class="compact-note">Existing saves begin ability tracking from the update date. No earlier ratings are invented. Tap a player for recorded seasons and milestones.</p></details><div class="development-progress-list">${pool.map(p=>{const a=progressSummary(career,p);return `<button class="development-progress-row" data-action="compare-player" data-player="${p.id}"><span><b>${namedPlayer(p)}</b><small>${roleTags(p)} · Age ${p.age} · ${p.overall} OVR</small></span><span><small>${a?.seasonSince===career.seasonStart?'This season':'Since tracking'}</small>${progressChange(a?.seasonChange||0)}</span></button>`}).join('')}</div></section>`;}
function loanProgressComparison(l,r){const previous=l.previousReport,rate=r.fixtures?r.windowMinutes/r.fixtures:null,old=previous?.fixtures?previous.windowMinutes/previous.fixtures:null;return `<section class="loan-progress-comparison"><h4>Playing-time trend</h4><p>${rate===null?'No competitive fixtures in this report window.':Math.round(rate)+' minutes per borrower competitive fixture.'}${old!==null&&rate!==null?' '+(rate>old?'↑ Improving':rate<old?'↓ Reduced':'Unchanged')+' versus the previous report ('+Math.round(old)+' minutes).':previous?' The previous report had no competitive fixtures.':' This first report starts the comparison.'}</p>${previous?`<p>Ability since previous report: ${progressChange(r.ability-previous.ability)} · Last report ${fmtDate(previous.date)}.</p>`:''}<small>Windows may contain different numbers of games. Minutes per fixture make the comparison fairer.</small></section>`;}
function roleSelect(p,value,attribute){return `<select class="select" ${attribute}>${Object.entries(SQUAD_ROLES).map(([id,r])=>`<option value="${id}" ${value===id?'selected':''} ${id==='prospect'&&p.age>23?'disabled':''}>${r.label}</option>`).join('')}</select>`;}
function patiencePanel(p){const n=negotiationStatus(career,p.id),feedback=n.blocked?`Approach again from ${fmtDate(n.cooldownUntil)}.`:n.cooldownUntil?'The player is willing to reopen talks.':n.feedback||'No rejected offers in these talks yet.';return `<section class="patience-panel ${n.annoyance>=75?'angry':n.annoyance>=40?'impatient':''}" aria-label="Player and agent annoyance"><div><b>Player / agent annoyance</b><strong>${Math.round(n.annoyance)}/100</strong></div><progress max="100" value="${n.annoyance}" aria-label="Annoyance ${Math.round(n.annoyance)} out of 100"></progress><p role="status">${html(n.label)} · ${html(feedback)}</p>${n.lastOffer!==undefined?`<div class="negotiation-counter"><span>Last submitted wage <b>${fmtMoney(n.lastOffer)}/week</b></span><span>${n.status==='agreed'?'Agreed wage':'Agent counter'} <b>${fmtMoney(n.status==='agreed'?n.lastOffer:n.lastDemand)}/week</b></span><span>Contract term <b>${n.lastYears} year${n.lastYears===1?'':'s'}</b></span><span>Playing role <b>${html(SQUAD_ROLES[n.lastRole]?.label||'No role specified')}</b></span></div><p class="compact-note">${n.status==='agreed'?'Personal terms accepted.':n.blocked?'Talks are suspended; changing the form will not reopen them.':`Wage gap on the last submitted terms: ${fmtMoney(Math.max(0,n.lastDemand-n.lastOffer))}/week. Term and role change the asking wage.`}</p>`:''}<small>${n.blocked?`Offers reopen in ${Math.max(0,Math.ceil((Date.parse(n.cooldownUntil)-Date.parse(career.date))/86400000))} game days. Advance the game calendar to ${fmtDate(n.cooldownUntil)}.`:'Low and repeated offers use more patience.'} Closing talks keeps this meter.</small></section>`;}
function recentAppearances(p){
 const st=career.players[p.id]||{};
 return st.selectionKey===career.clubId+'-'+career.season?String(st.recentSelection||'').slice(-5):'';
}
function dressingRoomProfile(p){
 if(owner(p.id)!==career.clubId)return '';
 const {temperament,priority}=playerCharacter(career,p),st=career.players[p.id]||{},run=recentAppearances(p);
 const status=st.request?'Wants a '+st.request:run?st.reason:'';
 return `<details class="cl-help"><summary>${temperament} · ${priority}${st.trustClub===career.clubId&&st.trust>=10?' · Trusts your selection':''}</summary>
 ${status?'<p>'+html(status)+'</p>':''}
 ${run?'<small>Last '+run.length+' available · latest on right</small><div class="selection-strip">'+[...run].map(x=>'<span class="'+(x==='S'?'started':'')+'">'+(x==='S'?'Start':x==='B'?'Sub':'Out')+'</span>').join('')+'</div>':''}</details>`;
}
function dressingRoomWatch(){
 const concerns=squadPlayers(career.clubId).filter(p=>{
  const st=career.players[p.id]||{},run=recentAppearances(p);
  return st.request||run.endsWith('---S')||(run.endsWith('--')&&(st.happiness??70)<55);
 }).sort((a,b)=>{
  const rank=p=>(career.players[p.id]?.request?-100:0)+(career.players[p.id]?.happiness??70);
  return rank(a)-rank(b);
 });
 if(!concerns.length)return '';
 return `<details class="cl-help"><summary>Playing time · ${concerns.length}</summary>${concerns.map(p=>{
 const st=career.players[p.id],run=recentAppearances(p);
 return `<button class="selection-note" data-action="focus-player" data-player="${html(String(p.id))}"><b>${html(p.name)}</b> · ${st.request?'Wants a '+html(st.request):run.endsWith('---S')?'Back in the XI':'Unused in last '+run.match(/-+$/)[0].length}</button>`;
 }).join('')}</details>`;
}
function roleSummary(p){if(owner(p.id)!==career.clubId)return '';const a=roleAssessment(career,p);return a?`<section class="role-summary"><b>Agreed role: ${html(a.label)}</b><p class="role-expectation">${a.role==='starter'?'Expected to start at least 65% of available competitive matches.':a.role==='rotation'?'Expected to play 15+ minutes in at least 30% of available competitive matches.':'Expected to play 15+ minutes in at least 12% of available competitive matches.'}</p><small>Agreed ${fmtDate(a.agreedOn)} · reviewed over up to eight available competitive matches.</small><p>${a.games?`${a.starts} starts · ${a.appearances} appearances of 15+ minutes · ${a.minutes} minutes across ${a.games} recent available competitive matches.`:'Playing-time assessment starts with upcoming competitive games.'}</p><small>${a.games<4?'Assessment still developing.':a.onTrack?'Playing time is on track.':'Playing time is below the agreed role; morale can fall at the next role review.'} Injury, suspension and loan absences are excluded.</small></section>`:'<p class="compact-note">No playing-time role has been promised in this career.</p>';}
function personalDraft(o,p){return o.draftTerms||{wage:o.personalTerms?.wage||termsDemand(career,source,p,2,expectedRole(career,source,p),'signing'),years:o.personalTerms?.years||2,role:o.personalTerms?.role||expectedRole(career,source,p)};}
function validIncomingQuote(o,p){return !!(o&&p&&o.id===p.id&&o.incoming&&o.personalTerms?.agreedDate===career.date&&validTerms(o.personalTerms)&&!negotiationStatus(career,p.id).blocked);}
function negotiationSummary(o,p){const stance=sellingPosition(p),base=estimatedBid(p,career),asking=stance.askingPrice??(o.bid?base:o.fee);return `<section class="negotiation-summary"><h3>Club terms</h3><div class="detail-row"><span>${p.freeAgent?'Transfer fee':'Club asking price'}</span><b>${fmtMoney(asking)}</b></div>${stance.multiplier>1?`<p>Estimate ${fmtMoney(base)} · ${Math.round((stance.multiplier-1)*100)}% premium.</p>`:''}<p class="${stance.blocked?'decision-alert':''}">${html(stance.reason)}</p><p class="compact-note">Permanent registered cover is assessed across the whole formation, including confirmed departures. Temporary injuries do not change structural cover. Summer agreements also require at least 18 retained permanent players. Existing quotes are rechecked before commitment.</p><p>Player expects: ${SQUAD_ROLES[expectedRole(career,source,p)].label}.</p></section>`;}
function personalTermsPanel(o,p){const d=personalDraft(o,p),n=negotiationStatus(career,p.id);return `<section class="personal-terms"><h3>Player / agent terms</h3><small>Priority · ${playerCharacter(career,p).priority}</small>${expiryOffer(p)?.settled?'<p>Prefers to stay. Will consider a move if his club accepts a bid and you agree personal terms.</p>':''}${patiencePanel(p)}<div class="renewal-fields"><label>Weekly wage (£)<input class="input" type="number" min="50" max="1000000" step="50" data-personal-wage value="${d.wage}"></label><label>Contract<select class="select" data-personal-years>${[1,2,3,4].map(y=>`<option value="${y}" ${d.years===y?'selected':''}>${y} year${y===1?'':'s'}</option>`).join('')}</select></label><label>Playing role${roleSelect(p,d.role,'data-personal-role')}</label></div><p class="compact-note">Editing these fields prepares an offer; submit it to negotiate. The last submitted terms remain above.</p><p data-personal-demand>Agent asks ${fmtMoney(termsDemand(career,source,p,d.years,d.role,'signing'))}/week for this role and term.</p><p data-personal-status>${validIncomingQuote(o,p)?(o.expiryOnly?(rivalWins(career,source,p,o.personalTerms)?'Rival offer preferred. Improve your terms.':'Personal terms agreed. Confirm the free move below.'):'Personal terms agreed. Review the fee before confirming.'):'Personal terms have not been agreed. No money is committed.'}</p><button class="btn" data-action="agree-personal-terms" ${n.blocked||(!o.expiryOnly&&sellingPosition(p).blocked)?'disabled':''}>Agree personal terms</button></section>`;}
function transferFinance(o,p){const weekly=weeklyWages(),wage=o.incoming?(o.personalTerms?.wage||personalDraft(o,p).wage):p.wage,after=weekly+(o.incoming?wage:-wage),cash=career.balance+(o.incoming?-o.fee:o.fee);const headroom=clubWageOutlook(career,source,o.incoming?wage:-wage).headroom;return `<h3>Financial impact</h3>${headroom<0?`<p class="decision-alert">Weekly wages exceed budget by ${fmtMoney(-headroom)}.</p>`:''}<div class="cl-money"><div><small>Cash after deal</small><b>${fmtMoney(cash)}</b></div><div><small>Weekly wages</small><b>${o.incoming?'+':'−'}${fmtMoney(wage)}</b></div></div><details class="cl-forecast"><summary>Four-week forecast & payroll</summary>${cashForecastMarkup(after,cash)}${[['Cash available after four payrolls',Math.max(0,career.balance-weekly*4)],['Weekly wage headroom after deal',headroom],['Weekly payroll after deal',after],['Cash after four payrolls',cash-after*4]].map(([label,value])=>`<div class="detail-row"><span>${label}</span><b>${fmtMoney(value)}</b></div>`).join('')}<p class="compact-note">Includes current loan wage shares and paid players awaiting registration. Uses the proposed weekly wage. Future match income and other spending are excluded.</p></details>${cash-after*4<0?'<p class="decision-alert">Less than four weekly payrolls remain in cash.</p>':''}${cashOutlook(career,myClub(),after,{balance:cash}).forecast<0?'<p class="decision-alert">The proposed deal leaves a negative four-week balance after regular income and costs.</p>':''}`;}
function refreshPersonalDraft(){const o=transferReview,p=player(o?.id);if(!o?.incoming||!p)return;o.draftTerms={wage:Number(root.querySelector('[data-personal-wage]')?.value),years:Number(root.querySelector('[data-personal-years]')?.value),role:root.querySelector('[data-personal-role]')?.value};o.personalTerms=null;const demand=root.querySelector('[data-personal-demand]');if(demand)demand.textContent='Agent asks '+fmtMoney(termsDemand(career,source,p,o.draftTerms.years,o.draftTerms.role,'signing'))+'/week for this role and term.';const status=root.querySelector('[data-personal-status]');if(status)status.textContent='Terms changed. Ask the agent to agree before confirming.';const finances=root.querySelector('[data-transfer-finance]');if(finances){const expanded=finances.querySelector('.cl-forecast')?.open;finances.innerHTML=transferFinance(o,p);if(expanded)finances.querySelector('.cl-forecast').open=true;}for(const button of root.querySelectorAll('[data-action="expiry-confirm"],[data-action="submit-bid"],[data-action="accept-offer"][data-confirm="true"],[data-action="agree-future-transfer"]'))button.disabled=true;}
function handleNegotiationTools(el){if(el.disabled||calendarAdvancing)return false;const a=el.dataset.action;if(a==='agree-personal-terms'){if(match)return true;const o=transferReview,p=player(o?.id);if(!o?.incoming||!p||career.loans[p.id]||(o.expiryOnly?!expiryOffer(p)?.ready:sellingPosition(p).blocked))return true;const d=personalDraft(o,p),result=negotiateTerms(career,source,p,Number(root.querySelector('[data-personal-wage]')?.value??d.wage),Number(root.querySelector('[data-personal-years]')?.value??d.years),root.querySelector('[data-personal-role]')?.value||d.role,'signing');o.draftTerms={wage:Number(root.querySelector('[data-personal-wage]')?.value??d.wage),years:Number(root.querySelector('[data-personal-years]')?.value??d.years),role:root.querySelector('[data-personal-role]')?.value||d.role};o.personalTerms=result.terms||null;save();render();if(result.error)toast(result.error);return true;}if(a==='recruit-compare'){comparisonPlayer=el.dataset.id;comparisonOther=el.dataset.other||null;comparisonScope='own';comparisonQuery='';renderComparisonOverlay();return true;}if(a==='recruit-alternatives'){const p=player(el.dataset.id),box=root.querySelector(`[data-alternatives-for="${el.dataset.id}"]`);if(!p||!box)return true;const details=box.closest('details');if(details)details.open=true;const rows=recruitmentAlternatives(career,source.players,slotsFor(career.formation),scoutKey(career.clubId),p,el.dataset.role).filter(x=>!sellingPosition(x.p).blocked);box.innerHTML=rows.map(({p:x,fee,assessment})=>`<article><b>${html(x.name)} · ${x.freeAgent?'Free agent':'Cheaper transfer'}</b><p>${assessment.low}–${assessment.high} estimated ability · ${fmtMoney(fee)} fee · ${fmtMoney(x.wage)}/week.</p><button class="btn slim" data-action="bid" data-id="${x.id}" data-role="${assessment.role}">Review alternative</button></article>`).join('')||'<p>No cheaper or free option meets the role, availability and payroll reserve checks.</p>';return true;}return false;}
root.addEventListener('input',event=>{if(event.target.matches('[data-personal-wage]'))refreshPersonalDraft();});
root.addEventListener('change',event=>{if(event.target.matches('[data-personal-years],[data-personal-role]'))refreshPersonalDraft();});
function recruitmentContext(p,role,assessment){const a=assessment||signingAssessment(career,source.players,slotsFor(career.formation),p,scoutKey(career.clubId),role);return `<div class="recruitment-context"><p>${a.row?`${a.row.need} ${a.role} places · ${a.row.available.length} available suitable players.`:''}${a.best?` Current best option: ${html(a.best.name)} (${a.current} effective ability).`:' No current suitable option.'}</p>${a.best?`<button class="btn slim" data-action="recruit-compare" data-id="${p.id}" data-other="${a.best.id}">Compare with current option</button>`:''}<details><summary><button class="btn slim" data-action="recruit-alternatives" data-id="${p.id}" data-role="${a.role}">Cheaper / free alternatives</button></summary><div data-alternatives-for="${p.id}"></div></details></div>`;}
function processLoanReports(){const rows=loanDay(career,source)||[];if(isStreamlined())for(const {id,report}of rows)streamEnqueue('loan-report',`loan-report:${id}:${report.date}`,'Loan follow-up report',{playerId:id,reportDate:report.date});}
function loanReportLink(id){const r=career.loans[id]?.currentReport;return r?`<p class="loan-follow-up ${r.concern?'needs-review':''}">${html(r.label)} · ${fmtDate(r.date)} <button class="btn slim" data-action="open-loan-report" data-id="${id}">View loan report</button></p>`:'';}
function loanReportContent(id){const l=career.loans[id],p=player(id),r=l?.currentReport;if(!l||!p||!r)return '<p>This loan report is no longer current.</p>';return `<h3>${namedPlayer(p)} · ${html(clubName(l.to))}</h3><p><b>${html(r.label)}</b></p><div class="detail-row"><span>Recent appearances / minutes</span><b>${r.windowAppearances} / ${r.windowMinutes}</b></div>${loanProgressComparison(l,r)}<div class="detail-row"><span>Borrower competitive fixtures</span><b>${r.fixtures}</b></div><div class="detail-row"><span>Total appearances / minutes</span><b>${r.appearances} / ${r.minutes}</b></div><div class="detail-row"><span>Average rating</span><b>${r.average||'—'}</b></div><div class="detail-row"><span>Current ability / change</span><b>${r.ability} / ${r.gain>=0?'+':''}${r.gain}</b></div><p>Expected ${html(l.role||'squad role')}. Returns ${fmtDate(l.end||l.season)}. Playing time and development are not guaranteed.</p>`;}
function loanReportPanel(){const l=career.loans[loanReportPlayer];if(!l?.currentReport||match)return '';return `<div class="overlay loan-report-overlay" role="dialog" aria-modal="true" aria-label="Loan follow-up"><article class="modal"><button class="panel-close" data-action="close-loan-report" aria-label="Close loan report">×</button><h2>Loan follow-up</h2>${loanReportContent(loanReportPlayer)}${l.recall?`<button class="btn primary" data-action="recall-loan" data-id="${loanReportPlayer}" ${career.date<l.recallDate?'disabled':''}>Recall player${career.date<l.recallDate?' from '+fmtDate(l.recallDate):''}</button>`:'<p>No early recall clause was agreed.</p>'}<button class="btn" data-action="close-loan-report">Keep loan running</button></article></div>`;}

function historyResult(r){return r?`${fmtDate(r.date)} · ${r.neutral?'Neutral venue':r.home?'Home':'Away'} v ${html(clubName(r.opponent))} · ${r.us}–${r.them}`:'No competitive result recorded yet.';}
function seasonHighlightsPanel(r){const h=r.highlights;if(!h)return '<section><h3>Season highlights</h3><p>Performance awards were not recorded for this archived season.</p></section>';const award=(title,p)=>`<div class="history-award"><small>${title}</small><b>${p?html(p.name):'Not enough recorded performances'}</b>${p?`<span>${p.apps} apps · ${p.goals} goals${p.average!==null?' · '+p.average.toFixed(2)+' average':''}</span>`:''}</div>`;return `<section class="season-highlights"><h3>Season highlights</h3><p class="compact-note">Competitive club performances only. Rating awards require five appearances; averages are weighted by minutes. Young player: age 21 or under at review. Best signing: a recorded arrival this season.</p><div class="history-awards">${award('Standout player',h.standout)}${award('Young player of the season',h.young)}${award('Best signing by average rating',h.signing)}${award('Leading scorer',h.scorer)}</div><p><b>Biggest win:</b> ${historyResult(h.win)}</p><p><b>Biggest defeat:</b> ${historyResult(h.defeat)}</p><p class="compact-note">Based on ${h.reports} retained competitive match reports. Older saves can have gaps; missing performances are not estimated.</p></section>`;}
function clubHistoryPanel(){const h=career.clubHistory,reviews=(career.seasonReviews||[]).slice().reverse(),players=new Map(source.players.map(p=>[p.id,p])),totals=new Map();for(const r of career.playerProgress?.records||[]){if(r.clubId!==career.clubId)continue;const a=totals.get(r.id)||{id:r.id,apps:0,goals:0};a.apps+=r.apps;a.goals+=r.goals;totals.set(r.id,a);}const leaders=(key)=>[...totals.values()].filter(r=>r[key]>0).sort((a,b)=>b[key]-a[key]||a.id.localeCompare(b.id)).slice(0,10).map(r=>`<div class="row"><span>${html(players.get(r.id)?.name||r.id)}</span><b>${r[key]}</b></div>`).join('')||`<p>No competitive ${key==='goals'?'goals':'appearances'} recorded yet.</p>`;const honours=reviews.flatMap(r=>[...(r.league.position===1?[`${r.label} · ${divisionInfo(r.league.division).name} champions`]:[]),...r.competitions.filter(x=>x.outcome==='Winners').map(x=>`${r.label} · ${x.title}`)]);return `<section class="club-history"><h3>Club records & history</h3>${clubMovementPanel(career.clubId)}<p>Your managed career: completed seasons, honours and competitive records. Friendlies are excluded. Older saves may have gaps where reports were not retained.</p><h3>Honours</h3>${honours.map(t=>`<p>🏆 ${html(t)}</p>`).join('')||'<p>No recorded trophies yet.</p>'}<h3>Season finishes & promotions</h3><div class="list">${reviews.map(r=>`<button class="row" data-action="open-season-review" data-season="${r.season}"><span><b>${html(r.label)} · ${html(divisionInfo(r.league.division).name)}</b><small>Position ${r.league.position} · ${r.league.Pts} points · ${html(r.league.movement)}</small></span><span>Review →</span></button>`).join('')||'<p>Your first finish is recorded once all season competitions are complete.</p>'}</div><h3>Match records</h3><p><b>Biggest win:</b> ${historyResult(h?.win)}</p><p><b>Biggest defeat:</b> ${historyResult(h?.defeat)}</p><p><b>Highest home attendance:</b> ${h?.attendance?`${h.attendance.attendance.toLocaleString('en-GB')} · ${historyResult(h.attendance)}`:'No home competitive attendance recorded.'}</p><div class="history-columns"><section><h3>Most club appearances</h3>${leaders('apps')}</section><section><h3>Leading club scorers</h3>${leaders('goals')}</section></div><h3>Former-player updates</h3>${career.news.filter(n=>n.kind==='former-player').slice(-5).reverse().map(n=>`<p><small>${fmtDate(n.date)}</small><br>${html(n.text)}</p>`).join('')||'<p>Recorded transfers involving former players will appear here.</p>'}<h3>Club milestones</h3>${(h?.events||[]).slice().reverse().map(e=>`<p><small>${fmtDate(e.date)}</small><br>${html(e.text)}</p>`).join('')||'<p>Promotions, trophies, European qualification and completed stadium expansions will appear here.</p>'}</section>`;}

function selectionAdvice(){
 const slots=slotsFor(career.formation),pool=squadPlayers(career.clubId).filter(p=>!career.lineup.includes(p.id)&&eligible(p.id));
 return career.lineup.map((id,i)=>{const p=player(id);if(!p)return null;const reason=!eligible(id)?(cupTiedBadge(id)?'Cup-tied':clubAvailability(id)):playerFitness(id)<80?playerFitness(id)+'% condition':positionRatio(p,slots[i])<.75?'Unfamiliar with '+slots[i]:null;if(!reason)return null;const replacement=pool.filter(x=>suitsRole(x,slots[i])&&(!eligible(id)||positionRatio(p,slots[i])<.75||playerFitness(x.id)>playerFitness(id)+5)).sort((a,b)=>playerFitness(b.id)-playerFitness(a.id)||effectivePosition(b,slots[i])-effectivePosition(a,slots[i]))[0]||null;return {p,reason,replacement};}).filter(Boolean);
}
function assistantFacts(a){const visible=isStreamlined()?a.facts.slice(0,2):a.facts;return visible.map(t=>`<p>${html(t)}</p>`).join('')+(isStreamlined()&&a.facts.length>2?`<details class="assistant-detail"><summary>Supporting match facts</summary>${a.facts.slice(2).map(t=>`<p>${html(t)}</p>`).join('')}</details>`:'');}
function assistantPostReport(r){const a=matchObservations(r,career.clubId);return `<section class="assistant-report post-assistant-report"><h3>Assistant · match review</h3>${assistantFacts(a)}${a.standout?`<p><b>Standout:</b> ${html(player(a.standout.id)?.name||a.standout.id)} · ${a.standout.rating.toFixed(1)} (${a.standout.minutes} minutes).</p>`:''}</section>${tacticalReviewMarkup(r)}`;}

function targetContext(t){const boundary=html(clubName(t.clubId)),level=t.gap===0?'Level on points with '+boundary:`${t.gap} point${t.gap===1?'':'s'} ${t.inside?'clear of':'behind'} ${boundary}`,games=t.gamesDifference>0?` · ${t.gamesDifference} game${t.gamesDifference===1?'':'s'} in hand`:t.gamesDifference<0?` · played ${-t.gamesDifference} more game${t.gamesDifference===-1?'':'s'}`:'';return `<p class="league-target"><b>${html(t.label)}</b><span>${level}${games}. ${t.key==='title'?(t.inside?'Currently first.':''):(t.inside?'Currently at or above the cutoff.':'Currently below the cutoff.')}</span></p>`;}

function leagueSituationPanel(before=null){const s=leagueSituation(career,source);if(!s)return '';const targets=[...s.targets].sort((a,b)=>{const priority=t=>t.key==='safety'&&s.position>s.size-6?0:t.key==='automatic'&&s.position<=6?0:t.key==='cl'&&s.position<=7?0:t.key==='playoffs'?1:t.key==='title'?2:3;return priority(a)-priority(b);}),main=!s.started?[]:isStreamlined()?targets.slice(0,2):targets,extra=s.started&&isStreamlined()?targets.slice(2):[],runIn=clubFixtures().filter(f=>f.homeGoals===null&&f.kind==='league'&&f.competition===s.division).slice(0,5),changes=leagueChanges(before,s);return `<section class="league-situation"><h3>${html(s.divisionName)} · ${s.complete?'Final regular-season position':'League situation'}</h3><p><b>${s.started?`Position ${s.position}/${s.size} · ${s.points} points`:'No league results yet'}</b><br>${s.remaining} league game${s.remaining===1?'':'s'} remaining · ${s.played} played.</p>${s.titleSecured?'<p class="confirmed-season">League title mathematically secured.</p>':''}${s.promotionConfirmed?'<p class="confirmed-season">Promotion confirmed by the game’s completed league / play-off results.</p>':''}${changes.length?`<div class="season-changes">${changes.map(t=>`<p>${html(t)}</p>`).join('')}</div>`:''}${main.map(targetContext).join('')}${extra.length?`<details><summary>Other league targets</summary>${extra.map(targetContext).join('')}</details>`:''}${s.started&&(s.division==='premier'||s.qualification.startsWith('Projected'))?`<p>${html(s.qualification)}.</p><p class="compact-note">Cup winners and title holders can change European places.</p>`:''}${s.division==='scot-first'?'<p class="compact-note">Champions are promoted; there are no play-offs or relegation below this playable division.</p>':s.division==='scot-premier'?'<p class="compact-note">The bottom club goes down. The First Division champions come up.</p>':s.division!=='premier'?'<p class="compact-note">Top two go up. Third to sixth enter the play-offs.</p>':''}${s.division==='second'?'<p class="compact-note">No relegation below the playable Second Division.</p>':''}${runIn.length?`<details class="run-in-fixtures" ${s.remaining<=10?'open':''}><summary>${s.remaining<=10?'League run-in':'Next league fixtures'}</summary>${runIn.map(f=>{const rival=runInRival(s,f,career.clubId);return `<p class="${rival?'run-in-rival':''}"><b>${fmtDate(f.date)} · ${f.home===career.clubId?'Home':'Away'} v ${html(clubName(opposition(f,career.clubId)))}</b>${rival?`<br>${rival.label} · #${rival.position} · ${rival.gap} points apart`:''}</p>`}).join('')}</details>`:''}<button class="btn slim" data-action="view-own-league">League table →</button></section>`;}
function cupProgressMarkup(id,p=competitionProgress(career,id)){return `<p><b>${html(p.status)}</b>${p.stage?' · '+html(p.stage):''}</p>${p.drawDate?`<p>Draw scheduled: ${fmtDate(p.drawDate)}. Opponent remains hidden until the draw is revealed.</p>`:''}${p.group?`<p>Group ${html(p.group)} · Position ${p.position} · ${p.points} points · ${p.remaining} group games remaining.</p><p class="compact-note">Progression follows this competition’s format; a group position alone does not confirm qualification.</p>`:''}${p.aggregate?.played===0?'<p>Two-legged tie · neither leg played.</p>':p.aggregate?`<p><b>Aggregate: ${p.aggregate.us}–${p.aggregate.them}</b> from ${p.aggregate.played}/${p.aggregate.total} legs played (your club first).${p.aggregate.played<2?' Tie not decided; period away-goals rules apply.':''}</p>`:''}${p.decision?`<p>Last leg / match decision: ${html(p.decision)}.</p>`:''}${p.next?`<p><b>Next:</b> ${fmtDate(p.next.date)} · ${p.next.neutral?'Neutral venue':p.next.home===career.clubId?'Home':'Away'} v ${html(clubName(opposition(p.next,career.clubId)))}${p.next.legs===2?' · Leg '+p.next.leg:''}${p.next.replay?' · Replay':''}.</p>`:''}`;}
function cupProgressCard(id){return `<section class="competition-progress-card"><h3>${html(cupName(id))} · your progress</h3>${cupProgressMarkup(id)}</section>`;}
function reportSeasonContext(r){if(r.kind==='league'&&r.leagueContextAfter){const s=r.leagueContextAfter,changes=leagueChanges(r.leagueContextBefore,s);return `<section class="report-season-context"><h3>League impact after the day’s results</h3><p>${html(s.divisionName)} · Position ${s.position} · ${s.points} points · ${s.remaining} league games remaining.</p>${changes.map(t=>`<p>${html(t)}</p>`).join('')}<p class="compact-note">After today’s results. Qualification provisional.</p></section>`;}return r.cupContextAfter?`<section class="report-season-context"><h3>${html(cupName(r.competition))} · match outcome</h3>${cupProgressMarkup(r.competition,r.cupContextAfter)}</section>`:'';}

function currentRotationAdvice(){return rotationAdvice(career,squadPlayers(career.clubId),slotsFor(career.formation),playerFitness,eligible);}
function rotationPicks(){const lineup=[...career.lineup];for(const r of currentRotationAdvice().rows)if(r.replacement)lineup[r.index]=r.replacement;const bench=pickBalancedBench(squadPlayers(career.clubId).filter(p=>!lineup.includes(p.id)&&eligible(p.id)),7,career.formation);return {lineup,bench};}
function squadPlanningPanel(compact=false){const advice=currentRotationAdvice(),w=advice.workload,pool=squadPlayers(career.clubId),cover=squadCover(career,pool,slotsFor(career.formation)),unavailable=[...career.lineup,...career.bench].filter(id=>id&&!eligible(id)),thin=cover.rows.filter(r=>r.status!=='covered'),expiring=pool.filter(p=>!career.loans[p.id]&&contractStatus(career,p).days<=183).sort((a,b)=>contractStatus(career,a).days-contractStatus(career,b).days),priorities=[];if(unavailable.length)priorities.push({title:'Selected players unavailable',text:unavailable.map(id=>player(id)?.name+' · '+clubAvailability(id)).join('; '),section:'squad',sub:'lineup'});if(w.shortGaps.length)priorities.push({title:'Short recovery gaps',text:w.shortGaps.length+' gap'+(w.shortGaps.length===1?'':'s')+' of three calendar days or fewer in the next fortnight. Review condition and rotation.',section:'squad',sub:'planning'});if(thin.length)priorities.push({title:'Thin positional cover',text:thin.map(r=>r.pos+': '+r.available.length+' available for '+r.need+' place'+(r.need===1?'':'s')).join(' · '),section:'squad',sub:'coverage'});if(expiring.length)priorities.push({title:'Contract decisions approaching',text:expiring.length+' player'+(expiring.length===1?'':'s')+' with contracts expiring within six months or already on rolling terms. Earliest: '+expiring[0].name+' · '+fmtDate(contractEnd(career,expiring[0]))+'.',section:'finances',sub:'contracts'});const priorityMarkup=rows=>rows.map(x=>`<article class="planning-priority"><b>${html(x.title)}</b><p>${html(x.text)}</p><button class="btn slim" data-action="route" data-section="${x.section}" data-sub="${x.sub}">Review →</button></article>`).join('');return `<section class="squad-planning"><h3>Assistant · squad planning</h3><button class="btn slim" data-action="route" data-section="squad" data-sub="succession">Next-season succession plan →</button>${w.next?`<p><b>Next:</b> ${fmtDate(w.next.date)} · ${html(calendarCompetitionName(w.next))} · ${html(clubName(opposition(w.next,career.clubId)))}</p>`:'<p>No confirmed upcoming club fixture. Future draws can add matches.</p>'}${priorityMarkup(priorities.slice(0,3))||'<p>No urgent squad issues.</p>'}${priorities.length>3?`<details><summary>Other squad priorities</summary>${priorityMarkup(priorities.slice(3))}</details>`:''}${compact?`<p>${advice.rows.length} starter${advice.rows.length===1?'':'s'} flagged for condition or availability review.</p><button class="btn slim" data-action="route" data-section="squad" data-sub="planning">Workload & rotation →</button>`:`<h4>Next fortnight · all club competitions</h4>${w.upcoming.map(f=>`<p class="${f.gap!==null&&f.gap<=3?'planning-short-gap':''}"><b>${fmtDate(f.date)} · ${html(calendarCompetitionName(f))}</b><br>${f.neutral?'Neutral venue':f.home===career.clubId?'Home':'Away'} v ${html(clubName(opposition(f,career.clubId)))}${f.gap!==null?'<br>'+f.gap+' calendar days since '+(f===w.upcoming[0]?'the previous match':'the preceding scheduled match'):''}</p>`).join('')||'<p>No confirmed fixtures in this window.</p>'}<details class="cl-help"><summary>Recovery estimates</summary><p class="compact-note">Gaps use fixture dates, not full recovery days. Friendlies are included and labelled. Later draws or rearrangements can change this schedule.</p></details><h4>Rotation to consider</h4>${advice.rows.map(r=>`<p><b>${html(player(r.id)?.name)} · ${r.position}</b><br>${html(r.reason)}.${r.replacement?'<br>Consider '+html(player(r.replacement)?.name)+' · '+playerFitness(r.replacement)+'% condition.':' No suitable, sufficiently fitter available replacement outside the XI.'}</p>`).join('')||'<p>No fitness or availability concerns in the starting XI.</p>'}${w.next?'<button class="btn primary" data-action="selection-preview" data-scope="rotation">Review rotation & bench →</button>':''}<p class="compact-note">Review only: your XI changes when you apply the proposal. Workload uses recorded player minutes, including friendlies. Suggestions do not predict injuries.</p>`}</section>`;}

function stadiumAssistantMarkup(){const home=career.reports.filter(r=>r.home&&!r.friendly),average=home.length?Math.round(home.reduce((n,r)=>n+r.attendance,0)/home.length):null,cap=usableCapacity(career,myClub());return `<details class="stadium-assistant"><summary>Assistant · affordable expansion option</summary><p>${average===null?'No competitive home attendance record yet. Wait for evidence of demand before deciding to expand.':`Recorded average home crowd: ${average.toLocaleString('en-GB')} across ${home.length} matches, against ${cap.toLocaleString('en-GB')} currently usable seats.`}</p><p>Preview a small expansion that fits this site and leaves four weekly payrolls in cash. This is an optional building estimate, not an income forecast.</p><button class="btn slim" data-action="assistant-stadium-preview" ${career.construction?.length?'disabled':''}>Find an affordable preview</button></details>`;}
function stadiumAssistantOption(){if(career.construction?.length)return null;const reserve=weeklyWages()*4,budget=career.balance-reserve,club=myClub(),candidates=[];for(const section of SECTIONS){const old=career.stadium.sections[section.id],oldRows=STANDS[old.stand].tiers.reduce((n,t)=>n+t[0],0);for(const [stand,spec]of Object.entries(STANDS)){if(spec.tiers.reduce((n,t)=>n+t[0],0)<=oldRows)continue;const cfg={...old,stand},cost=changeCost(old,cfg);if(cost>0&&cost<=budget)candidates.push({id:section.id,cfg,cost});}}candidates.sort((a,b)=>a.cost-b.cost||a.id.localeCompare(b.id));for(const candidate of candidates.slice(0,40)){const draft=structuredClone(career.stadium);draft.sections[candidate.id]=candidate.cfg;const cap=capacity(draft,club);if(cap<=capacity(career.stadium,club)||cap<10000||cap>siteLimit(career.site)||fixedSiteError(club,draft))continue;const quote=constructionQuote(career,club,draft);if(quote.cost<=budget&&!quote.affectedBookings.length)return {...candidate,draft,quote,reserve};}return null;}
function stadiumBuildReviewPanel(){if(!stadiumBuildReview||!editing||section!=='facilities'||sub!=='designer')return '';const q=constructionQuote(career,myClub(),editing),error=fixedSiteError(myClub(),editing),cap=capacity(editing,myClub()),reasons=[error,q.affectedBookings.length?'A stadium booking overlaps the works period.':null,career.construction?.length?'Finish the current project first.':null,q.cost<=0?'Choose changes to build.':null,q.cost>career.balance?'The project costs more than the available club cash.':null,cap>siteLimit(career.site)?'The proposed capacity exceeds the site limit.':null,cap<Math.min(10000,myClub().capacity)?'The proposed capacity is below this ground’s minimum.':null].filter(Boolean),blocked=reasons.length;return `<div class="overlay stadium-build-review" role="dialog" aria-modal="true" aria-labelledby="stadium-build-title"><article class="modal"><div class="modal-head"><h2 id="stadium-build-title">Review stadium construction</h2><button class="btn slim" data-action="stadium-review-back">Back ×</button></div><p>${html(clubName(career.clubId))} · ${html(myClub().ground)}</p><p>${Object.keys(q.sections).map(id=>html(stadiumSectionLabel(id))).join(' · ')}</p>${constructionPreview(q)}${blocked?`<div class="decision-alert"><b>This project cannot start:</b><ul>${reasons.map(reason=>`<li>${html(reason)}</li>`).join('')}</ul></div>`:''}<div class="modal-actions"><button class="btn primary" data-action="confirm-stadium-build" ${blocked?'disabled':''}>Confirm & pay ${fmtMoney(q.cost)}</button><button class="btn" data-action="stadium-review-back">Keep editing</button></div></article></div>`;}
function mediaToStop(){const e=pendingMedia(career);return career.managerMedia?.enabled!==false&&e&&!e.deferred&&!career.matchday&&!pendingDraw(career)&&!firstWeekEventPending()&&!calendarBoardReview()?e:null;}
function mediaShortcut(){const e=pendingMedia(career);return `<button class="btn slim ghost" data-action="media-open">${e?'Press question waiting':'Press room & manager exchanges'} →</button>`;}
function mediaChanges(x){return x?`Club morale ${x.morale>=0?'+':''}${x.morale} · Community goodwill ${x.supporters>=0?'+':''}${x.supporters}${x.relationship!==undefined?' · Manager relationship '+(x.relationship>=0?'+':'')+x.relationship:''}`:'';}
function mediaEventCard(e){const options=mediaChoices(e),selected=options.find(x=>x.id===e.choice),relation=career.managerMedia.relationships[e.managerId]||0;return `<article class="media-event"><span class="eyebrow">${e.phase==='post'?'Post-match press':e.derby?'Rivalry fixture':'Pre-match press'}${e.phase==='post'&&e.derby?' · Rivalry fixture':''} · ${fmtDate(e.matchDate)}</span><h3>${html(clubName(e.opponentId))} · ${html(e.managerName)}</h3>${e.result?`<p><b>${html(clubName(e.clubId))} ${e.result.us}–${e.result.them} ${html(clubName(e.opponentId))}</b> · ${html(e.result.outcome)}${e.result.penalties?' · decided on penalties':''}</p>`:''}<p class="compact-note">${e.personality?'Press style: '+html(e.personality)+' · ':''}${managerFor(career,e.opponentId)?.id===e.managerId?'Opposing manager':'Manager at the time of this exchange'} · Relationship: ${relationshipLabel(relation)} (${relation>=0?'+':''}${relation})</p>${e.context?`<p class="compact-note"><b>Career context:</b> ${html(e.context)}</p>`:''}${e.quote?`<blockquote>“${html(e.quote)}”<br><small>${html(e.managerName)}</small></blockquote><p>${html(e.question||'The press ask for your response.')}</p>`:`<p>A reporter asks: “${html(e.question||'What is your assessment of the opposing manager and the contest ahead?')}”</p>`}${e.status==='pending'?`<p>${e.phase==='post'?'Respond by '+fmtDate(e.deadline)+'.':'Choose a response before kick-off.'} You can leave this for later; unanswered questions expire without an effect.</p><div class="media-choices">${options.map(o=>`<button class="media-choice" data-action="media-reply" data-key="${html(e.key)}" data-choice="${o.id}"><b>${html(o.label)}</b><span>“${html(o.text)}”</span><small>${mediaChanges(o)}${o.id==='none'&&e.phase!=='post'?' · No post-match follow-up for this fixture.':''}${o.risk?` · If you lose: morale ${o.id==='provoke'?'-2':'-1'}${e.derby||o.id==='provoke'?', goodwill -1':''}.`:''}</small></button>`).join('')}</div><p class="compact-note">Club reactions are capped by current values and a cumulative media influence of ±3 points. Morale has only a small influence on match strength; goodwill affects supporter confidence. Manager relationships shape future comments. Statements do not guarantee results.</p><button class="btn ghost" data-action="media-later" data-key="${html(e.key)}">Leave for later</button>`:e.status==='expired'?`<p>${html(e.expiryReason||'The response window closed.')} No response effects applied.</p>`:`<p><b>Your response:</b> “${html(selected?.text||'')}”</p><p class="media-outcome"><b>Actual reaction:</b> ${mediaChanges(e.changes)}</p>${e.reply?`<p><b>${html(e.managerName)} replies:</b> “${html(e.reply)}”</p>`:''}${e.followUp?`<p>${html(e.followUp.text)}<br>${mediaChanges(e.followUp)}</p>`:selected?.risk?'<p class="compact-note">The result may bring further scrutiny if you lose.</p>':''}`}</article>`;}
function mediaPanel(){if(mediaOpen===null||match||career.matchday||pendingDraw(career)||boardReviewOpen||firstWeekEventPending()||career.ui.ownerWelcome?.open)return '';const events=career.managerMedia?.events||[],e=events.find(e=>e.key===mediaOpen);return `<div class="overlay media-overlay" role="dialog" aria-modal="true" aria-labelledby="media-title"><article class="modal"><div class="modal-head"><h2 id="media-title">Press room</h2><button class="btn slim" data-action="media-close">Close ×</button></div>${e?mediaEventCard(e):`${pendingMedia(career)?mediaEventCard(pendingMedia(career)):'<p>No press questions today.</p>'}<h3>Recent exchanges</h3>${events.filter(x=>x.status!=='pending').slice(-10).reverse().map(mediaEventCard).join('')||'<p>No previous exchanges.</p>'}`}</article></div>`;}
function handleMediaAction(el){const a=el.dataset.action;if(!a.startsWith('media-'))return false;if(match)return true;if(a==='media-open'){boardReviewOpen=null;mediaOpen=el.dataset.key||'';}else if(a==='media-close'||a==='media-later'){const e=pendingMedia(career);if(e)e.deferred=true;mediaOpen=null;save();}else if(a==='media-reply'){const result=respondMedia(career,el.dataset.key,el.dataset.choice);if(result.error){toast(result.error);mediaDay(career,source);}else mediaOpen=result.event.key;save();}render();return true;}
root.addEventListener('change',event=>{if(event.target.matches?.('[data-media-enabled]')){initialiseMedia(career).enabled=event.target.checked;mediaDay(career,source);mediaOpen=null;save();render();}});
function successionSection(){
 const plan=successionPlan(career,source,slotsFor(career.formation)),subject=id=>player(id)||career.prospects.find(p=>p.id===id),names=ids=>ids.map(id=>html(subject(id)?.name||id)).join(', '),compare=(id,reference)=>`<button class="btn slim" data-action="succession-compare" data-player="${id}" data-reference="${reference||id}">Compare player →</button>`;
 const candidateGroup=(title,rows,render)=>`<h4>${title} · ${rows.length}</h4>${rows.slice(0,3).map(render).join('')||'<p class="compact-note">No suitable option identified.</p>'}${rows.length>3?`<details><summary>${rows.length-3} further options</summary>${rows.slice(3).map(render).join('')}</details>`:''}`;
 return `<section class="succession-plan"><h3>Squad succession · ${html(career.formation)}</h3><p>Plan for ${fmtDate(plan.opening)} using current abilities and confirmed arrangements.</p><div class="succession-summary"><article><small>Fit registered options now</small><b>${plan.currentXI.filled}/${plan.currentXI.total}</b></article><article><small>If permanent players stay</small><b>${plan.retainedXI.filled}/${plan.retainedXI.total}</b></article><article><small>Without renewal-risk options</small><b>${plan.renewalRiskXI.filled}/${plan.renewalRiskXI.total}</b></article></div><details class="cl-help"><summary>How cover is counted</summary><p class="compact-note">Counts use a whole-formation assignment: each player fills one place. Future scenarios ignore current injuries and suspensions, exclude confirmed departures and temporary call-ups, and assume no ability growth. Expiring contracts are decisions to review; players can remain on rolling terms, so the third count is a risk scenario, not a prediction.</p></details><p>${plan.departures.length?`<b>Confirmed departures before opening:</b> ${plan.departures.map(d=>html(subject(d.id)?.name||d.id)+' ('+(d.retirement?'announced retirement':'agreed transfer')+')').join(', ')}.`:'No confirmed senior departure before the planning date.'}<br>${plan.renewalIds.length} current permanent player${plan.renewalIds.length===1?' has':'s have'} a contract decision before opening. ${plan.registrationPlaces} registration place${plan.registrationPlaces===1?'':'s'} currently free.</p><div class="journey-actions"><button class="btn slim" data-action="open-youth">Review youth →</button><button class="btn slim" data-action="route" data-section="finances" data-sub="contracts">Review contracts →</button></div><h4>Formation roles · priorities first</h4>${plan.rows.map((r,i)=>`<details class="succession-role" ${i===0&&r.priority>0?'open':''}><summary><b>${r.pos} · ${r.need} starting place${r.need===1?'':'s'}</b> · ${r.currentGap?'Current fit cover short':r.futureGap?'Gap after confirmed departures':r.renewalGap?'Renewal decisions affect cover':r.departures.length||r.renewals.length?'Review commitments':r.ageWatch.length?'Age watch':r.priority?'Limited spare cover':'Options available'}</summary>${r.currentGap?`<p class="decision-alert">The current fit assignment has ${r.currentGap} unfilled ${r.pos} place${r.currentGap===1?'':'s'}.</p>`:''}${r.futureGap?`<p class="decision-alert">${r.futureGap} ${r.pos} place${r.futureGap===1?' is':'s are'} unfilled in the permanent-player scenario.</p>`:''}${r.renewalGap?`<p>Without renewal-risk players, ${r.renewalGap} ${r.pos} place${r.renewalGap===1?' is':'s are'} unfilled in this assignment.</p>`:''}${r.departures.length?`<p><b>Confirmed departures:</b> ${names(r.departures)}.</p>`:''}${r.renewals.length?`<p><b>Contract decisions:</b> ${names(r.renewals)}.</p>`:''}${r.ageWatch.length?`<p><b>Age watch:</b> ${names(r.ageWatch)}. No retirement is assumed without an announcement.</p>`:''}${candidateGroup('Retained senior options',r.senior,x=>`<article class="succession-option"><b>${html(subject(x.id).name)}</b><p>${x.effective} current effective ability in ${r.pos}${x.renewal?' · Contract decision before opening':''}.</p>${compare(x.id,r.reference)}</article>`)}${candidateGroup('Returning loans',r.returning,x=>`<article class="succession-option"><b>${html(subject(x.id).name)}</b><p>${x.effective} current effective ability · Due back ${fmtDate(x.end)}. Registration must be reviewed on return.</p>${career.loans[x.id]?.currentReport?`<button class="btn slim" data-action="open-loan-report" data-id="${x.id}">Review loan report →</button>`:compare(x.id,r.reference)}</article>`)}${candidateGroup('Agreed incoming options',r.arrivals,x=>`<article class="succession-option"><b>${html(subject(x.id).name)}</b><p>Agreed arrival ${fmtDate(x.date)}. Registration and squad space still need review.</p>${compare(x.id,r.reference)}</article>`)}${candidateGroup('Awaiting registration',r.registration,x=>`<article class="succession-option"><b>${html(subject(x.id).name)}</b><p>${x.effective} current effective ability. A registration place is required.</p>${compare(x.id,r.reference)}</article>`)}${candidateGroup('Academy pathway',r.academy,x=>`<article class="succession-option"><b>${html(subject(x.id).name)}</b><p>Current readiness in ${r.pos}: ${x.low}–${x.high}/100 · ${x.calledUp?'Already on a temporary call-up':'Academy prospect'}. Development and first-team success are uncertain.</p><button class="btn slim" data-action="open-youth">Review youth readiness →</button></article>`)}<div class="journey-actions"><button class="btn slim" data-action="succession-search" data-role="${r.pos}">Find ${r.pos} recruitment options →</button></div></details>`).join('')}<p class="compact-note">Loans, arrivals, unregistered players and academy prospects are separate options, not extra places in the future counts. A candidate can appear under several roles, while the summary counts never use them twice. Cup-tied restrictions, future fitness and unannounced retirements are not predicted. Opening this plan does not select, promote, register, recall or sign a player.</p></section>`;
}
function handleSuccessionAction(el){const a=el.dataset.action;if(a==='succession-search'){if(!slotsFor(career.formation).includes(el.dataset.role))return true;transferFilters={...blankTransferFilters(),position:el.dataset.role};transferLimit=50;openRoute('squad',isStreamlined()?'stream-market':'transfers');return true;}if(a==='succession-compare'){const candidate=player(el.dataset.player),reference=player(el.dataset.reference)||candidate;if(!candidate||candidate.academy||!reference||reference.academy)return true;comparisonPlayer=reference.id;comparisonOther=reference.id===candidate.id?null:candidate.id;comparisonScope=owner(candidate.id)===career.clubId?'own':'all';comparisonQuery='';comparisonFilters={league:'',club:'',nationality:'',position:'',free:''};comparisonLimit=80;renderComparisonOverlay();return true;}return false;}

function buyerInterestPanel(p,o){const a=buyerAssessment(career,source,p,o.clubId,o.fee);return `<section class="buyer-interest"><h3>Buying club assessment</h3>${a.acceptable&&prefersToStay(p)?'<p><strong>Prefers to stay.</strong> Will move if you accept this offer.</p>':''}<p>${html(clubName(o.clubId))}: ${html(a.reason)}</p>${o.feedback?`<p class="compact-note">Last club response: ${html(o.feedback)}</p>`:''}<p class="compact-note">The buyer reviews its formation, squad size, valuation and four weeks of the enlarged payroll. Its transfer funds can change after other deals; an offer is checked again before completion. Counters are answered on the next game day.</p><button class="btn slim" data-action="sale-succession">Review succession plan →</button></section>`;}


function captureMatchTactics(){
 if(!match||match.phase!=='live')return;
 const roles=slotsFor(career.formation).map((role,i)=>match.slotOverrides?.[i]||role),lineup=[...match.lineup],conditions=lineup.flatMap((id,i)=>id?[matchInsight(id,career.clubId,roles[i]).condition]:[]);
 recordTacticalState(match,{formation:career.formation,style:career.style,order:career.order,override:match.orderOverride||null,assistant:!!match.assistant,lineup,roles,instructions:lineup.map(id=>id?playerState(id).instruction||'Standard':'Standard'),unfamiliar:lineup.filter((id,i)=>id&&positionRatio(player(id),roles[i])<.75),opponents:match.oppLineup.filter(Boolean).length,condition:{average:conditions.length?Math.round(conditions.reduce((n,x)=>n+x,0)/conditions.length):null,minimum:conditions.length?Math.min(...conditions):null,low:conditions.filter(x=>x<80).length}});
}
function tacticalReviewMarkup(r){
 const j=r.tacticalRecord;
 if(!j)return '<details class="tactical-review"><summary>Tactical review · unavailable for this older report</summary><p>Tactics unavailable. Match stats saved.</p></details>';
 const spells=tacticalSpells(j,career.clubId,r.homeId||match?.home,r.events||[]);
 const cards=spells.map((spell,i)=>{
  const s=spell.state,prior=spells[i-1]?.state,changes=[];
  if(prior){if(s.formation!==prior.formation)changes.push('Formation changed');if(s.style!==prior.style)changes.push('Style changed');if(s.order!==prior.order||s.override!==prior.override)changes.push('Orders changed');if(s.assistant!==prior.assistant)changes.push('Control changed');if(JSON.stringify([s.lineup,s.roles])!==JSON.stringify([prior.lineup,prior.roles]))changes.push('Personnel or roles changed');if(JSON.stringify(s.instructions)!==JSON.stringify(prior.instructions))changes.push('Instructions changed');if(s.opponents!==prior.opponents)changes.push('Opponent player count changed');}
  return `<article class="tactical-spell"><h4>${clockLabel(spell.from)}–${clockLabel(spell.to)} · ${html(formationLabel(s.formation))}</h4>${changes.length?`<small>After ${clockLabel(s.minute)}: ${changes.join(' · ')}</small>`:''}<p><b>${html(s.style)} · ${html(s.order)}</b>${s.override?`<br>Defensive order override: ${html(s.override)}`:''}<br>${s.lineup.filter(Boolean).length} v ${s.opponents} players · ${s.assistant?'Assistant enabled':'Manual control'}</p><div class="tactical-metrics"><span><b>Goals</b>${spell.us.goals}–${spell.them.goals}</span><span><b>Shots</b>${spell.us.shots}–${spell.them.shots}</span><span><b>On target</b>${spell.us.onTarget}–${spell.them.onTarget}</span><span><b>Possession</b>${spell.possession===null?'Unrecorded':spell.possession+'%'}</span></div><p>Starting condition: ${s.condition.average===null?'unavailable':s.condition.average+'% average · '+s.condition.minimum+'% lowest · '+s.condition.low+' below 80%'}.</p><p>${s.unfamiliar.length?'Unfamiliar positions: '+s.unfamiliar.map(id=>html(player(id)?.name||id)).join(', ')+'.':'Selected players suited to their positions.'}</p>${spell.incidents.map(e=>`<p class="compact-note">${clockLabel(e.minute)} · ${html(e.text||e.type)}</p>`).join('')}<details><summary>Players &amp; instructions</summary><ol>${s.lineup.map((id,k)=>`<li>${html(s.roles[k])} · ${id?html(player(id)?.name||id)+' · '+html(s.instructions[k]):'Vacant'}</li>`).join('')}</ol></details></article>`;
 }).join('');
 return `<details class="tactical-review"><summary>Tactical review · ${spells.length} recorded ${spells.length===1?'spell':'spells'}</summary><p>${j.from===0?'Setup recorded from kick-off.':'Recording began after '+clockLabel(j.from)+'. Earlier tactics and comparisons are unavailable.'} Recorded through ${clockLabel(j.through)}.</p><div class="tactical-spells">${cards||'<p>No minutes played under a recorded setup yet.</p>'}</div><p class="compact-note">Spells can be short and unequal. These figures describe what happened; they do not prove a change caused it. Injuries and player counts also affect comparisons. Starting condition includes estimated match fatigue. Extra-time and penalty resolution are outside the recorded spells.</p></details>`;
}

function youthOpportunitiesPanel(){
 const rows=youthOpportunities(career,source,slotsFor(career.formation));
 return `<details class="youth-opportunities"><summary>Youth opportunities · ${rows.length} players</summary><p>Under-22s and academy prospects. Check readiness before promotion.</p><div class="youth-opportunity-grid">${rows.map(r=>`<article class="youth-card"><h4>${html(r.name)} · ${r.age} · ${html(r.position)}</h4><p>${r.academy?'Academy estimate':r.loan?'Out on loan':'Senior development'} · ${r.apps} apps · ${r.minutes} min this season${!r.loan&&!r.academy?' · '+r.recent+' min in four weeks':''}</p>${r.change===null?'':`<p>Tracked ability change: ${r.change>0?'+':''}${r.change.toFixed(1)} points${r.trackedFrom?' since '+fmtDate(r.trackedFrom):''}.</p>`}<p>${r.needs.length?r.needs.map(n=>html(n.pos)+' · '+html(n.reason)).join('; '):'No flagged succession need in this player’s listed positions.'}</p><p>${html(r.next)}</p>${!r.academy?`<button class="btn slim" data-action="focus-player" data-player="${r.id}">Review player / loan</button>`:''}</article>`).join('')||'<p>No eligible young players or academy prospects to review.</p>'}</div><p class="compact-note">Competitive minutes here only. Regular games help development up to a player’s potential.</p></details>`;
}

function stadiumSectionCosts(plan){return `<details class="stadium-section-costs"><summary>Section-by-section quote · ${plan.rows.length} section${plan.rows.length===1?'':'s'}</summary>${plan.rows.map(row=>`<article class="youth-card"><h4>${html(stadiumSectionLabel(row.id))} · ${fmtMoney(row.cost)}</h4>${row.changes.map(change=>`<p>${html(change.field)}: ${html(change.from)} → ${html(change.to)}</p>`).join('')}</article>`).join('')||'<p>No section changes selected.</p>'}<p><b>Itemised total: ${fmtMoney(plan.total)}</b></p></details><p class="${plan.reserveShortfall?'decision-alert':'compact-note'}">${plan.reserveShortfall?`Cash after payment is ${fmtMoney(plan.reserveShortfall)} below four weekly payrolls.`:`Four weekly payrolls (${fmtMoney(plan.reserve)}) remain covered after payment.`} This reserve is advisory; other running costs still apply. ${plan.payrollWeeks===null?'':`Remaining cash covers ${plan.payrollWeeks} whole weekly payrolls before other costs or income.`}</p>`;}

function stadiumHistoryPanel(){const rows=career.stadiumProjects||[];return `<details class="construction-notice"><summary>Completed stadium projects · ${rows.length}</summary><p>Latest 200 recorded projects. Earlier completed works are not reconstructed; projects already underway when tracking began may lack capacity figures.</p>${rows.slice().reverse().map(p=>`<article class="youth-card"><h4>Reopening ${fmtDate(p.opens)}</h4><p>${p.started?'Started '+fmtDate(p.started)+' · ':''}Completion recorded ${fmtDate(p.completed)} · ${p.paid===null?'Cost unavailable':'Paid '+fmtMoney(p.paid)}</p><p>${p.before===null||p.after===null?'Capacity change not recorded.':`${p.before.toLocaleString('en-GB')} → ${p.after.toLocaleString('en-GB')} seats · ${p.after-p.before>=0?'+':''}${(p.after-p.before).toLocaleString('en-GB')}`}</p><details><summary>Sections completed · ${Object.keys(p.sections).length}</summary>${Object.entries(p.sections).map(([id,s])=>`<p>${html(stadiumSectionLabel(id))} · ${html(STANDS[s.stand].label)} · ${html(ROOFS[s.roof])} · ${html(REARS[s.rear])} · ${html(FINISHES[s.finish])} · ${html(s.frontage||'plain')}</p>`).join('')}</details></article>`).join('')||'<p>No completed projects recorded yet.</p>'}<p class="compact-note">These costs have already been paid.</p></details>`;}

function stadiumPhasingPanel(draft){const plan=stadiumPhases(career,myClub(),draft),saved=career.stadiumBlueprint,savedDraft=restoreStadiumBlueprint(career),remaining=savedDraft?remainingBlueprintSections(career,savedDraft).length:0;return `<section class="construction-notice"><h3>Your stadium blueprint</h3><p>Save a plan free. Each phase needs separate approval and payment.</p><div class="journey-actions"><button class="btn slim" data-action="save-stadium-blueprint">Save current blueprint</button>${saved?`<button class="btn slim" data-action="restore-stadium-blueprint">Restore saved blueprint</button><button class="btn slim ghost" data-action="clear-stadium-blueprint">Forget saved blueprint</button>`:''}</div>${saved?`<p>Saved ${fmtDate(saved.saved)} · ${remaining} section${remaining===1?'':'s'} still ${remaining===1?'needs':'need'} work beyond any current construction. Restoring replaces the current preview; it never changes the built ground.</p>`:'<p>No saved blueprint yet.</p>'}<details><summary>Compare whole project with stand-by-stand phases</summary><p>Whole preview: ${fmtMoney(plan.all.cost)} · ${plan.all.days} days · ${plan.all.during.toLocaleString('en-GB')} usable seats · ${plan.all.affected.length} affected home fixtures.</p><button class="btn slim" data-action="commit-stadium" ${career.construction?.length||!plan.all.cost?'disabled':''}>Review whole preview</button><p>Each phase assumes a start today. Times overlap. Prices and dates may change.</p>${career.construction?.length?'<p>Finish current works before building again. You can still save or restore plans.</p>':plan.phases.map(p=>`<article class="youth-card"><h4>${html(p.label)} · ${p.sections.length} section${p.sections.length===1?'':'s'}</h4><p>${fmtMoney(p.quote.cost)} · ${p.quote.days} days · opening ${fmtDate(p.quote.opens)}<br>${p.quote.during.toLocaleString('en-GB')} usable seats during works · ${p.capacity.toLocaleString('en-GB')} after this phase · ${p.quote.affected.length} affected home fixtures.</p>${p.siteError?`<p>${html(p.siteError)}</p>`:''}${p.quote.affectedBookings.length?'<p>Overlapping stadium booking: resolve it before starting.</p>':''}${plan.phases.length>1?`<button class="btn slim" data-action="choose-stadium-phase" data-phase="${p.id}">Save full blueprint & review ${html(p.label)} only</button>`:''}</article>`).join('')||'<p>No changes remain in this preview.</p>'}<p class="compact-note">A phase can still fail funding, capacity, site or booking checks. Review shows those checks before confirmation. There is no automatic queue or future payment commitment.</p></details></section>`;}

function leagueNewsPanel(){const feed=leagueNews(career,source,leagueNewsView,clubName),choices=(field,options)=>Object.entries(options).map(([value,label])=>`<button class="btn slim ${String(leagueNewsView[field])===value?'selected':''}" data-action="league-news-filter" data-field="${field}" data-value="${value}" aria-pressed="${String(leagueNewsView[field])===value}">${html(label)}</button>`).join('');return `<section class="league-newsroom"><h2>League newsroom</h2>${rumourMill()}${routeCard('Season stories','organiser','stories')}<p>Career news and key results</p><div class="journey-actions" aria-label="News category">${choices('category',NEWS_CATEGORIES)}</div><div class="journey-actions" aria-label="News scope">${choices('scope',{all:'All clubs',division:'My current division',club:'My club'})}</div><div class="journey-actions" aria-label="News period">${choices('days',{'7':'7 days','30':'30 days','0':'All retained news'})}</div><div class="journey-actions"><label>Search news<input class="select" data-league-news-query maxlength="100" value="${html(leagueNewsView.query)}"></label><button class="btn slim" data-action="league-news-search">Search</button></div><p>${feed.total} matching items · showing ${feed.items.length}. Club/division filters require an identified club; global summaries remain under All clubs. Division membership uses the current season.</p><div class="league-news-items">${feed.items.map(n=>`<article class="youth-card"><small>${fmtDate(n.date)} · ${html(NEWS_CATEGORIES[n.category])}${n.generated?' · From completed fixtures':''}</small><p>${html(n.text)}</p><div class="journey-actions">${n.generated?n.clubIds.map(id=>`<button class="btn slim ghost" data-action="browse-club" data-club="${id}">${html(clubName(id))} →</button>`).join(''):n.kind==='manager-media'&&!career.managerMedia?.events.some(e=>e.key===n.mediaKey)?'<small>Press exchange no longer retained.</small>':newsAction(n)}${n.kind==='world-transfer'&&n.clubId?`<button class="btn slim ghost" data-action="browse-club" data-club="${n.clubId}">Signing club →</button>`:''}</div></article>`).join('')||'<p>No matches. Try wider filters.</p>'}</div>${feed.items.length<feed.total&&leagueNewsView.limit<1000?'<button class="btn" data-action="league-news-more">Show 40 more</button>':''}<p class="compact-note">Older records can be incomplete. Selected result headlines use retained schedule data, exclude friendlies and do not infer tactics or individual performances. At most 1,000 items are displayed at once; filters never delete news.</p></section>`;}

function matchWeekPanel(){const plan=matchWeek(career,source,matchWeekDays),link=e=>e.kind==='press'?`<button class="btn slim" data-action="media-open" data-key="${html(e.key)}">Review press question</button>`:e.kind==='board'?`<button class="btn slim" data-action="board-review" data-id="${html(e.id)}">Read board report</button>`:e.kind==='events'?'<button class="btn slim" data-action="open-club-events">Review booking</button>':['stadium','facilities'].includes(e.kind)?'<button class="btn slim" data-action="route" data-section="facilities" data-sub="lineup">Review facilities</button>':`<button class="btn slim" data-action="news-review" data-target="${e.kind}">Review ${e.kind}</button>`;return `<section class="match-week-plan"><h2>Match-week planner</h2><p>${fmtDate(career.date)} to ${fmtDate(plan.until)} · fixtures and recorded club dates in one place.</p><div class="journey-actions">${[14,30].map(days=>`<button class="btn slim ${days===matchWeekDays?'selected':''}" data-action="match-week-range" data-days="${days}" aria-pressed="${days===matchWeekDays}">${days} days</button>`).join('')}<button class="btn slim" data-action="route" data-section="calendar" data-sub="calendar">Open calendar</button><button class="btn slim" data-action="destination" data-destination="team">Review team</button></div><h3>${plan.fixtures.length} upcoming fixture${plan.fixtures.length===1?'':'s'}</h3><div class="match-week-grid">${plan.fixtures.map(f=>`<article class="youth-card"><h4>${fmtDate(f.date)} · ${html(clubName(f.opponent))}</h4><p>${html(calendarCompetitionName(f))} · ${f.location} · ${html(f.kickoff||'Kick-off not recorded')}</p><p>${f.gap===null?'No earlier fixture recorded for a calendar gap.':`${f.gap} calendar days since the previous fixture${f.shortGap?' · short turnaround: review rotation':''}.`}</p>${f.home===career.clubId&&!f.neutral&&career.construction?.some(j=>f.date<j.opens)?'<p class="decision-alert">Home-ground works overlap this fixture. Review usable capacity.</p>':''}<button class="btn slim" data-action="browse-club" data-club="${f.opponent}">Scout opponent</button></article>`).join('')||'<p>No fixtures in this period.</p>'}</div><details><summary>Current selection & rotation advice</summary>${squadPlanningPanel()}</details><h3>Upcoming dates & reviews</h3><div class="match-week-grid">${plan.agenda.map(e=>`<article class="youth-card"><small>${fmtDate(e.date)}</small><p>${html(e.title)}</p>${link(e)}</article>`).join('')||'<p>No recorded club dates or pending reviews in this period.</p>'}</div><p class="compact-note">Preview only. Availability may change.</p></section>`;}

root.addEventListener('click',event=>{const link=event.target.closest('a.lab-shortcut');if(link){link.textContent='Opening match test…';link.setAttribute('aria-busy','true');}},true);
window.addEventListener('pageshow',()=>{const link=root.querySelector('a.lab-shortcut');if(link){link.textContent='Developer · Match test';link.removeAttribute('aria-busy');}});
