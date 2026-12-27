/**
 * The stripes. One path per screen, described by a few points in 0–1 screen space, sampled
 * to a fixed number of points so any path can flow into any other.
 */
import { months } from './story.js';

export const INK = '#1a1038';
export const PAPER = '#f7f4ff';
const C = { cobalt: '#2b3bff', red: '#ff4d24', sun: '#ffc21f', pink: '#ff9fcf', sky: '#8ed2ff', green: '#00704a', violet: '#5b22c9', mint: '#7be3b4', ink: INK, paper: PAPER };

const SAMPLES = 160;

/** Catmull-Rom through the points, resampled evenly by on-screen distance. */
export function sample(points, w, h) {
  const p = points.map(([x, y]) => [x * w, y * h]);
  const at = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  const dense = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < 32; s++) {
      const t = s / 32;
      const f = (k) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      dense.push([f(0), f(1)]);
    }
  }
  dense.push(p[p.length - 1]);

  const dist = [0];
  for (let i = 1; i < dense.length; i++) dist.push(dist[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const out = new Float32Array(SAMPLES * 2);
  let j = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const d = (dist[dist.length - 1] * i) / (SAMPLES - 1);
    while (j < dist.length - 2 && dist[j + 1] < d) j++;
    const t = (d - dist[j]) / (dist[j + 1] - dist[j] || 1);
    out[i * 2] = dense[j][0] + (dense[j + 1][0] - dense[j][0]) * t;
    out[i * 2 + 1] = dense[j][1] + (dense[j + 1][1] - dense[j][1]) * t;
  }
  return out;
}

/** Calls draw(stripeIndex, points) for each stripe, offset sideways from the centre line. */
export function stripes(xy, thickness, count, draw) {
  const w = thickness / count;
  const n = xy.length / 2;
  for (let s = 0; s < count; s++) {
    const off = (s - (count - 1) / 2) * w;
    const line = new Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 2;
      const b = Math.min(n - 1, i + 1) * 2;
      const dx = xy[b] - xy[a];
      const dy = xy[b + 1] - xy[a + 1];
      const len = Math.hypot(dx, dy) || 1;
      line[i] = [xy[i * 2] - (dy / len) * off, xy[i * 2 + 1] + (dx / len) * off];
    }
    draw(s, line, w);
  }
}

/* ---- Paths ---------------------------------------------------------------
   `tall` is used on portrait screens, `wide` on landscape. `size` is the full
   thickness as a fraction of the shorter side. `still` stops the idle drift on
   screens where something is attached to the stripes. */

const maxMonth = Math.max(...months.map((m) => m.commits));
export const chartBox = { left: 0.09, right: 0.91, top: 0.36, bottom: 0.56 };
export const chartPoint = (i) => [
  chartBox.left + ((chartBox.right - chartBox.left) * i) / 11,
  chartBox.bottom - (chartBox.bottom - chartBox.top) * (months[i].commits / maxMonth),
];

/** Where the stripes end: at the plane's tail, and at the plug. */
export const tail = { tall: [0.4, 0.27], wide: [0.7, 0.36] };
export const plug = { tall: [0.16, 0.32], wide: [0.55, 0.5] };

const both = (points) => ({ tall: points, wide: points });

/**
 * The opening loop-the-loop: a true circle, entered and left along curves that relax toward the
 * `end` heading and cross just below it. Sized to the space the title leaves free.
 */
function loop(w, h) {
  const wide = isWide(w, h);
  const free = h - 100 * Math.min(w / 100, h * 0.006); // height above the title, matching --u in wrapped.css
  const r = wide ? Math.min(w * 0.145, h * 0.24) : Math.min(w * 0.31, free / 3.9);
  const [cx, cy] = wide ? [w * 0.79, h * 0.42] : [w * 0.54, r * 1.55];
  const [start, end] = wide ? [0.22 * Math.PI, 0.18 * Math.PI] : [0.2 * Math.PI, 0.03 * Math.PI];

  const circle = Array.from({ length: 25 }, (_, i) => {
    const t = start + (i / 24) * 2 * (Math.PI - start);
    return [r * Math.sin(t), r * Math.cos(t)];
  });
  const tail = [];
  let [x, y] = circle[0];
  let heading = start;
  for (let i = 0; i < 40; i++) {
    heading += (end - heading) * 0.13;
    x -= 0.2 * r * Math.cos(heading);
    y += 0.2 * r * Math.sin(heading);
    tail.push([x, y]);
  }
  const all = [...tail.toReversed(), ...circle, ...tail.map(([a, b]) => [-a, b])];
  return { points: all.map(([a, b]) => [(cx + a) / w, (cy + b) / h]), thickness: r * (wide ? 1.1 : 0.95) };
}

const themes = {
  sky: { bg: C.sky, fg: INK, colors: [C.cobalt, C.paper, C.red, C.sun] },
  pink: { bg: C.pink, fg: INK, colors: [C.red, C.sun, C.paper, C.cobalt] },
  sun: { bg: C.sun, fg: INK, colors: [C.red, C.pink, C.paper, C.cobalt] },
  cobalt: { bg: C.cobalt, fg: PAPER, colors: [C.sky, C.paper, C.pink, C.red] },
  red: { bg: C.red, fg: INK, colors: [C.sun, C.pink, C.paper, C.cobalt] },
  green: { bg: C.green, fg: PAPER, colors: [C.sun, C.paper, C.pink, C.sky] },
  violet: { bg: C.violet, fg: PAPER, colors: [C.sun, C.pink, C.paper, C.sky] },
  mint: { bg: C.mint, fg: INK, colors: [C.cobalt, C.paper, C.red, C.sun] },
  ink: { bg: INK, fg: PAPER, colors: [C.cobalt, C.sky, C.pink, C.sun] },
  paper: { bg: PAPER, fg: INK, colors: [C.cobalt, C.sky, C.pink, C.red] },
};

