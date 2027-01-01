import {wembleyFrontage} from './wembley-world.js';
import {eventInstallation} from './stadium-events.js';
import {fixedSurroundings,fixedSiteError,surroundingsLayer} from './fixed-surroundings.js?v=1.193.0';
import {exteriorPeople,pitchPlayers} from './stadium-life.js';
import {SECTIONS,STANDS,normaliseLayout,defaultLayout} from './stadium-model.js';
import {groundsStand} from './grounds-geometry.js';
// Fixed site plots share the stadium grid. No stadium translation or rotation is exposed.
import {siteById} from './sites.js';
import {stadiumAccess} from './stadium-access.js?v=1.120.0';
const SCENE_WIDTH=1100;
const at=(x,y,z=0)=>({x,y,z});
const safe=s=>String(s??'').replace(/[&<>"']/g,'');
export const stadiumProfile=club=>({name:defaultLayout(club).name});
export function sceneSvg(club,site='aberdeen',crowd=false,evening=false,close=false,layout=null,selection=null,motion=null,works=[],preview=false){
 const fixed=fixedSurroundings(club?.id);if(fixed?.seatAccent&&!club.seatAccent)club={...club,seatAccent:fixed.seatAccent};
 const pilot=fixed;
 const map=pilot||siteById(site),model=normaliseLayout(layout,club),colour=/^#[0-9a-f]{6}$/i.test(club?.colour||'')?club.colour:'#a03948';
 const ART_WIDTH=map.artWidth||830,ART_HEIGHT=map.artHeight||1895,SCENE_HEIGHT=ART_HEIGHT*SCENE_WIDTH/ART_WIDTH;
 const renderScale=map.renderScale||1;
 const figureScale=((map.scale||1)*renderScale*830/ART_WIDTH)/0.6137143383204945;
 const px=SCENE_WIDTH/ART_WIDTH,py=SCENE_HEIGHT/ART_HEIGHT,zStep=2.55*px*(map.scale||1)*renderScale;
 // All game objects use the same two ground-plane vectors. This keeps the
 // pitch, tiers, designer hit regions and match animation in one site frame.
 const frame={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
 const project=p=>{const dx=(p.x-36)*renderScale,dy=(p.y-30)*renderScale,z=p.z||0;const q={x:(map.origin[0]+dx*map.east[0]+dy*map.south[0])*px,y:(map.origin[1]+dx*map.east[1]+dy*map.south[1])*py-z*zStep};frame.left=Math.min(frame.left,q.x);frame.right=Math.max(frame.right,q.x);frame.top=Math.min(frame.top,q.y);frame.bottom=Math.max(frame.bottom,q.y);return q};
 const coord=p=>{const q=project(p);return `${q.x.toFixed(2)},${q.y.toFixed(2)}`};
 const poly=(pts,fill,extra='')=>`<polygon points="${pts.map(coord).join(' ')}" fill="${fill}" ${extra}/>`;
 const path=(pts,stroke,width=1,extra='')=>`<path d="M${pts.map(coord).join('L')}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
 const rect=(x1,y1,x2,y2,z,fill,extra='')=>poly([at(x1,y1,z),at(x2,y1,z),at(x2,y2,z),at(x1,y2,z)],fill,extra);
 const field=[],track=club?.athleticsTrack,pitchScale=(track?.pitchScale??1)*(close==='broadcast'?.94:1);
 const pitchPoint=(x,y,z)=>at(36+(x-36)*pitchScale,30+(y-30)*pitchScale,z);
 const pitchProject=p=>project(pitchPoint(p.x,p.y,p.z));
 const pitchRect=(x1,y1,x2,y2,z,colour)=>poly([
  pitchPoint(x1,y1,z),pitchPoint(x2,y1,z),pitchPoint(x2,y2,z),pitchPoint(x1,y2,z)
 ],colour);
 if(track){
  const oval=radius=>[42,30].flatMap((x,end)=>Array.from({length:25},(_,i)=>{
   const angle=(i/24+end-.5)*Math.PI;
   return at(x+radius*Math.cos(angle),30+radius*Math.sin(angle),.01);
  }));
  field.push(poly(oval(9.65),track.surface,'data-athletics-track="oval"'),poly(oval(7.25),'#66835a'));
  for(let i=0;i<=8;i++){
   const lane=oval(7.25+i*.30);
   field.push(path([...lane,lane[0]],'#eadbd0',.6,'data-track-boundary=""'));
  }
 }
 field.push(pitchRect(21.4,20.4,50.6,39.6,.015,'#4e8149'));
 for(let i=0;i<28;i+=3)field.push(pitchRect(22+i,21,Math.min(50,22+i+3),39,.04,(i/3)%2?'#368c53':'#40965b'));
 const white='#edf4e6',lw=close==='broadcast'?1.05:.18;
 field.push(path([pitchPoint(22,21,.09),pitchPoint(50,21,.09),pitchPoint(50,39,.09),pitchPoint(22,39,.09),pitchPoint(22,21,.09)],white,lw));
 field.push(path([pitchPoint(36,21,.09),pitchPoint(36,39,.09)],white,lw));
 for(const end of [22,50]){
  const dir=end===22?1:-1;
  for(const [depth,inset] of [[4.6,3.25],[1.8,6.15]])field.push(path([pitchPoint(end,21+inset,.09),pitchPoint(end+dir*depth,21+inset,.09),pitchPoint(end+dir*depth,39-inset,.09),pitchPoint(end,39-inset,.09)],white,lw));
  field.push(poly([pitchPoint(end,28.5,.08),pitchPoint(end-dir*.8,28.5,.08),pitchPoint(end-dir*.8,31.5,.08),pitchPoint(end,31.5,.08)],'none',`stroke="${white}" stroke-width=".18"`));
  const spot=pitchProject(at(end+dir*3.55,30,.1));field.push(`<circle cx="${spot.x.toFixed(2)}" cy="${spot.y.toFixed(2)}" r=".12" fill="${white}"/>`);
 }
 const circle=Array.from({length:65},(_,i)=>pitchPoint(36+Math.cos(i/64*Math.PI*2)*2.45,30+Math.sin(i/64*Math.PI*2)*2.45,.1));field.push(path(circle,white,lw));
 const centre=project(at(36,30,.1));field.push(`<circle cx="${centre.x.toFixed(2)}" cy="${centre.y.toFixed(2)}" r=".12" fill="${white}"/>`);
 let cutaway=false;
 function world(s,u,v,z){
  if(cutaway)z*=.18;
  if(s.corner){const a=u/4*Math.PI/2,orig={NW:[20,20,-1,-1],NE:[52,20,1,-1],SW:[20,40,-1,1],SE:[52,40,1,1]}[s.id];return at(orig[0]+orig[2]*v*Math.cos(a),orig[1]+orig[3]*v*Math.sin(a),z)}
  const U=s.i*s.bays+u;
  if(s.side==='N')return at(20+U,20-v,z);
  if(s.side==='S')return at(20+U,40+v,z);
  if(s.side==='W')return at(20-v,20+U,z);
  return at(52+v,20+U,z);
 }
 const face=(s,points,fill,extra='')=>poly(points.map(v=>world(s,...v)),fill,extra);
 const edge=(s,points,stroke,width=1,extra='')=>path(points.map(v=>world(s,...v)),stroke,width,extra);
 let nearLayers={farEnds:[],support:[],bowl:[],back:[],ends:[],facade:[],roof:[]};
 function sectionSvg(s){
  const cfg=model.sections[s.id],base=STANDS[cfg.stand];let spec=groundsStand(cfg.stand);
  const work=works.find(job=>job.sections[s.id]);
  if(work){
   const future=groundsStand(work.sections[s.id].stand),D=Math.max(spec?.depth||2,future?.depth||2),H=Math.max(spec?.wallH||2,future?.wallH||2),L=s.bays,parts=[];
   const segments=s.corner?12:1;
   for(let i=0;i<segments;i++){
    const a=L*i/segments,b=L*(i+1)/segments;
    // Scaffolding has vertical front/rear faces, not a pitch-to-roof ramp.
    parts.push(face(s,[[a,D,0],[b,D,0],[b,D,H],[a,D,H]],'#819a9f','opacity=".42" data-construction-panel="rear"'));
    parts.push(face(s,[[a,0,0],[b,0,0],[b,0,H],[a,0,H]],'#bcc7c6','opacity=".16" data-construction-panel="front"'));
    for(let z=2;z<H;z+=3)for(const v of [0,D])parts.push(edge(s,[[a,v,z],[b,v,z]],'#d5d5c0',.7));
   }
   for(const u of [0,L]){
    parts.push(face(s,[[u,0,0],[u,D,0],[u,D,H],[u,0,H]],'#a3b3b2','opacity=".25" data-construction-panel="end"'));
    parts.push(edge(s,[[u,0,H],[u,D,H]],'#50636b',.7));
    for(let z=2;z<H;z+=3)parts.push(edge(s,[[u,0,z],[u,D,z]],'#bfc9bd',.65));
   }
   const bays=Math.ceil(L/.7);
   for(let i=0;i<=bays;i++)for(const v of [0,D])parts.push(edge(s,[[L*i/bays,v,0],[L*i/bays,v,H+.6]],'#50636b',.65));
   for(let z=2;z<H;z+=3)for(let i=0;i<bays;i++)parts.push(edge(s,[[L*i/bays,D,z],[L*(i+1)/bays,D,Math.min(H,z+3)]],'#465963',.5));
   parts.push(edge(s,[[0,0,.9],[L,0,.9]],'#e6ba5e',1.4));
   return `<g class="construction-section" data-section="${s.id}" aria-label="${s.id}: closed for construction until ${work.opens}">${parts.join('')}</g>`;
  }
  const cornerLinks={NW:['W1','N1'],NE:['E1','N8'],SW:['W4','S1'],SE:['E4','S8']};
  if(!spec){
   // Empty corners stay open; no detached quarter-circle platform.
   return '';
  }
  if(cfg.stand==='grass'){
   const L=s.bays,D=spec.depth,h=.55;
   return `<g data-section="${s.id}">${face(s,[[0,.12,0],[L,.12,0],[L,D,h],[0,D,h]],'#719852')}${face(s,[[0,D,0],[L,D,0],[L,D,h],[0,D,h]],'#526943')}${face(s,[[L,.12,0],[L,D,0],[L,D,h]],'#647348')}</g>`;
  }
  const L=s.bays,corner=!!s.corner,segments=corner?16:1;
  // A corner is the curved form of its own chosen stand, not a morph
  // between adjoining profiles. Heights and tier counts remain independent.
  const D=spec.depth;
  const point=(u,v,z)=>world(s,u,v,z);
  const localFace=(verts,fill,extra='')=>poly(verts.map(([u,v,z])=>point(u,v,z)),fill,extra);
  const localEdge=(verts,stroke,width=1,extra='')=>{
   const curved=[];
   for(let i=0;i<verts.length-1;i++){
    const a=verts[i],b=verts[i+1],steps=corner?Math.max(1,Math.ceil(Math.abs(b[0]-a[0])*4)):1;
    for(let k=0;k<steps;k++){const f=k/steps;curved.push(point(...a.map((n,j)=>n+(b[j]-n)*f)));}
   }
   curved.push(point(...verts.at(-1)));return path(curved,stroke,width,extra);
  };
  const rear=cfg.stand.startsWith('terrace')||cfg.stand.startsWith('bleacher')?0:({compact:0,concourse:1.2,amenities:2,hospitality:2.6}[cfg.rear]||0);
  const mat=club?.venueStyle==='old-wembley'?['#aea993','#cdc5aa','#eee5d0']:cfg.frontage==='artdeco'?['#b7ad95','#d8cfb8','#eee5d0']:cfg.finish==='brick'?['#51443e','#78685a','#ac9983']:cfg.finish==='dark'?['#263740','#40525c','#8aa0aa']:['#344951','#62767e','#a4bcc2'];
  const seat=cfg.stand.startsWith('terrace')?'#b9c1b7':cfg.stand.startsWith('bleacher')?'#afb7ba':colour;
  const near=(()=>{const a=world(s,L/2,1,0),b=world(s,L/2,2,0);return b.x+b.y>a.x+a.y})();
  const back=[],support=[],bowl=[],facade=[],roof=[],ends=[],farEnds=[];
  const outerFace=(verts,fill,extra='')=>{
   if(corner&&['SW','NE'].includes(s.id)){
    const u=verts.reduce((n,p)=>n+p[0],0)/verts.length,a=point(u,1,0),b=point(u,2,0);
    if(b.x+b.y<=a.x+a.y)return '';
   }
   return localFace(verts,fill,extra);
  };
  const panel=(out,verts,fill,extra='')=>{for(let k=0;k<segments;k++){
   const a=k*L/segments,b=(k+1)*L/segments;
   out.push(localFace(verts.map(([u,v,z])=>[u===0?a:u===L?b:a+(b-a)*u/L,v,z]),fill,extra));
  }};
  // GROUNDS paints the outward rear wall behind far seating and after near seating.
  // The facade belongs at the back of the bowl, never across a tier opening.
  panel(back,[[0,D,0],[L,D,0],[L,D,spec.wallH],[0,D,spec.wallH]],mat[0]);
  if(rear){
   panel(back,[[0,D,.04],[L,D,.04],[L,D+rear,.04],[0,D+rear,.04]],'#536773');
   panel(back,[[0,D+rear,0],[L,D+rear,0],[L,D+rear,spec.wallH],[0,D+rear,spec.wallH]],mat[0]);
   const topTier=spec.tiers.at(-1),deckZ=topTier.startZ+(topTier.rows-1)*topTier.rise+.05;
   panel(back,[[0,D,deckZ],[L,D,deckZ],[L,D+rear,deckZ],[0,D+rear,deckZ]],'#a5aca5','data-structure="sealed-rear-deck"');
   panel(back,[[0,D+rear,deckZ],[L,D+rear,deckZ],[L,D+rear,spec.wallH+.35],[0,D+rear,spec.wallH+.35]],mat[1],'data-structure="rear-parapet"');
   panel(back,[[0,D+rear-.12,spec.wallH+.35],[L,D+rear-.12,spec.wallH+.35],[L,D+rear+.03,spec.wallH+.35],[0,D+rear+.03,spec.wallH+.35]],'#bac1ba');
  }
  {
   panel(facade,[[0,D+rear+.015,0],[L,D+rear+.015,0],[L,D+rear+.015,spec.wallH],[0,D+rear+.015,spec.wallH]],mat[0],'data-structure="opaque-plain-frontage"');
   // Cladding ribs and glazed entry canopies stay on the outward facade.
   // They never span the seating or change the stand's ground footprint.
   for(let u=.1;u<L;u+=.8){
    facade.push(localEdge([[u,D+rear+.04,.25],[u,D+rear+.04,spec.wallH-.25]],mat[1],.7));
   }
   for(let u=.45;u+.6<L;u+=1.05){
    for(let z=2.4;z+1.1<spec.wallH-.5;z+=3.4)
     facade.push(outerFace([[u,D+rear+.02,z],[u+.53,D+rear+.02,z],[u+.53,D+rear+.02,z+1.1],[u,D+rear+.02,z+1.1]],evening?'#d6ae73':mat[2],'opacity=".75"'));
   }
   // Repeating glazed turnstile bays and a continuous fascia give the outer
   // concourse a readable scale without putting a wall across the seats.
   if(spec.wallH>4)for(const u of [L*.22,L*.5,L*.78]){
    facade.push(outerFace([[u-.36,D+rear+.035,.02],[u+.36,D+rear+.035,.02],[u+.36,D+rear+.035,2.55],[u-.36,D+rear+.035,2.55]],'#172e38'));
    facade.push(localEdge([[u,D+rear+.04,.2],[u,D+rear+.04,2.4]],'#7c969b',.5));
    facade.push(outerFace([[u-.48,D+rear+.04,2.7],[u+.48,D+rear+.04,2.7],[u+.48,D+rear+.38,2.58],[u-.48,D+rear+.38,2.58]],mat[2]));
    if(evening)facade.push(localEdge([[u-.42,D+rear+.39,2.56],[u+.42,D+rear+.39,2.56]],'#ffe0a0',.85));
   }
   facade.push(localEdge([[.06,D+rear+.05,3],[L-.06,D+rear+.05,3]],mat[2],.75));
  }
  if(cfg.frontage!=='plain'){
   const y=D+rear+.09,H=spec.wallH;
   // Replace generic ribs/windows, keeping the opaque wall behind the new skin.
   facade.length=0;
   panel(facade,[[0,y,0],[L,y,0],[L,y,H],[0,y,H]],cfg.frontage==='artdeco'?'#ddd3ba':'#8e6650','data-structure="opaque-frontage"');
   if(cfg.frontage==='brickwindows'){
    for(let z=.5;z<H;z+=1.05)facade.push(localEdge([[0,y+.02,z],[L,y+.02,z]],'#a67e63',.3));
    for(let z=2.5;z<H-1.4;z+=3.1)for(let u=corner?.08:.4;u<L-(corner?.12:.35);u+=corner?.22:.85){
     const ww=corner?.12:.48;
     facade.push(outerFace([[u,y+.035,z],[u+ww,y+.035,z],[u+ww,y+.035,z+1.35],[u,y+.035,z+1.35]],'#344e58'));
     facade.push(localEdge([[u+ww/2,y+.045,z],[u+ww/2,y+.045,z+1.35]],'#d6c7ab',.45));
    }
   }else if(cfg.frontage==='artdeco'){
    for(let u=corner?.06:.25;u<L-(corner?.12:0);u+=corner?.22:.82){
     const ww=corner?.12:.42;
     facade.push(outerFace([[u,y+.035,2],[u+ww,y+.035,2],[u+ww,y+.035,H-1],[u,y+.035,H-1]],'#324a53'));
     facade.push(localEdge([[u+ww/2,y+.045,2],[u+ww/2,y+.045,H-1]],'#c8cfbd',.55));
     for(let z=4;z<H-1;z+=2.5)facade.push(localEdge([[u,y+.045,z],[u+ww,y+.045,z]],'#c8cfbd',.5));
    }
    panel(facade,[[0,y+.06,H-1],[L,y+.06,H-1],[L,y+.06,H],[0,y+.06,H]],'#e5dfc9');
   }else{
    for(let z=3;z<H-1;z+=3.3)for(let u=.3;u<L-.4;u+=.85)facade.push(outerFace([[u,y+.025,z],[u+.52,y+.025,z],[u+.52,y+.025,z+1.3],[u,y+.025,z+1.3]],'#415863'));
    for(const u of (s.i%2===0?[L*.5]:[])){
     const a=u-1.0,b=u+1.0,v=y+1.15;
     facade.push(outerFace([[a,y,0],[a,v,0],[a,v,H+.7],[a,y,H+.7]],'#aa9475'));
     facade.push(outerFace([[a,v,0],[b,v,0],[b,v,H+.7],[a,v,H+.7]],'#c4af88'));
     facade.push(outerFace([[b,v,0],[b,y,0],[b,y,H+.7],[b,v,H+.7]],'#89785e'));
     facade.push(outerFace([[a,y,H+.7],[a,v,H+.7],[b,v,H+.7],[b,y,H+.7]],'#d2c2a3'));
     for(let z=3;z<H;z+=3)facade.push(outerFace([[u-.1,v+.02,z],[u+.1,v+.02,z],[u+.1,v+.02,z+1],[u-.1,v+.02,z+1]],'#364954'));
    }
   }
   for(const u of [L*.28,L*.72])facade.push(outerFace([[u-(corner?.08:.3),y+.055,.1],[u+(corner?.08:.3),y+.055,.1],[u+(corner?.08:.3),y+.055,2.3],[u-(corner?.08:.3),y+.055,2.3]],'#152a34'));
  }
  if(club?.venueStyle==='san-siro'&&corner){
   const height=spec.wallH+2.5;
   const tower=near?roof:back;
   const ring=Array.from({length:12},(_,i)=>{
    const angle=i*Math.PI/6;
    return [L/2+Math.cos(angle)*.9,D+rear+1.35+Math.sin(angle)*1.15];
   });
   for(let i=0;i<12;i++){
    const [a,b]=[ring[i],ring[(i+1)%12]];
    tower.push(localFace([[...a,0],[...b,0],[...b,height],[...a,height]],
     ['#a8a8a1','#92968f','#717b78','#626c68'][Math.floor(i/3)],'data-venue-tower="san-siro"'));
   }
   tower.push(localFace(ring.map(p=>[...p,height]),'#bfc0b6'));
  }
  if(club?.venueStyle==='old-wembley'){
   const y=D+rear+.10,H=spec.wallH;facade.length=0;
   panel(facade,[[0,y,0],[L,y,0],[L,y,H],[0,y,H]],'#d3ccb5','data-structure="national-stone-frontage"');
   for(const z of [1.3,9.2,17.2])for(let u=.3;u<L-.7;u+=1.2){
    const h=z<2?4.1:2.9;
    facade.push(outerFace([[u,y+.035,z],[u+.65,y+.035,z],[u+.65,y+.035,z+h-.5],[u+.5,y+.035,z+h],[u+.15,y+.035,z+h],[u,y+.035,z+h-.5]],'#40534f'));
    facade.push(localEdge([[u-.09,y+.04,z+h+.12],[u+.74,y+.04,z+h+.12]],'#f0e7ce',.65));
   }
   for(const z of [6.5,14.6,H-.3])panel(facade,[[0,y+.06,z],[L,y+.06,z],[L,y+.06,z+.45],[0,y+.06,z+.45]],'#ece4cf');
   for(let u=.08;u<L;u+=1.2)facade.push(outerFace([[u,y+.08,0],[u+.12,y+.08,0],[u+.12,y+.08,H],[u,y+.08,H]],'#eee5cf'));
  }
  // Treads and risers use GROUNDS' actual start, pitch, rise and depth.
  // Each deck follows its specified setback or raked overhang profile.
  for(let ti=0;ti<spec.tiers.length;ti++){
   const totalRows=spec.tiers.reduce((n,t)=>n+t.rows,0),priorRows=spec.tiers.slice(0,ti).reduce((n,t)=>n+t.rows,0),fill=Math.min(1,Math.max(0,((motion?.occupancy??1)*totalRows-priorRows)/spec.tiers[ti].rows));
   const t=spec.tiers[ti],rows=Array.from({length:t.rows},(_,i)=>near?i:t.rows-1-i);
   for(const i of rows){
    const v=t.startV+i*t.rowPitch,v1=v+t.rowPitch,z=t.startZ+i*t.rise;
    const rowSeat=club?.seatTiers?.[ti]|| (club?.seatAccent&&s.i%3===0?club.seatAccent:seat);
    const low=i===0?Math.max(0,z-.5):z-t.rise;
    panel(bowl,[[0,v,low],[L,v,low],[L,v,z],[0,v,z]],'#504b4b');
    panel(bowl,[[0,v,z],[L,v,z],[L,v1,z],[0,v1,z]],rowSeat,`stroke="#8fa6a3" stroke-width=".2"`);
    // Discrete seat backs make seating read as a crowd bowl, not flat stripes.
    if(!cfg.stand.startsWith('terrace')&&!cfg.stand.startsWith('bleacher')&&cfg.stand!=='grass'){
     for(let u=.25;u<L-.12;u+=(map.renderScale ? .68 : .34)){
      if(!corner&&[L/3,2*L/3].some(aisle=>Math.abs(u-aisle)<.25))continue;
      bowl.push(localFace([[u-.1,v1-.07,z+.06],[u+.1,v1-.07,z+.06],[u+.1,v1-.07,z+.38],[u-.1,v1-.07,z+.38]],rowSeat,`stroke="#542c38" stroke-width=".18"`));
     }
    }
    if(cfg.stand.startsWith('bleacher')){
     panel(bowl,[[0,v+.08,z+.28],[L,v+.08,z+.28],[L,v+.30,z+.28],[0,v+.30,z+.28]],'#c6c7bc');
     for(let u=.18;u<L;u+=.65)bowl.push(localEdge([[u,v+.18,z],[u,v+.18,z+.28]],'#334d5b',.65));
    }
    if(!corner)for(const u of [L/3,2*L/3]){
     bowl.push(localFace([[u-.13,v,z+.03],[u+.13,v,z+.03],[u+.13,Math.min(v1,v+t.tread),z+.03],[u-.13,Math.min(v1,v+t.tread),z+.03]],'#5c6a6b'));
     if(i%2===0)bowl.push(localEdge([[u-.12,v,z+.08],[u-.12,Math.min(v1,v+t.tread),z+.08]],'#d5d0bd',.35));
    }
    if(crowd&&i%2===0)for(let u=.28;u<L;u+=(map.renderScale ? .88 : .44)){
     const q=project(point(u,v+.08,z+.18)),seed=i*17+Math.round(u*19)+s.id.charCodeAt(0),jump=motion?.scoringTeam===0;
     if(((Math.imul(seed,2654435761)>>>0)/4294967296)>=fill)continue;
     bowl.push(`<g class="stand-fan" data-fan-tier="${ti}" transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})"><g transform="scale(${figureScale})"><g class="fan-body ${seed%5===0?'fan-reactive':''} ${seed%7===0?'fan-idle':''}" style="--jump-duration:${.48+seed%7*.07}s;--jump-delay:-${seed%17*.053}s"><rect x="-2.5" y="-.5" width="5" height="4.8" rx=".2" fill="${seed%5<3?(motion?.neutral?(s.side==='S'||s.side==='E'||s.id==='SE'?motion.awayColour:motion.homeColour):motion?.homeColour||colour):['#819398','#a89977','#536979'][seed%3]}"/><circle cy="-1.7" r="1.6" fill="${seed%3?'#e8c3a1':'#a47758'}"/></g></g></g>`);
    }
   }
   if(!corner){
    const endV=t.startV+t.rows*t.rowPitch,endZ=t.startZ+(t.rows-1)*t.rise;
    // Aisles climb the rake, rather than appearing as loose marks on each row.
    for(const u of [L/3,2*L/3]){
     bowl.push(localEdge([[u-.14,t.startV,t.startZ+.08],[u-.14,endV,endZ+.08]],'#d8d8c3',.5));
     bowl.push(localEdge([[u+.14,t.startV,t.startZ+.08],[u+.14,endV,endZ+.08]],'#d8d8c3',.5));
    }
    bowl.push(localEdge([[.04,endV,endZ+.14],[L-.04,endV,endZ+.14]],'#c4c9c1',.6));
   }
   const front=spec.tiers[ti];
   panel(bowl,[[0,front.startV,Math.max(0,front.startZ-.55)],[L,front.startV,Math.max(0,front.startZ-.55)],[L,front.startV,front.startZ],[0,front.startV,front.startZ]],mat[1]);
   panel(bowl,[[0,front.startV,Math.max(0,front.startZ-.7)],[L,front.startV,Math.max(0,front.startZ-.7)],[L,front.startV,front.startZ],[0,front.startV,front.startZ]],'#c2c9c8');
   bowl.push(localEdge([[.03,front.startV,front.startZ+.65],[L-.03,front.startV,front.startZ+.65]],'#e2e6dd',1.05));
   for(let u=.1;u<L;u+=.5)bowl.push(localEdge([[u,front.startV,front.startZ],[u,front.startV,front.startZ+.65]],'#bac8cc',.65));
   const d=spec.decks[ti];
   if(d){
    if(d.style==='setback'){
     const lower=spec.tiers[ti],lv=lower.startV+lower.rows*lower.rowPitch,lz=lower.startZ+(lower.rows-1)*lower.rise;
     panel(bowl,[[0,lv,lz],[L,lv,lz],[L,d.frontV,d.topZ],[0,d.frontV,d.topZ]],'#5f7077');
     panel(bowl,[[0,d.frontV,d.topZ],[L,d.frontV,d.topZ],[L,d.backV,d.topZ],[0,d.backV,d.topZ]],'#79868a');
     panel(bowl,[[0,d.backV,d.baseZ],[L,d.backV,d.baseZ],[L,d.backV,d.topZ],[0,d.backV,d.topZ]],'#333f45');
     panel(bowl,[[0,d.backV+.015,d.baseZ+.1],[L,d.backV+.015,d.baseZ+.1],[L,d.backV+.015,d.topZ-.1],[0,d.backV+.015,d.topZ-.1]],'#172a32');
    }else{
     const upper=spec.tiers[ti+1],bend=upper.startV+upper.rowPitch,backV=upper.startV+upper.rows*upper.rowPitch;
     const soffit=d.baseZ+Math.max(0,backV-bend)*upper.rise/upper.rowPitch;
     panel(support,[[0,d.frontV,d.baseZ],[L,d.frontV,d.baseZ],[L,bend,d.baseZ],[0,bend,d.baseZ]],'#27343a');
     panel(support,[[0,bend,d.baseZ],[L,bend,d.baseZ],[L,backV,soffit],[0,backV,soffit]],'#303b42');
     panel(support,[[0,d.frontV,d.baseZ],[L,d.frontV,d.baseZ],[L,d.frontV,d.topZ],[0,d.frontV,d.topZ]],'#607078');
     panel(bowl,[[0,d.frontV,d.topZ],[L,d.frontV,d.topZ],[L,upper.startV,d.topZ],[0,upper.startV,d.topZ]],'#89969a');
    }
    bowl.push(localEdge([[.06,d.frontV,d.topZ+.38],[L-.06,d.frontV,d.topZ+.38]],'#d8deda',.75));
    for(let u=.18;u<L;u+=.65)bowl.push(localEdge([[u,d.frontV,d.topZ],[u,d.frontV,d.topZ+.38]],'#b6c4c6',.45));
    if(!corner&&d.style==='setback')for(const u of [L*.19,L*.5,L*.81]){
     bowl.push(localFace([[u-.34,d.backV+.02,d.baseZ+.12],[u+.34,d.backV+.02,d.baseZ+.12],[u+.34,d.backV+.02,d.topZ-.1],[u-.34,d.backV+.02,d.topZ-.1]],'#102730'));
     bowl.push(localEdge([[u,d.backV+.04,d.baseZ+.12],[u,d.backV+.04,d.topZ-.1]],'#70888d',.45));
    }
   }
  }
  if(cfg.stand==='h1'){
   const upper=spec.tiers[1],v=upper.startV-.06,z=upper.startZ;
   panel(bowl,[[0,v,z-1.3],[L,v,z-1.3],[L,v,z-.08],[0,v,z-.08]],'#ded7be','data-structure="historic-balcony-face"');
   bowl.push(localEdge([[0,v-.015,z-.2],[L,v-.015,z-.2]],'#f3e7cc',1.2));
   for(const u of [.18,L/2,L-.18]){
    bowl.push(localFace([[u-.055,v,0],[u+.055,v,0],[u+.055,v,z-1.3],[u-.055,v,z-1.3]],'#9ca9a4','data-structure="balcony-support-column"'));
    bowl.push(localEdge([[u-.16,v,z-1.8],[u,v,z-1.3],[u+.16,v,z-1.8]],'#bdc7bd',.55));
   }
  }
  const lastTier=spec.tiers.at(-1),seatEnd=lastTier.startV+lastTier.rows*lastTier.rowPitch,seatHeight=lastTier.startZ+(lastTier.rows-1)*lastTier.rise;
  if(D>seatEnd)panel(bowl,[[0,seatEnd,seatHeight],[L,seatEnd,seatHeight],[L,D,spec.wallH],[0,D,spec.wallH]],mat[1]);
  const adjacent=(u)=>{
   if(corner){const id=cornerLinks[s.id][u===0?0:1];return model.sections[id]}
   const i=u===0?s.i-1:s.i+1,count=s.side==='N'||s.side==='S'?8:4;
   if(i>=0&&i<count)return model.sections[`${s.side}${i+1}`];
   const endCorner={N:i<0?'NW':'NE',S:i<0?'SW':'SE',W:i<0?'NW':'SW',E:i<0?'NE':'SE'}[s.side];return model.sections[endCorner];
  };
  // Exposed ends show separate stepped concrete decks, not a floor-to-roof wall.
  // Identical adjoining modules share an open interior with no cheek panels.
  for(const u of [0,L]){
   const next=adjacent(u),sideEnd=!corner&&(u===0&&s.i===0||u===L&&s.i===(['N','S'].includes(s.side)?7:3));
   if(next?.stand===cfg.stand&&next?.rear===cfg.rear&&next?.finish===cfg.finish)continue;
   const nextSpec=groundsStand(next?.stand);
   const a=point(u,1,0),b=point(u===0?.05:L-.05,1,0);
   // Camera-facing end depends on ground depth, not horizontal screen direction.
   const out=a.x+a.y < b.x+b.y ? farEnds : ends;
   for(let ti=0;ti<spec.tiers.length;ti++){
    const t=spec.tiers[ti],thickness=ti===0?Math.min(.85,t.startZ-.04):1.15,front=t.startV,rearV=t.startV+t.rows*t.rowPitch,rearZ=t.startZ+(t.rows-1)*t.rise;
    // A closed stepped deck shell: the underside follows the rake, not a
    // diagonal chord through the upper rows. This is a solid side face.
    const shape=[[u,front,t.startZ-thickness],[u,front,t.startZ]];
    for(let i=0;i<t.rows;i++){const v=front+i*t.rowPitch,z=t.startZ+i*t.rise;shape.push([u,v,z],[u,v+t.rowPitch,z]);if(i<t.rows-1)shape.push([u,v+t.rowPitch,z+t.rise]);}
    shape.push([u,rearV,rearZ-thickness]);
    for(let i=t.rows-1;i>=0;i--){const v=front+i*t.rowPitch,z=t.startZ+i*t.rise-thickness;shape.push([u,v+t.rowPitch,z],[u,v,z]);}
    out.push(localFace(shape,'#a0a8a3',`data-structure="stepped-deck-end" stroke="#5a686a" stroke-width=".45"`));
    if(ti===0){
     const base=[[u,front,0],[u,rearV,0],[u,rearV,rearZ-thickness]];
     for(let i=t.rows-1;i>=0;i--)base.push([u,front+(i+1)*t.rowPitch,t.startZ+i*t.rise-thickness],[u,front+i*t.rowPitch,t.startZ+i*t.rise-thickness]);
     out.push(localFace(base,mat[1],'data-structure="lower-tier-foundation"'));
    }
    if(ti>0&&spec.decks[ti-1]?.style==='setback'){
     const lo=spec.tiers[ti-1],lv=lo.startV+lo.rows*lo.rowPitch,lz=lo.startZ+(lo.rows-1)*lo.rise;
     out.push(localFace([[u,lv,0],[u,D,0],[u,D,lz],[u,lv,lz]],mat[1],'data-structure="concourse-end-foundation"'));
     out.push(localFace([[u,lv,lz],[u,front,t.startZ-thickness],[u,D,t.startZ-thickness],[u,D,lz]],mat[1],'data-structure="concourse-end-closure"'));
    }
    // Upper tiers retain a visible overhang. Their solid service spine
    // closes the back half of the end without covering the seating rake.
    const isSetback=ti>0&&spec.decks[ti-1]?.style==='setback';
    const spineV=ti===0?rearV:isSetback?front:front+t.rows*t.rowPitch*.4;
    if(spineV<D){
     const lower=ti>0?spec.tiers[ti-1]:null;
     const floor=ti===0?0:lower.startZ+Math.max(0,Math.min(lower.rows-1,Math.floor((spineV-lower.startV)/lower.rowPitch)))*lower.rise-.7;
     const profile=[[u,spineV,floor],[u,D,floor],[u,D,rearZ-thickness]];
     for(let i=t.rows-1;i>=0;i--){const v=front+i*t.rowPitch,z=t.startZ+i*t.rise-thickness;if(v+t.rowPitch>spineV)profile.push([u,v+t.rowPitch,z],[u,Math.max(spineV,v),z]);}
     out.push(localFace(profile,mat[1],'data-structure="closed-service-spine"'));
    }
    panel(support,[[0,front,t.startZ-thickness],[L,front,t.startZ-thickness],[L,rearV,rearZ-thickness],[0,rearV,rearZ-thickness]],'#46545b');
   }
   // Close the narrow strip between the final tread and the rear wall.
   out.push(localFace([[u,seatEnd,0],[u,D,0],[u,D,spec.wallH],[u,seatEnd,seatHeight]],mat[1],'data-structure="back-of-bowl-return"'));
   // Close the rear concourse block to its full height, separately from
   // the stepped seating supports in front. No hollow visible end bays.
   if(rear)out.push(localFace([[u,D,0],[u,D+rear,0],[u,D+rear,spec.wallH],[u,D,spec.wallH]],mat[1],`data-structure="rear-return" stroke="${mat[0]}" stroke-width=".4"`));
   const postV=D-.28;
   out.push(localFace([[u,postV,0],[u,D+.22,0],[u,D+.22,spec.wallH],[u,postV,spec.wallH]],'#5b737e',`stroke="#40535e" stroke-width=".4"`));
  }
  if(club?.venueStyle==='munich'&&s.side==='N'&&cfg.roof!=='none'){
   // The cable-net roof spans the main stand in two peaks and hangs lower over the seats.
   const front=u=>[u,1.8,spec.wallH+1.7+Math.cos((s.i*L+u)*Math.PI/8)*.8];
   const ridge=u=>[u,7.5,spec.wallH+4+Math.abs(Math.sin((s.i*L+u)*Math.PI/16))*6.8];
   const backEdge=u=>[u,D+1.3,spec.wallH+1.4];
   for(let k=0;k<6;k++){
    const a=k*L/6,b=(k+1)*L/6;
    roof.push(localFace([front(a),front(b),ridge(b),ridge(a)],'#a9c1bd','opacity=".85" data-venue-feature="tent-canopy"'));
    roof.push(localFace([ridge(a),ridge(b),backEdge(b),backEdge(a)],'#c4d7cd','opacity=".9"'));
    roof.push(localEdge([front(a),ridge(a),backEdge(a)],'#e5eadc',.55));
   }
   roof.push(localEdge([front(0),front(L)],'#dae5da',1.2));
   if(s.i===2||s.i===6){
    const tip=[0,D+2.4,spec.wallH+15];
    roof.push(localEdge([[0,D+2.4,0],tip],'#dce1d9',2.5,'data-venue-feature="canopy-mast"'));
    roof.push(localEdge([tip,ridge(0),front(0)],'#778e89',1.0));
   }
  }else if(cfg.roof!=='none'){
   // Full canopies cover the bowl; truss and cantilever roofs expose the
   // lower rake. The former hard-coded front at .42 hid almost every row.
   const roofFront=(c,sp)=>sp.partialFrontV*({full:.60,cantilever:.69,truss:1,continuous:.84,pitched:.38,columns:.35,boxtruss:.48}[c.roof]??1);
   const roofStyle={full:{depth:.95,front:-.25,slope:.42,top:'#dddeda',edge:'#b3bcbe',underside:'#64777f'},cantilever:{depth:1.55,front:.05,slope:1.2,top:'#bac6ca',edge:'#7c929c',underside:'#3b5363'},truss:{depth:.45,front:.50,slope:.70,top:'#738d99',edge:'#b2c0c5',underside:'#415867'},continuous:{depth:.35,front:1.05,slope:.40,top:'#a2b6ba',edge:'#6f898f',underside:'#4a626b'},pitched:{depth:.50,slope:.3,top:'#c7c5b6',edge:'#9b9d94',underside:'#4b5c61'},columns:{depth:.48,slope:1.5,top:'#c7d0ce',edge:'#8d9d9d',underside:'#4f6369'},boxtruss:{depth:1.25,slope:1,top:'#b8c8cb',edge:'#728f9b',underside:'#374f5c'}}[cfg.roof];
   const v1=spec.roofRearV+rear;
   const v0=roofFront(cfg,spec);
   const fz=spec.wallH+1.1,rz=fz+roofStyle.slope;
   if(club?.venueStyle==='old-wembley'){roofStyle.top='#d9d8bf';roofStyle.edge='#c1c1ad';roofStyle.underside='#747d74';}
   const tint=roofStyle.top,thickness=roofStyle.depth;
   {
    // Closed canopy: underside, skin, fascia and end thickness share one profile.
    const ridgeV=(v0+v1)*.5,ridgeZ=Math.max(fz,rz)+3.0;
    const profile=cfg.roof==='pitched'?[[v0,fz],[ridgeV,ridgeZ],[v1,rz]]:[[v0,fz],[v1,rz]];
    const planes=Array.from({length:profile.length-1},(_,i)=>i);
    // Undersides must never repaint an already drawn adjacent roof skin.
    for(const i of planes){const [a,az]=profile[i],[b,bz]=profile[i+1];
     panel(roof,[[0,a,az-thickness],[L,a,az-thickness],[L,b,bz-thickness],[0,b,bz-thickness]],roofStyle.underside);
    }
    for(const i of (near?planes:[...planes].reverse())){const [a,az]=profile[i],[b,bz]=profile[i+1];
     panel(roof,[[0,a,az],[L,a,az],[L,b,bz],[0,b,bz]],i===0?roofStyle.top:'#a6aea5');
    }
    panel(roof,[[0,v0,fz-thickness],[L,v0,fz-thickness],[L,v0,fz],[0,v0,fz]],roofStyle.edge);
    panel(roof,[[0,v1,rz-thickness],[L,v1,rz-thickness],[L,v1,rz],[0,v1,rz]],roofStyle.edge);
    for(const u of [0,L]){
     const neighbour=adjacent(u);
     if(neighbour?.stand!==cfg.stand||neighbour?.roof!==cfg.roof||neighbour?.rear!==cfg.rear){
      const cap=profile.map(([v,z])=>[u,v,z]).concat([...profile].reverse().map(([v,z])=>[u,v,z-thickness]));
      roof.push(localFace(cap,roofStyle.edge,'data-structure="roof-end-cap"'));
      // Close the gable/back opening between wall and roof.
      if(cfg.roof==='pitched'){
       const gable=[[u,v0,fz-thickness],[u,v1,rz-thickness],[u,ridgeV,ridgeZ-thickness]];
       roof.push(localFace(gable,roofStyle.edge,'data-structure="closed-pitched-gable"'));
      }
     }
     roof.push(localEdge([[u,v1,spec.wallH],[u,v1,rz-thickness]],'#536a76',1.1));
    }
    if(['columns','pitched'].includes(cfg.roof))for(const u of [.08,L-.08]){
     // Columns rise vertically from the front concourse, keeping the same projection.
     const footing=Math.max(0,spec.tiers[0].startZ-.4);
     roof.push(localFace([[u-.055,v0-.055,footing],[u+.055,v0-.055,footing],[u+.055,v0-.055,fz-thickness],[u-.055,v0-.055,fz-thickness]],'#708084','data-structure="front-roof-column"'));
     roof.push(localEdge([[u,v0,fz-1.2],[u,v0+.8,fz]],'#b5bfbb',.85));
    }
    if(cfg.roof==='boxtruss')for(const u of [.06,L-.06]){
     roof.push(localEdge([[u,v0,fz-.9],[u,v1,rz-2.4],[u,v1,rz+.2],[u,v0,fz+.2]],'#d2d9d5',1.1));
     for(let j=0;j<6;j++){const a=v0+(v1-v0)*j/6,b=v0+(v1-v0)*(j+1)/6,z=fz+(rz-fz)*j/6;roof.push(localEdge([[u,a,z-.9],[u,b,z+.25]],'#b5c5c8',.7));}
    }
    for(let u=.25;u<L;u+=.42){
     roof.push(localEdge(profile.map(([v,z])=>[u,v,z+.025]),'#8ba1a7',.35));
     if(cfg.roof==='full')roof.push(localEdge([[u,v0,fz-thickness],[u,v0,fz]],'#8499a2',.45));
    }
    if(cfg.roof==='cantilever')for(const u of [0,L]){
     roof.push(localFace([[u,v0,fz-thickness],[u,v1,rz-2.2],[u,v1,rz-thickness]],'#607985'));
    }
    if(cfg.roof==='truss')for(const u of [0,L/2,L]){
     const mid=(v0+v1)/2;
     roof.push(localEdge([[u,v0,fz+.10],[u,mid,(fz+rz)/2+1.35],[u,v1,rz+.1]],'#d2d9d5',1.0));
     roof.push(localEdge([[u,v0,fz+.10],[u,v1,rz+.1]],'#d2d9d5',.7));
     for(let k=1;k<5;k++){const v=v0+(v1-v0)*k/5,z=fz+(rz-fz)*k/5,peak=z+1.25*(1-Math.abs(k/5*2-1));roof.push(localEdge([[u,v,z],[u,v,peak]],'#c1cdd0',.65));}
    }
    if(evening)roof.push(localEdge([[.08,v0,fz-thickness],[L-.08,v0,fz-thickness]],'#fff0b1',1.35));
   }
  }
  if(cutaway)roof.length=0;
  if(near){for(const [key,parts] of Object.entries({farEnds,support,bowl,back,ends,facade,roof}))nearLayers[key].push(`<g ${key==='bowl'?`data-section="${s.id}"`:''} data-fan-occluder="${['back','facade','ends','roof'].includes(key)}" data-stand-layer="${key}" data-stand-type="${cfg.stand}">${parts.join('')}</g>`);return '';}
  let visibleFrontage='';
  if(corner&&['SW','NE'].includes(s.id)){
   const from=s.id==='SW'?L/2:0,to=s.id==='SW'?L:L/2,points=[];
   for(let i=0;i<=16;i++)points.push(point(from+(to-from)*i/16,D+rear+.08,0));
   for(let i=16;i>=0;i--)points.push(point(from+(to-from)*i/16,D+rear+.08,spec.wallH+1));
   const clip='outer-corner-'+s.id;
   visibleFrontage=`<defs><clipPath id="${clip}">${poly(points,'white')}</clipPath></defs><g clip-path="url(#${clip})">${facade.join('')}</g>`;
  }
  const surfaces=[...back,...support,...farEnds,...bowl,`<g data-fan-occluder="true">${ends.join('')}${visibleFrontage}${roof.join('')}</g>`];
  return `<g data-section="${s.id}" data-stand-type="${cfg.stand}" aria-label="${s.id}: ${safe(base.label)}">${surfaces.join('')}</g>`;
 }
 const ordered=SECTIONS.map(s=>({s,depth:(()=>{const q=world(s,s.bays/2,3,0);return q.x+q.y})()})).sort((a,b)=>a.depth-b.depth);
 const closed=id=>works.some(job=>job.sections[id]);
 const layer=near=>{const list=ordered.filter(x=>(['S','E'].includes(x.s.side)||x.s.id==='SE')===near);const result=[...list.filter(x=>!closed(x.s.id)),...list.filter(x=>closed(x.s.id))].map(x=>sectionSvg(x.s)).join('');return near?Object.values(nearLayers).flat().join('')+result:result};
 const far=layer(false),near=layer(true);
 let venueFront='';
 if(club?.venueStyle==='old-wembley')venueFront=wembleyFrontage(project);
 if(club?.venueStyle==='amsterdam'){
  const z=groundsStand(model.sections.N1.stand).wallH;
  const spans=[18.9,41.1].map(y=>{
   const rails=Array.from({length:9},(_,i)=>at(16+i*5,y,z+5+Math.sin(i*Math.PI/8)*4));
   const base=rails.map(p=>at(p.x,p.y,z+3.5));
   const braces=base.slice(0,-1).map((p,i)=>path([p,rails[i+1],base[i+1]],'#bbd0d5',.85));
   return path(base,'#516b78',2.2)+path(rails,'#e1e7e4',1.8)+braces.join('');
  });
  venueFront='<g data-venue-feature="sliding-roof-trusses">'+spans.join('')+'</g>';
 }
 if(club?.venueStyle==='westfalen'){
  const z=groundsStand(model.sections.N1.stand).wallH+4;
  const pylons=[[17.7,17.7],[54.3,17.7],[17.7,42.3],[54.3,42.3]].map(([x,y])=>
   poly([at(x-.36,y),at(x+.36,y),at(x+.2,y,z),at(x-.2,y,z)],'#b6a145')+
   path([at(x,y,z),at(x<36?20:52,y<30?17:43,z-5)],'#b7bcb3',1.25));
  venueFront='<g data-venue-feature="inner-corner-pylons">'+pylons.join('')+'</g>';
 }
 const standFrame={...frame};
 const luz=club?.venueStyle==='old-luz';
 const lightPositions=luz?[[9,9],[63,9],[63,51],[9,51]]:[[16,15],[56,15],[56,45],[16,45]];
 const lights=lightPositions.map(([x,y],i)=>{const p=project(at(x,y,luz?51:15)),q=project(at(x,y));return `<g data-stadium-light="${i+1}" ${luz?'data-venue-feature="luz-floodlight"':''}><path d="M${q.x},${q.y}L${p.x},${p.y}" stroke="#77878b" stroke-width="1.1"/><rect x="${p.x-3.2}" y="${p.y-1.5}" width="6.4" height="2.8" fill="${evening?'#fff3ad':'#aab7b5'}"/></g>`}).join('');
 // Low stands must not cause the camera to crop the taller floodlight masts.
 // Bowl-only previews hide those fixtures and retain their tighter framing.
 const stadiumFrame=preview?standFrame:{...frame};
 const hull=points=>{const sorted=points.sort((a,b)=>a.x-b.x||a.y-b.y),cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),lo=[],hi=[];for(const p of sorted){while(lo.length>1&&cross(lo.at(-2),lo.at(-1),p)<=0)lo.pop();lo.push(p)}for(const p of [...sorted].reverse()){while(hi.length>1&&cross(hi.at(-2),hi.at(-1),p)<=0)hi.pop();hi.push(p)}return lo.slice(0,-1).concat(hi.slice(0,-1))};
 const targets=selection===null?'':SECTIONS.map(s=>{const cfg=model.sections[s.id],spec=groundsStand(cfg.stand),d=spec?.depth||2.3,h=spec?.wallH||1.8,points=[];for(const u of [0,s.bays])for(const v of [0,d])for(const z of [0,h])points.push(project(world(s,u,v,z)));const outline=hull(points).map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');return `<polygon class="designer-hit ${selection.has(s.id)?'is-selected':''} ${motion?.designClosed?.includes(s.id)?'is-closed':motion?.designChanges?.includes(s.id)?'has-preview-change':motion?.designTargets?.includes(s.id)?'has-target-change':''}" data-action="toggle-stand" data-id="${s.id}" role="button" tabindex="0" aria-label="${s.id}: ${safe(STANDS[cfg.stand].label)}${motion?.designClosed?.includes(s.id)?' · Closed for works':''}${motion?.designChanges?.includes(s.id)?' · Preview change':''}${motion?.designTargets?.includes(s.id)?' · Saved target pending':''}" aria-pressed="${selection.has(s.id)}" points="${outline}"/>`}).join('');
 const eventArt=motion?.event?eventInstallation(project,motion.event.type,Number(motion.event.id.split('-')[1])||1,figureScale):'';
 const athletes=close!=='broadcast'&&['prematch','live'].includes(motion?.phase)?pitchPlayers(pitchProject,motion.homeColour||colour,motion.awayColour,motion,figureScale*pitchScale):'';
 const specs=SECTIONS.filter(s=>!s.corner).map(s=>({s,cfg:model.sections[s.id],sp:groundsStand(model.sections[s.id].stand)}));
 const depth=side=>Math.max(3,...specs.filter(x=>x.s.side===side).map(x=>{const next=works.find(j=>j.sections[x.s.id])?.sections[x.s.id],sp=next?groundsStand(next.stand):null,rear=c=>({compact:0,concourse:1.2,amenities:2,hospitality:2.6}[c?.rear]||0);return Math.max((x.sp?.depth||0)+rear(x.cfg),(sp?.depth||0)+rear(next));}))+1.1;
 const pedestrians=close!=='broadcast'&&motion?.ambient?exteriorPeople(project,motion.phase||'idle',{left:20-depth('W'),right:52+depth('E'),top:20-depth('N'),bottom:40+depth('S')},figureScale):{far:'',near:''};
 const crowdMotion='';
 const art=`assets/sites/${map.art}-${evening&&map.night?'evening':'day'}.webp?v=1.74.0`,cy=map.origin[1]*py;
 // Frame the actual layout, not the entire maximum plot. Zoom moves map,
 // stadium and people together, preserving their relative proportions.
 const fw=stadiumFrame.right-stadiumFrame.left,fh=stadiumFrame.bottom-stadiumFrame.top,cx=(stadiumFrame.left+stadiumFrame.right)/2,fy=(stadiumFrame.top+stadiumFrame.bottom)/2;
 const fitted=`${(stadiumFrame.left-9).toFixed(1)} ${(stadiumFrame.top-9).toFixed(1)} ${(fw+18).toFixed(1)} ${(fh+18).toFixed(1)}`;
 const menuWidth=Math.max(fw*1.12,fw+18);
 const backgroundTop=pilot?pilot.box[1]:map.background?Math.max(map.background[5],map.background[5]+map.background[1]*ART_WIDTH)*px:0;
 const backgroundBottom=pilot?pilot.box[1]+pilot.box[3]:map.background?(map.background[5]+map.background[3]*ART_HEIGHT+Math.min(0,map.background[1]*ART_WIDTH))*px:SCENE_HEIGHT;
 // Portrait title crops stay inside the painted city, even for large grounds.
 const mobileWidth=Math.min(menuWidth,(backgroundBottom-backgroundTop)*830/1895),mobileHeight=mobileWidth*1895/830;
 const mobileTop=Math.min(backgroundBottom-mobileHeight,Math.max(backgroundTop,fy-mobileHeight*.70));
 const mobileLeft=Math.max(0,Math.min(SCENE_WIDTH-mobileWidth,cx-mobileWidth/2));
 const designerWidth=Math.max(fw*1.15,fw+18,(fh+20)*1.28),designerHeight=designerWidth/1.28;
 const designerFrame=`${(cx-designerWidth/2).toFixed(1)} ${(fy-designerHeight/2).toFixed(1)} ${designerWidth.toFixed(1)} ${designerHeight.toFixed(1)}`;
 const venueMatchFrame=`${(cx-fw*.67).toFixed(1)} ${(fy-fh*.66).toFixed(1)} ${(fw*1.34).toFixed(1)} ${(fh*1.32).toFixed(1)}`;
 const viewBox=club?.venueStyle==='old-wembley'&&close==='match'?venueMatchFrame:close==='designer'?designerFrame:close==='menu-mobile'?`${mobileLeft.toFixed(1)} ${mobileTop.toFixed(1)} ${mobileWidth.toFixed(1)} ${mobileHeight.toFixed(1)}`:close==='menu'?`${(cx-menuWidth/2).toFixed(1)} ${(fy-menuWidth*.40).toFixed(1)} ${menuWidth.toFixed(1)} ${(menuWidth*1069/1400).toFixed(1)}`:close?fitted:`${(cx-450).toFixed(1)} ${(fy-400).toFixed(1)} 900 900`;
 const backgroundTransform=map.background?`transform="matrix(${map.background.map((v,i)=>i>=4?v*px:v).join(' ')})"`:'';

 // Ground exists only beneath the current modules and the narrow pitch surround.
 // No maximum-plot polygon is painted over the city image.
 const groundColour=evening?'#676a6a':'#b6b09c';
 const ground=[rect(20,20,52,40,0,groundColour)];
 const rearDepth=cfg=>({compact:0,concourse:1.2,amenities:2,hospitality:2.6}[cfg?.rear]||0);
 for(const section of SECTIONS){
  const cfg=model.sections[section.id],spec=groundsStand(cfg.stand),job=works.find(x=>x.sections[section.id]),future=job?.sections[section.id],next=groundsStand(future?.stand);
  if(!spec&&!job)continue;
  const d=job?Math.max(spec?.depth||2,next?.depth||2)+Math.max(rearDepth(cfg),rearDepth(future)):(spec.depth+(cfg.stand==='grass'?0:rearDepth(cfg)));
  const segments=section.corner?16:1;
  for(let i=0;i<segments;i++){const a=section.bays*i/segments,b=section.bays*(i+1)/segments;
   ground.push(face(section,[[a,0,0],[b,0,0],[b,d,0],[a,d,0]],groundColour,`data-ground-section="${section.id}"`));
  }
 }
 const access=pilot?.assetStem?.startsWith('scotland-')?stadiumAccess(model,works,pilot.reserve):[];
 const accessArt=access.map(p=>rect(p.x,p.y,p.x+p.w,p.y+p.d,0,evening?'#777c72':'#b5b5a6',`data-stadium-access="${p.id}"`)).join('');
 const stadiumGround=`<g data-stadium-ground="current-layout">${accessArt}${ground.join('')}</g>`;
 const careerFrame=close==='career'?`data-career-frame="${cx} ${fy} ${fw} ${fh} ${backgroundTop} ${backgroundBottom}"`:'';

 let clockBadge='';
 if(club?.clockSide){const sec=SECTIONS.find(s=>s.side===club.clockSide&&s.i===1),sp=groundsStand(model.sections[sec.id].stand),q=project(world(sec,sec.bays,sp.partialFrontV*.6-.05,sp.wallH+1.15)),r=zStep*1.2;
  clockBadge=`<g aria-label="Clock End clock"><circle cx="${q.x}" cy="${q.y}" r="${r}" fill="#eee9db" stroke="#303a3e" stroke-width="${r*.13}"/><path d="M${q.x},${q.y-r*.66}L${q.x},${q.y}L${q.x+r*.48},${q.y+r*.08}" stroke="#303a3e" stroke-width="${r*.1}" fill="none"/></g>`;
 }
 if(close==='broadcast'){
  const points=[[22,21],[50,21],[22,39],[50,39]].map(([x,y])=>{
   const q=pitchProject(at(x,y,.09));return [q.x,q.y];
  });
  const limits=[0,1].map(k=>points.map(p=>p[k]));
  const width=Math.max(...limits[0])-Math.min(...limits[0]),pad=width*.24;
  const box=[Math.min(...limits[0])-pad,Math.min(...limits[1])-pad,width+2*pad,Math.max(...limits[1])-Math.min(...limits[1])+2*pad];
  // Place nets on the field plane, behind the camera-side stands.
  for(const x of [22,50]){
   const back=x+(x===22?-.75:.75);
   const q=(u,v,z)=>pitchPoint(u,v,z);
   for(let i=0;i<=8;i++){
    const y=28.5+i*3/8;
    field.push(path([q(x,y,.75),q(back,y,.68),q(back,y,0)],'#dce8dc',.42));
   }
   for(const z of [.05,.35,.68])field.push(path([q(back,28.5,z),q(back,31.5,z)],'#dce8dc',.46));
   field.push(path([q(x,28.5,0),q(x,28.5,.75),q(x,31.5,.75),q(x,31.5,0)],'#ffffff',1.9));
  }
  const raster=[cx-fw*.53,fy-fh*.53,fw*1.06,fh*1.06];
  // Same projection for both cameras. The outside roof sits ABOVE the
  // moving shirts. The inside view looks over a roofless, low seating rake.
  const sheet=(body,width=1500)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round(width*raster[3]/raster[2])}" viewBox="${raster.join(' ')}" preserveAspectRatio="none">${body}</svg>`;
  const svg=sheet(stadiumGround+far+field.join(''));
  const foreground=sheet(near,960);
  nearLayers=Object.fromEntries(Object.keys(nearLayers).map(k=>[k,[]]));
  cutaway=true;
  const seating=sheet(layer(true));
  cutaway=false;
  const wide=[cx,fy,Math.max(fw*1.09,width*1.55),Math.max(fh*1.09,width)];
  const district=pilot?['back','front'].map(layer=>({markup:surroundingsLayer(pilot,layer,evening),box:pilot.box})):[];
  return {points,box,raster,svg,wide,district,foreground,seating};
 }
 return `<svg ${pilot?`data-fixed-surroundings="${club.id}"`:""} data-title-frame="${cx} ${fy} ${stadiumFrame.left} ${stadiumFrame.top} ${fw} ${fh}" data-scene-phase="${motion?.phase||'idle'}" xmlns="http://www.w3.org/2000/svg" ${careerFrame} class="${close==='menu'?'desktop-scene':close==='menu-mobile'?'mobile-scene':''} ${motion?.scoringTeam===0?'goal-scene':''} ${motion?'crowd-motion':''}" viewBox="${viewBox}" preserveAspectRatio="${close&&close!=='menu'&&close!=='menu-mobile'?'xMidYMid meet':'xMidYMid slice'}" role="img" aria-label="${safe(club?.ground||'Clubline ground')}, ${safe(model.name)}, ${evening?'evening':'day'}">${preview?'':pilot?surroundingsLayer(pilot,'back',evening):`<image ${backgroundTransform} href="${art}" x="0" y="0" width="${SCENE_WIDTH}" height="${SCENE_HEIGHT.toFixed(1)}" preserveAspectRatio="none" ${evening&&!map.night?'style="filter:brightness(.60) saturate(.9)"':''}/>`}${preview?'':stadiumGround}${pedestrians.far}<g data-stadium-layer="far">${far}</g>${preview&&preview!=='bowl'?'':field.join('')}${athletes}${eventArt}<g data-stadium-layer="near">${near}</g>${venueFront}${clockBadge}${preview?'':lights}${pedestrians.near}${crowdMotion}${preview||!pilot?'':surroundingsLayer(pilot,'front',evening)}${targets}</svg>`;
}
