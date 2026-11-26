// The one decorative effect: a still green dither behind the homepage sample question.
// Paper Shaders "Dithering" (paper.design, Apache 2.0), loaded on demand. If it can't load, or the
// visitor prefers reduced motion or data, the panel keeps its flat color.
const SRC = 'https://cdn.jsdelivr.net/npm/@paper-design/shaders@0.0.82/+esm';

const rgb = (s) => (String(s).match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
const hex = (c) => '#' + c.map((v) => ('0' + Math.round(v).toString(16)).slice(-2)).join('');

/** Mount a still dither in `host`, tinted from its parent's background toward `ink`. Returns a cleanup. */
export function dither(host, { ink = 'var(--on-green)', mix = 0.2, shape = 'warp' } = {}) {
  if (!host || navigator.connection?.saveData) return () => {};
  let mount = null, gone = false;
  const probe = document.createElement('span'); probe.style.color = ink; host.appendChild(probe);
  const back = rgb(getComputedStyle(host.parentElement).backgroundColor), front0 = rgb(getComputedStyle(probe).color);
  probe.remove();
  if (back.length < 3 || front0.length < 3) return () => {};
  const front = back.map((v, i) => v + (front0[i] - v) * mix);
  import(/* @vite-ignore */ SRC).then((P) => {
    if (gone || !host.isConnected) return;
    mount = new P.ShaderMount(host, P.ditheringFragmentShader, {
      u_colorBack: P.getShaderColorFromString(hex(back)), u_colorFront: P.getShaderColorFromString(hex(front)),
      u_shape: P.DitheringShapes[shape], u_type: P.DitheringTypes['4x4'], u_pxSize: 2.4,
      u_fit: 0, u_scale: 0.8, u_rotation: 0, u_offsetX: 0.3, u_offsetY: 0, u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0,
    }, undefined, 0, 8000);
  }).catch(() => {});
  return () => { gone = true; try { mount?.dispose(); } catch {} };
}
