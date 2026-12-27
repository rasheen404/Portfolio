import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Icon } from '../components/ui/Icon.jsx';
import { themeOf } from './ribbon.js';
import { slides } from './slides.jsx';
import { activeDays, aiStops, built, challenges, commits, fmt, mergeRequests, months, repositories, skills, streak, throughLabel, year } from './story.js';
import { useStage } from './useStage.js';

const media = (query) => ({
  subscribe: (fn) => {
    const m = window.matchMedia(query);
    m.addEventListener('change', fn);
    return () => m.removeEventListener('change', fn);
  },
  get: () => window.matchMedia(query).matches,
});
const reducedMotion = media('(prefers-reduced-motion: reduce)');
const landscape = media('(orientation: landscape)');
const no = () => false;

// The current screen lives in the URL (#september), so any screen can be linked to.
const hash = {
  subscribe: (fn) => {
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  },
  get: () => window.location.hash.slice(1),
  server: () => '',
};
const show = (i) => {
  const { pathname, search } = window.location;
  window.history.replaceState(null, '', `${pathname}${search}${i ? `#${slides[i].id}` : ''}`);
  window.dispatchEvent(new Event('hashchange'));
};
const clamp = (i) => Math.max(0, Math.min(slides.length - 1, i));

const PDF = `/wrapped/${year}/rasheen-wrapped-${year}.pdf`;
const CARD = `/wrapped/${year}/card.png`;

export default function Wrapped() {
  const id = useSyncExternalStore(hash.subscribe, hash.get, hash.server);
  const index = Math.max(0, slides.findIndex((s) => s.id === id));
  const slide = slides[index];
  const reduced = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, no);
  const wide = useSyncExternalStore(landscape.subscribe, landscape.get, no);

  const [choice, setChoice] = useState(null); // null until the viewer presses play or pause
  const paused = choice ?? reduced;
  const [guess, setGuess] = useState(null);
  const [shared, setShared] = useState('');

  const canvasRef = useRef(null);
  const contentRef = useRef(null);
  const barsRef = useRef(null);
  const press = useRef(null);
  const live = useRef({ id: 'intro', prevId: 'intro', nextId: 'total', drag: 0, elapsed: 0, holding: false });

  const go = useCallback((i) => show(clamp(i)), []);
  const step = useCallback((by) => {
    const now = slides.findIndex((s) => s.id === live.current.id);
    show(clamp(now + by));
  }, []);

  useLayoutEffect(() => {
    const l = live.current;
    Object.assign(l, { id: slide.id, prevId: slides[clamp(index - 1)].id, nextId: slides[clamp(index + 1)].id, ms: slide.ms, elapsed: 0, drag: 0 });
    const bars = barsRef.current.children;
    const fill = (i, v) => (bars[i].firstChild.style.transform = `scaleX(${v})`);
    for (let i = 0; i < bars.length; i++) fill(i, i < index || (i === index && !slide.ms) ? 1 : 0);
    l.onTick = (v) => fill(index, v);
    l.onDone = () => show(clamp(index + 1));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeOf(slide.id).bg);
  }, [index, slide]);

  useLayoutEffect(() => {
    live.current.paused = paused;
  }, [paused]);

  useStage(canvasRef, live);

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === ' ' && !e.target.closest?.('button, a')) {
        e.preventDefault();
        setChoice(!paused);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, step]);

  /* Tap the right side for next, the left for back; hold to pause; swipe to scrub. */
  const place = (dx) => {
    const el = contentRef.current;
    const w = el.offsetWidth;
    el.style.transform = dx ? `translateX(${dx}px)` : '';
    el.style.opacity = dx ? String(Math.max(0, 1 - (Math.abs(dx) / w) * 1.5)) : '';
    live.current.drag = dx / w;
  };
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('button, a, nav')) return;
    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, dx: 0, speed: 0, movedAt: 0, dragging: false };
    live.current.holding = true;
    contentRef.current.style.transition = 'none';
  };
  const onPointerMove = (e) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    const raw = e.clientX - p.x;
    if (!p.dragging) {
      if (Math.abs(raw) < 10 || Math.abs(raw) < Math.abs(e.clientY - p.y)) return;
      p.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const atEdge = (raw > 0 && index === 0) || (raw < 0 && index === slides.length - 1);
    const dx = atEdge ? raw * 0.2 : raw;
    p.speed = (dx - p.dx) / Math.max(1, e.timeStamp - (p.movedAt || p.at));
    p.movedAt = e.timeStamp;
    p.dx = dx;
    place(dx);
  };
  const onPointerEnd = (e) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    live.current.holding = false;
    contentRef.current.style.transition = '';
    const cancelled = e.type === 'pointercancel';
    if (p.dragging) {
      const speed = e.timeStamp - p.movedAt > 50 ? 0 : p.speed;
      const back = Math.sign(speed) === -Math.sign(p.dx) && Math.abs(speed) > 0.2;
      const far = Math.abs(p.dx) > contentRef.current.offsetWidth * 0.3 || Math.abs(speed) > 0.5;
      place(0);
      if (!cancelled && !back && far) step(p.dx < 0 ? 1 : -1);
    } else if (!cancelled && e.timeStamp - p.at < 300) {
      const box = e.currentTarget.getBoundingClientRect();
      step(e.clientX - box.left < box.width * 0.3 ? -1 : 1);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/wrapped/${year}/`;
    try {
      if (navigator.share) return await navigator.share({ title: `Rasheen Wrapped ${year}`, url });
      await navigator.clipboard.writeText(url);
      setShared('Link copied');
    } catch (err) {
      if (err.name !== 'AbortError') setShared(url);
    }
  };

  const theme = themeOf(slide.id);
  const { Scene } = slide;
  const extra = {
    intro: { onStart: () => go(1) },
    quiz: { guess, onGuess: setGuess, onDone: () => go(index + 1) },
    shape: { guess },
    ai: { wide },
    pass: {
      actions: (
        <div className="actions">
          <button type="button" className="cta" onClick={share}>{shared || 'Share'}</button>
          <a className="cta cta--line" href={PDF} download>PDF carousel</a>
          <a className="cta cta--line" href={CARD} download={`rasheen-wrapped-${year}.png`}>Save card</a>
          <button type="button" className="cta cta--line" onClick={() => { setGuess(null); go(0); }}>Replay</button>
        </div>
      ),
    },
  }[slide.id] ?? (slide.month && { month: slide.month, onPick: (m) => go(slides.findIndex((s) => s.id === m)) });

  return (
    <>
      <main
        className="wrapped"
        style={{ '--bg': theme.bg, '--fg': theme.fg }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        aria-roledescription="carousel"
        aria-label={`Rasheen Wrapped ${year}`}
      >
        <canvas ref={canvasRef} className="stage" aria-hidden="true" />

        <section className="content" ref={contentRef} aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}>
          {/* Months share one instance, so the board flips from one count to the next */}
          <Scene key={slide.month ? 'month' : slide.id} {...extra} />
        </section>

        <header className="chrome">
          <div className="progress" ref={barsRef} aria-hidden="true">
            {slides.map((s) => <span key={s.id}><i /></span>)}
          </div>
          <a href="/" className="chrome__home"><Icon name="close" size={18} /> <span>Portfolio</span></a>
          {index > 0 && (
            <div className="chrome__controls">
              <button type="button" className="chrome__arrow" onClick={() => step(-1)} aria-label="Previous"><Icon name="arrowRight" /></button>
              <button type="button" onClick={() => setChoice(!paused)} aria-label={paused ? 'Play' : 'Pause'}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {paused ? <path d="M7 4.5v15l12.5-7.5z" /> : <path d="M6 5h4v14H6zM14 5h4v14h-4z" />}
                </svg>
              </button>
              <button type="button" className="chrome__arrow" onClick={() => step(1)} disabled={index === slides.length - 1} aria-label="Next"><Icon name="arrowRight" /></button>
            </div>
          )}
        </header>
        <p className="sr-only" aria-live={paused ? 'polite' : 'off'}>{`${index + 1} of ${slides.length}: ${slide.label}`}</p>
      </main>

      {/* The whole story as text, for screen readers, search engines and anyone without JavaScript */}
      <section className="sr-only" aria-label="Text version">
        <h2>{year} in text</h2>
        <p>
          {fmt(commits)} commits through {throughLabel} {year}, on {activeDays} active days, across {repositories} repositories.
          {' '}{mergeRequests.opened} pull and merge requests opened, {mergeRequests.merged} merged. Longest streak: {streak.length} days.
        </p>
        <ul>{months.map((m) => <li key={m.id}>{m.name}: {m.commits} commits. {m.title} {m.note} {m.shipped}</li>)}</ul>
        <ul>{[...built, ...challenges].map((b) => <li key={b.name}>{b.name}: {b.text}</li>)}</ul>
        <p>Skills unlocked: {skills.join(', ')}. AI journey: {aiStops.join(', ')}.</p>
      </section>
    </>
  );
}
