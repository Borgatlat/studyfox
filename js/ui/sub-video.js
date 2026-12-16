// Silent lesson videos with subtitles (the Manim videos in assets/, made by video/render.py).
// Subtitles are on by default, in the student's language when there's a file for it; the CC button switches.
import { store } from '../store.js';

export const SUB_LANGS = [['en', 'English'], ['es', 'Español'], ['zh', '中文'], ['vi', 'Tiếng Việt'], ['ko', '한국어'], ['ar', 'العربية'], ['hi', 'हिन्दी']];

/** The same video with its subtitles in a box under the picture, so they never cover the drawing on a phone. The CC menu
 *  still picks the language or turns them off. In full screen the browser draws them over the video as usual. */
export function captionedVideo(base, label) {
  const wrap = document.createElement('div'), v = subtitledVideo(base, label), box = document.createElement('p'), head = document.createElement('b');
  wrap.className = 'cv'; box.className = 'cv-text'; box.dir = 'auto';
  head.className = 'cv-h'; head.textContent = label;
  wrap.append(head, v, box);
  let track = null, full = false;
  const show = () => { const c = track?.activeCues?.[0]; if (c) box.textContent = c.text; };
  const use = (t) => {
    track?.removeEventListener('cuechange', show);
    track = t;
    box.hidden = !t;
    if (!t) return;
    t.mode = full ? 'showing' : 'hidden'; // hidden: cues still fire, but the browser doesn't draw them
    t.addEventListener('cuechange', show);
    show();
  };
  const sync = () => {
    const all = [...v.textTracks], picked = all.find((t) => t.mode === 'showing' && t !== track) || all.find((t) => t.mode !== 'disabled');
    if (picked !== track || (picked && !full && picked.mode === 'showing')) { all.forEach((t) => { if (t !== picked && t.mode !== 'disabled') t.mode = 'disabled'; }); use(picked || null); }
  };
  const setFull = (on) => { full = on; if (track) track.mode = on ? 'showing' : 'hidden'; };
  v.addEventListener('loadedmetadata', sync);
  v.textTracks.addEventListener('change', sync);
  v.addEventListener('fullscreenchange', () => setFull(document.fullscreenElement === v));
  v.addEventListener('webkitbeginfullscreen', () => setFull(true)); // iPhone
  v.addEventListener('webkitendfullscreen', () => setFull(false));
  return wrap;
}

/** base: path without extension, like "assets/desmos/l01" (expects .mp4, .jpg and .<lang>.vtt). */
export function subtitledVideo(base, label) {
  const v = document.createElement('video');
  // Not muted: the SAT Math videos have a voice. The others have no sound track, so they stay silent.
  Object.assign(v, { controls: true, preload: 'metadata', playsInline: true, poster: `${base}.jpg`, src: `${base}.mp4` });
  v.setAttribute('aria-label', label);
  const mine = (store.data().settings.lang || 'en').slice(0, 2);
  const on = SUB_LANGS.some(([c]) => c === mine) ? mine : 'en';
  for (const [code, name] of SUB_LANGS) {
    const t = document.createElement('track');
    Object.assign(t, { kind: 'subtitles', srclang: code, label: name, src: `${base}.${code}.vtt`, default: code === on });
    v.appendChild(t);
  }
  v.addEventListener('loadedmetadata', () => { for (const t of v.textTracks) t.mode = t.language === on ? 'showing' : 'disabled'; }, { once: true });
  return v;
}
