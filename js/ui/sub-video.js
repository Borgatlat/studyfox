// Silent lesson videos with subtitles (the Manim videos in assets/, made by video/render.py).
// Subtitles are on by default, in the student's language when there's a file for it; the CC button switches.
import { store } from '../store.js';

export const SUB_LANGS = [['en', 'English'], ['es', 'Español'], ['zh', '中文'], ['vi', 'Tiếng Việt'], ['ko', '한국어'], ['ar', 'العربية'], ['hi', 'हिन्दी']];

/** base: path without extension, like "assets/desmos/l01" (expects .mp4, .jpg and .<lang>.vtt). */
export function subtitledVideo(base, label) {
  const v = document.createElement('video');
  Object.assign(v, { controls: true, preload: 'metadata', playsInline: true, muted: true, poster: `${base}.jpg`, src: `${base}.mp4` });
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
