import {audioState, startTitleMusic, unlockAudio} from './audio.js?v=1.196.0';

const intro = document.querySelector('.studio-intro');
const app = document.getElementById('app');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const prefs = audioState();
const duration = reducedMotion ? 1500 : 3000;
let crowd;
let kick;
let kickTimer;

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
 clearTimeout(kickTimer);
 crowd?.pause();
 kick?.pause();
 const hadFocus = document.activeElement === intro;
 intro.remove();
 app.inert = false;
 if (hadFocus) app.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 if (event?.type === 'click') unlockAudio();
 else if (!event) startTitleMusic();
}

intro.hidden = false;
app.inert = true;
const endTimer = setTimeout(finish, duration);
intro.addEventListener('click', finish, {once:true});
window.addEventListener('pagehide', finish, {once:true});

if (!document.hidden) {
 if (!prefs.ambienceMuted && prefs.ambienceVolume > 0) {
  crowd = cue('./assets/audio/recorded/stadium-bed.mp3?v=1.125.0', prefs.ambienceVolume * .42);
 }
 if (!prefs.effectsMuted && prefs.effectsVolume > 0) {
  kickTimer = setTimeout(() => {
   if (!document.hidden) kick = cue('./assets/audio/recorded/kick.mp3?v=1.125.0', prefs.effectsVolume * .22);
  }, 720);
 }
}