/** Boards that stand on a level belt of stripes. */
const belt = { size: 0.13, still: true, tall: [[-0.15, 0.5], [0.3, 0.5], [0.7, 0.5], [1.15, 0.5]], wide: [[-0.1, 0.86], [0.3, 0.86], [0.7, 0.86], [1.1, 0.86]] };

export const looks = {
  intro: { theme: 'cobalt', path: loop },
  january: { theme: 'violet', size: 0.36, tall: [[-0.4, 0.44], [0.2, 0.38], [0.7, 0.24], [1.4, 0.2]], wide: [[0.45, 1.3], [0.62, 0.75], [0.84, 0.4], [1.1, -0.3]] },
  february: { theme: 'sun', ...belt },
  march: { theme: 'red', size: 0.4, tall: [[-0.4, 0.2], [0.2, 0.26], [0.7, 0.4], [1.4, 0.42]], wide: [[0.4, -0.3], [0.62, 0.25], [0.8, 0.6], [1.2, 0.85]] },
  april: { theme: 'cobalt', size: 0.13, still: true, tall: [[-0.5, 0.12], [-0.15, 0.2], [0, 0.31], plug.tall], wide: [[0.28, -0.3], [0.4, 0.14], [0.46, 0.44], plug.wide] },
  may: { theme: 'pink', size: 0.4, tall: [[-0.4, 0.14], [0.2, 0.24], [0.7, 0.38], [1.4, 0.4]], wide: [[0.4, 1.3], [0.62, 0.85], [0.85, 0.5], [1.2, 0.05]] },
  june: { theme: 'mint', size: 0.34, tall: [[-0.4, 0.4], [0.2, 0.18], [0.7, 0.42], [1.4, 0.2]], wide: [[0.46, -0.3], [0.66, 0.2], [0.74, 0.66], [1.15, 1.1]] },
  july: { theme: 'paper', size: 0.36, tall: [[-0.4, 0.42], [0.2, 0.36], [0.7, 0.22], [1.4, 0.2]], wide: [[0.45, 1.3], [0.62, 0.75], [0.84, 0.4], [1.1, -0.3]] },
  quiz: { theme: 'pink', size: 0.26, tall: [[-0.3, 1.02], [0.2, 0.96], [0.7, 1], [1.3, 0.88]], wide: [[1.2, 0.1], [0.95, 0.35], [0.88, 0.7], [0.72, 1.2]] },
  august: { theme: 'sky', size: 0.15, still: true, tall: [[-0.5, 0.36], [-0.2, 0.35], [0.1, 0.33], tail.tall], wide: [[0.42, 1.3], [0.475, 0.8], [0.545, 0.53], tail.wide] },
  september: { theme: 'violet', ...belt },
  october: { theme: 'ink', size: 0.36, tall: [[-0.4, 0.1], [0.2, 0.2], [0.65, 0.42], [1.4, 0.36]], wide: [[0.4, -0.3], [0.6, 0.25], [0.85, 0.7], [1.15, 1.3]] },
  november: { theme: 'green', size: 0.34, tall: [[-0.4, 0.46], [0.15, 0.36], [0.7, 0.3], [1.4, 0.12]], wide: [[0.42, 1.3], [0.6, 0.8], [0.82, 0.5], [1.2, 0.3]] },
  december: { theme: 'sun', size: 0.38, tall: [[-0.4, 0.46], [0.2, 0.42], [0.7, 0.28], [1.4, 0.02]], wide: [[0.4, 1.3], [0.62, 0.8], [0.85, 0.45], [1.2, 0.1]] },
  log: { theme: 'ink', size: 0.045, still: true, ...both(months.map((_, i) => chartPoint(i))) },
  next: { theme: 'red', size: 0.42, tall: [[-0.4, 1.04], [0.3, 0.93], [0.8, 0.76], [1.4, 0.4]], wide: [[0.3, 1.3], [0.62, 0.95], [0.86, 0.5], [1.12, -0.3]] },
  pass: { theme: 'cobalt', size: 0.5, tall: [[-0.4, 0.8], [0.25, 0.7], [0.7, 0.53], [1.4, 0.35]], wide: [[-0.15, 0.9], [0.3, 0.68], [0.7, 0.4], [1.15, 0.1]] },
  // The homepage card
  teaser: { theme: 'ink', size: 0.15, tall: [[-0.4, 0.74], [0, 0.68], [0.3, 0.6], [0.5, 0.5]], wide: [[-0.1, 1.15], [0.3, 0.92], [0.55, 0.66], [0.7, 0.46]] },
};

export const themeOf = (id) => themes[looks[id].theme];
export const isWide = (w, h) => w > h;

export function geometry(id, w, h) {
  const look = looks[id];
  if (look.path) {
    const { points, thickness } = look.path(w, h);
    return { xy: sample(points, w, h), thickness, still: false };
  }
  return {
    xy: sample(isWide(w, h) ? look.wide : look.tall, w, h),
    thickness: look.size * Math.min(w, h),
    still: Boolean(look.still),
  };
}
