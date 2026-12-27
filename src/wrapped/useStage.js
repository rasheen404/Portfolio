import { useEffect } from 'react';
import { allowsRichMotion, prefersReducedMotion } from '../lib/motion.js';
import { geometry, stripes, themeOf } from './ribbon.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const css = (c) => `rgb(${c.map(Math.round).join()})`;
const mix = (a, b, t) => a + (b - a) * t;

/**
 * One animation loop for the whole page: it flows the stripes toward the current screen,
 * and advances the story clock. `live` is a ref of plain values:
 *   id, prevId, nextId : screens to draw toward (neighbours are used while dragging)
 *   drag               : -1…1, how far the viewer has pulled the current screen
 *   ms, elapsed        : reading time and progress (ms undefined = wait for the viewer)
 *   paused, holding    : clock stops
 *   onTick, onDone     : progress callbacks
 */
export function useStage(canvasRef, live) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const instant = prefersReducedMotion();
    const drifts = allowsRichMotion();
    const cache = new Map();
    let w = 0, h = 0, raf = 0, last = 0, time = 0, drift = 0;
    let drawn = instant ? 1 : 0;
    let dirty = true;
    let s = null; // what is on screen: positions, velocities, thickness, colours

    const target = (id) => {
      if (!cache.has(id)) {
        const t = themeOf(id);
        cache.set(id, { ...geometry(id, w, h), bg: rgb(t.bg), colors: t.colors.map(rgb) });
      }
      return cache.get(id);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = box.width;
      h = box.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cache.clear();
      s = null;
    };

    const snapTo = (t) => {
      s = { xy: Float32Array.from(t.xy), v: new Float32Array(t.xy.length), thickness: t.thickness, bg: [...t.bg], colors: t.colors.map((c) => [...c]) };
      dirty = true;
    };

    const flow = (a, b, k, dt) => {
      let energy = 0;
      const n = s.xy.length;
      for (let i = 0; i < n; i++) {
        // The leading end is stiffer, so the stripes whip through instead of sliding as a block.
        const stiff = 150 - 95 * (i / n);
        const to = mix(a.xy[i], b.xy[i], k);
        s.v[i] += ((to - s.xy[i]) * stiff - 2 * Math.sqrt(stiff) * s.v[i]) * dt;
        s.xy[i] += s.v[i] * dt;
        energy = Math.max(energy, Math.abs(s.v[i]), Math.abs(to - s.xy[i]));
      }
      const ease = 1 - Math.exp(-9 * dt);
      const thickness = mix(a.thickness, b.thickness, k);
      energy = Math.max(energy, Math.abs(thickness - s.thickness));
      s.thickness = mix(s.thickness, thickness, ease);
      const blend = (from, x, y) => {
        for (let c = 0; c < 3; c++) {
          const to = mix(x[c], y[c], k);
          energy = Math.max(energy, Math.abs(to - from[c]));
          from[c] = mix(from[c], to, ease);
        }
      };
      blend(s.bg, a.bg, b.bg);
      s.colors.forEach((c, i) => blend(c, a.colors[i], b.colors[i]));
      return energy;
    };

    const draw = () => {
      ctx.fillStyle = css(s.bg);
      ctx.fillRect(0, 0, w, h);
      let xy = s.xy;
      if (drift > 0.01) {
        xy = Float32Array.from(xy);
        const amp = h * 0.009 * drift;
        for (let i = 1; i < xy.length; i += 2) xy[i] += Math.sin(time * 0.9 + i * 0.022) * amp;
      }
      ctx.lineJoin = 'round';
      const eased = 1 - (1 - drawn) ** 3;
      stripes(xy, s.thickness, s.colors.length, (i, line, width) => {
        const n = Math.max(2, Math.ceil(line.length * eased));
        ctx.strokeStyle = css(s.colors[i]);
        ctx.lineWidth = width + 0.8;
        ctx.beginPath();
        for (let p = 0; p < n; p++) ctx.lineTo(line[p][0], line[p][1]);
        ctx.stroke();
      });
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const passed = Math.min(0.5, (now - last) / 1000 || 0.016); // the story clock keeps real time on slow frames
      const dt = Math.min(0.033, passed); // the springs need small steps
      last = now;
      const l = live.current;
      const stopped = l.paused || l.holding;

      const a = target(l.id);
      if (!s) snapTo(a);
      if (instant) {
        if (l.id !== l.drawnId) snapTo(a);
        l.drawnId = l.id;
      } else {
        const b = l.drag < 0 ? target(l.nextId) : l.drag > 0 ? target(l.prevId) : a;
        if (flow(a, b, Math.min(1, Math.abs(l.drag)), dt) > 0.05) dirty = true;
        if (drawn < 1) {
          drawn = Math.min(1, drawn + dt / 1.5);
          dirty = true;
        }
        if (!l.paused) time += dt;
        const wantsDrift = drifts && !a.still ? 1 : 0;
        if (Math.abs(wantsDrift - drift) > 0.001) dirty = true;
        drift = mix(drift, wantsDrift, 1 - Math.exp(-3 * dt));
        if (drift > 0.01 && !l.paused) dirty = true;
      }
      if (dirty) draw();
      dirty = false;

      if (l.ms && !stopped) {
        l.elapsed += passed * 1000;
        l.onTick(Math.min(1, l.elapsed / l.ms));
        if (l.elapsed >= l.ms) {
          l.elapsed = 0;
          l.onDone();
        }
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    raf = requestAnimationFrame(frame);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [canvasRef, live]);
}
