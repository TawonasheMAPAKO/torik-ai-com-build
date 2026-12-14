// The Technology page already ships the original Three.js engraving, bundled
// as a single self-contained module. Read just its public export on this static
// page, without booting Next.js or loading a second copy of Three.
async function loadSilk() {
  await import('/_next/static/chunks/3qg2xv6sn-_hy.js');
  const chunk = window.TURBOPACK.find(entry => entry[1] === 23391);
  let start;
  chunk[2]({ s([name, , value]) {
    if (name === 'startGpuSilk') start = value;
  }});
  return start;
}

const silk = document.querySelector('.silk');
const engraving = document.getElementById('engraving');
const motion = document.getElementById('motion');
const pulse = document.getElementById('pulse');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// A still guilloché for the initial paint, reduced motion and devices
// without GPU support. Reuse two paths across the whole engraving.
function drawStill() {
  const loops = [1, -1].map((direction, index) => {
    const points = [];
    for (let i = 0; i < 560; i++) {
      const angle = i * Math.PI / 280;
      const r = 100 + 9 * Math.sin(14 * angle + direction * 0.9);
      points.push((r * Math.cos(angle)).toFixed(2) + ' ' + (r * Math.sin(angle)).toFixed(2));
    }
    return '<path id="loop' + index + '" d="M' + points.join(' ') + 'Z" vector-effect="non-scaling-stroke"/>';
  });
  const rings = [];
  for (let i = 1; i <= 38; i++) {
    for (const n of [0,1]) {
      rings.push('<use href="#loop' + n + '" transform="rotate(' + (n ? i : -i) +
        ') scale(' + i / 8 + ')" opacity="' + .54 * (1 - i / 39) + '"/>');
    }
  }
  engraving.innerHTML = '<defs>' + loops.join('') + '</defs>' + rings.join('');
}
drawStill();

let renderer;
let start;
let visible = false;
let paused = reduced.matches;
let loading = false;
let failed = navigator.connection?.saveData === true;

function stop() {
  renderer?.destroy();
  renderer = null;
  silk.classList.remove('ready');
  pulse.hidden = true;
}

function updateControls() {
  motion.hidden = failed || (reduced.matches && paused);
  motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  motion.querySelector('path').setAttribute('d', paused ? 'M6 4l13 8-13 8z' : 'M8 5v14m8-14v14');
  pulse.hidden = !renderer;
}

function canPlay() {
  return visible && !document.hidden && !paused && !failed;
}

async function refresh() {
  if (!canPlay()) stop();
  updateControls();
  if (!canPlay() || renderer || loading) return;
  loading = true;
  try {
    start ??= await loadSilk();
    if (!canPlay()) return;
    // A disposed WebGPU/WebGL context needs a fresh canvas when resuming.
    const old = document.getElementById('liquid');
    const canvas = old.cloneNode(false);
    old.replaceWith(canvas);
    renderer = await start(canvas, {
      still: false,
      onLost() {
        failed = true;
        stop();
        updateControls();
      }
    });
    if (!renderer) failed = true;
    if (!canPlay()) return stop();
    canvas.dataset.backend = renderer.backend;
    renderer.setLevel(1.55);
    silk.classList.add('ready');
  } catch {
    failed = true;
    stop();
  } finally {
    loading = false;
    updateControls();
  }
}

motion.addEventListener('click', () => {
  paused = !paused;
  refresh();
});
pulse.addEventListener('click', () => renderer?.pulse());
document.getElementById('run').addEventListener('click', () => renderer?.pulse());
reduced.addEventListener('change', () => {
  paused = reduced.matches;
  refresh();
});
document.addEventListener('visibilitychange', refresh);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  refresh();
}).observe(silk);
