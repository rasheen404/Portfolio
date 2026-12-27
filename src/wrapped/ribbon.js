/**
 * The stripes. One path per screen, described by a few points in 0–1 screen space, sampled
 * to a fixed number of points so any path can flow into any other.
 */
import { load, maxMonth, months } from './story.js';

export const INK = '#1a1038';
export const PAPER = '#f7f4ff';
const C = { cobalt: '#2b3bff', red: '#ff4d24', sun: '#ffc21f', pink: '#ff9fcf', sky: '#8ed2ff', green: '#00704a', ink: INK, paper: PAPER };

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
   thickness as a fraction of the shorter side. */

export const chartBox = { left: 0.09, right: 0.91, top: 0.44, bottom: 0.8 };
export const chartPoint = (i) => [
  chartBox.left + ((chartBox.right - chartBox.left) * i) / 11,
  chartBox.bottom - (chartBox.bottom - chartBox.top) * (months[i].commits / maxMonth),
];
const chart = months.map((_, i) => chartPoint(i));

export const routeStops = {
  tall: [[0.16, 0.86], [0.16, 0.71], [0.16, 0.56], [0.16, 0.41]],
  wide: [[0.14, 0.74], [0.37, 0.67], [0.6, 0.57], [0.83, 0.45]],
};

const both = (points) => ({ tall: points, wide: points });
/** A gentle wave across the screen; neighbouring months swing opposite ways. */
const wave = (y, amp, phase) => Array.from({ length: 15 }, (_, i) => {
  const x = -0.2 + i * 0.1;
  return [x, y + amp * Math.sin(x * 7.5 + phase)];
});
export const monthLine = { tall: 0.45, wide: 0.5 };
const monthPath = (i) => ({ tall: wave(monthLine.tall, 0.016, i * Math.PI), wide: wave(monthLine.wide, 0.022, i * Math.PI) });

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
  ink: { bg: INK, fg: PAPER, colors: [C.cobalt, C.sky, C.pink, C.sun] },
  paper: { bg: PAPER, fg: INK, colors: [C.cobalt, C.sky, C.pink, C.red] },
};

const monthThemes = ['sky', 'pink', 'sun', 'cobalt', 'pink', 'green', 'sky', 'red', 'cobalt', 'sun', 'green', 'sky'];

export const looks = {
  intro: { theme: 'cobalt', path: loop },
  // Runs level behind the counter, then climbs away
  total: { theme: 'red', size: 0.17, tall: [[-0.4, 0.4], [0, 0.4], [0.5, 0.4], [0.86, 0.385], [1.2, 0.28], [1.5, 0.1]], wide: [[-0.2, 0.4], [0.2, 0.4], [0.5, 0.4], [0.68, 0.38], [0.86, 0.22], [1.1, -0.15]] },
  quiz: { theme: 'pink', size: 0.26, tall: [[-0.3, 0.98], [0.2, 0.92], [0.7, 0.96], [1.3, 0.84]], wide: [[1.2, 0.1], [0.95, 0.35], [0.88, 0.7], [0.72, 1.2]] },
  shape: { theme: 'ink', size: 0.045, still: true, ...both(chart) },
  teaser: { theme: 'ink', size: 0.085, ...both(chart) },
  board: { theme: 'ink', size: 0.05, still: true, ...both([[-0.1, 0.975], [0.3, 0.975], [0.7, 0.975], [1.1, 0.975]]) },
  streak: { theme: 'cobalt', size: 0.12, tall: [[-0.2, 0.93], [0.3, 0.96], [0.7, 0.92], [1.2, 0.95]], wide: [[-0.1, 0.93], [0.3, 0.97], [0.7, 0.92], [1.1, 0.97]] },
  merges: { theme: 'sun', size: 0.2, tall: [[-0.3, 1.02], [0.3, 0.95], [0.75, 0.9], [1.3, 0.72]], wide: [[0.6, 1.3], [0.76, 0.92], [0.92, 0.62], [1.2, 0.3]] },
  stack: { theme: 'green', size: 0.18, tall: [[-0.3, 0.9], [0.25, 0.95], [0.7, 0.9], [1.3, 0.97]], wide: [[1.25, 0.1], [0.99, 0.35], [0.9, 0.7], [0.78, 1.25]] },
  built: { theme: 'paper', size: 0.3, tall: [[-0.3, 0.99], [0.2, 0.93], [0.7, 0.98], [1.3, 0.86]], wide: [[1.25, 0], [0.98, 0.25], [0.88, 0.62], [0.74, 1.25]] },
  hard: { theme: 'red', size: 0.3, tall: [[1.35, 0.78], [0.8, 0.92], [0.3, 0.9], [-0.3, 1.02]], wide: [[0.62, 1.25], [0.8, 0.75], [0.92, 0.35], [1.2, -0.05]] },
  skills: { theme: 'sky', size: 0.24, tall: [[-0.3, 0.86], [0.3, 0.92], [0.7, 0.86], [1.3, 0.94]], wide: [[1.25, 0.35], [0.98, 0.5], [0.85, 0.8], [0.66, 1.25]] },
  ai: {
    theme: 'ink', size: 0.07, still: true,
    tall: [[0.16, 1.2], ...routeStops.tall, [0.3, 0.3], [0.75, 0.27], [1.2, 0.18]],
    wide: [[-0.1, 0.77], ...routeStops.wide, [1.1, 0.27]],
  },
  next: { theme: 'pink', size: 0.42, tall: [[-0.4, 1.04], [0.3, 0.93], [0.8, 0.76], [1.4, 0.4]], wide: [[0.3, 1.3], [0.62, 0.95], [0.86, 0.5], [1.12, -0.3]] },
  pass: { theme: 'cobalt', size: 0.5, tall: [[-0.4, 0.8], [0.25, 0.7], [0.7, 0.53], [1.4, 0.35]], wide: [[-0.15, 0.9], [0.3, 0.68], [0.7, 0.4], [1.15, 0.1]] },
};
months.forEach((m, i) => {
  looks[m.id] = { theme: monthThemes[i], byHeight: true, size: 0.055 + 0.125 * load(m), ...monthPath(i) };
});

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
    thickness: look.size * (look.byHeight ? h : Math.min(w, h)),
    still: Boolean(look.still),
  };
}
