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
