import {audioState, startTitleMusic, unlockAudio} from './audio.js?v=1.196.0';

const intro = document.querySelector('.studio-intro');
const app = document.getElementById('app');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const prefs = audioState();
const duration = reducedMotion ? 1500 : 6000;
let crowd;
let frame;
let cheer;
let cheerTimer;

function cue(file, volume) {
 const audio = new Audio(new URL(file, import.meta.url).href);
 audio.volume = volume;
 audio.play().catch(() => {});
 return audio;
}

function finish(event) {
 if (!intro.isConnected) return;
 event?.stopPropagation();
 window.removeEventListener('orientationchange',rotatePitch);
 clearTimeout(endTimer);
 clearTimeout(cheerTimer);
 cancelAnimationFrame(frame);
 crowd?.pause();
 cheer?.pause();
 const hadFocus = document.activeElement === intro;
 intro.remove();
 app.inert = false;
 if (hadFocus) app.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 if (event?.type === 'click') unlockAudio();
 else if (event?.type !== 'pagehide') startTitleMusic();
}

// Draw the grass and chalk once. CSS handles the lights and blackout.
function paintTurf(canvas,w,h){
 const scale=Math.min(1.6,1120/Math.max(w,h));
 const W=canvas.width=Math.round(w*scale),H=canvas.height=Math.round(h*scale);
 const ctx=canvas.getContext('2d',{alpha:false}),r=Math.min(W*.437,H*.43,410*scale);
 const pixels=ctx.createImageData(W,H),data=pixels.data;
 let seed=9198;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const grain=Float32Array.from({length:65536},()=>rand()-.5);
 function noise(x,y,n){
  const a=x/n,b=y/n,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=(i+251*j)&65535;
  return (grain[k]*(1-u)+grain[(k+1)&65535]*u)*(1-v)+(grain[(k+251)&65535]*(1-u)+grain[(k+252)&65535]*u)*v;
 }
 const chalk=Math.max(1.2,r*.008);
 for(let y=0;y<H;y++){
  const dy=y-H/2,band=Math.floor(dy/(r*.63))&1;
  for(let x=0;x<W;x++){
   const dx=x-W/2,d=Math.sqrt(dx*dx+dy*dy),k=(y*W+x)*4;
   const edge=dx*dx/(W*W)+dy*dy/(H*H);
   const light=Math.max(.17,1.16-1.8*edge-.21*Math.min(1,d/r));
   const fleck=rand()-.5;
   const grass=1+fleck*.42+noise(x,y,3)*.32+noise(x,y,16)*.16+noise(x,y,71)*.16;
   const value=light*grass*(band?1.05:.91);
   const line=Math.min(Math.abs(d-r),Math.abs(dy),d-r*.017);
   const paint=Math.max(0,Math.min(1,1.4-line/chalk+fleck*.78))*(.76+fleck*.28);
   data[k]=27*value+paint*193*light;
   data[k+1]=116*value+paint*131*light;
   data[k+2]=59*value+paint*158*light;
   data[k+3]=255;
  }
 }
 ctx.putImageData(pixels,0,0);
}

function redrawPitch(){
 const ground=intro.querySelector('.studio-ground');
 if(!ground||!intro.isConnected)return;
 const canvas=document.createElement('canvas');
 canvas.className='studio-grass';
 try{
  paintTurf(canvas,window.innerWidth||360,window.innerHeight||800);
  ground.querySelector('.studio-grass')?.remove();
  ground.prepend(canvas);
 }catch{ /* Keep the CSS pitch on devices without canvas support. */ }
}
redrawPitch();
window.addEventListener('orientationchange',rotatePitch);
function rotatePitch(){setTimeout(redrawPitch,230)}
intro.hidden = false;
app.inert = true;
// The fade ends on black. Give CSS the final frame before removing the intro.
const endTimer = setTimeout(finish, duration + (reducedMotion ? 0 : 350));
intro.addEventListener('animationend', event => {
 if (event.animationName === 'studio-blackout') finish(event);
});
intro.addEventListener('click', finish, {once:true});
window.addEventListener('pagehide', finish, {once:true});

if (!document.hidden && !prefs.effectsMuted && prefs.effectsVolume > 0) {
 if (!reducedMotion) {
  crowd = cue('./assets/audio/recorded/stadium-bed.mp3?v=1.125.0', 0);
  const start = performance.now();
  function mix(now) {
   const elapsed = now - start;
   const fade = Math.max(0, Math.min(1, (5400 - elapsed) / 900));
   crowd.volume = prefs.effectsVolume * .23 * Math.min(1, elapsed / 1800) * fade;
   if (cheer) cheer.volume = prefs.effectsVolume * .82 * fade;
   if (fade > 0) frame = requestAnimationFrame(mix);
   else { crowd.pause(); cheer?.pause(); }
  }
  frame = requestAnimationFrame(mix);
 }
 cheerTimer = setTimeout(() => {
  if (!document.hidden) cheer = cue('./assets/audio/recorded/studio-cheer.mp3?v=1.196.1', prefs.effectsVolume * .82);
 }, reducedMotion ? 0 : 2050);
}
