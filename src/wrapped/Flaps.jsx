import { useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion.js';

const REEL = ' 0123456789';
const FLIP = 64; // ms per card, the pace of a real departures board

/** One split-flap cell. Turns forward through the reel from whatever it last showed. */
function Flap({ char, order, still }) {
  const ref = useRef(null);
  const shown = useRef(' ');
  // Only the first character is rendered by React; the effect owns the cards after that.
  const [first] = useState(char);

  useLayoutEffect(() => {
    if (still) return;
    const [top, bottom, foldTop, foldBottom] = ref.current.children;
    const put = (el, c) => (el.firstChild.textContent = c);
    const settle = (c) => {
      [top, bottom, foldTop, foldBottom].forEach((el) => put(el, c));
      shown.current = c;
    };
    if (prefersReducedMotion()) return settle(char);
    settle(shown.current);

    let timer;
    const step = () => {
      const from = shown.current;
      if (from === char) return;
      const to = REEL[(REEL.indexOf(from) + 1) % REEL.length];
      put(top, to);
      put(bottom, from);
      put(foldTop, from);
      put(foldBottom, to);
      foldTop.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: FLIP / 2, fill: 'forwards' });
      foldBottom.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { duration: FLIP / 2, delay: FLIP / 2, fill: 'both' });
      shown.current = to;
      timer = setTimeout(step, FLIP);
    };
    timer = setTimeout(step, 180 + order * 70);
    return () => clearTimeout(timer);
  }, [char, order, still]);

  return (
    <span className="flap" ref={ref}>
      <span className="flap__half flap__half--top"><span>{first}</span></span>
      <span className="flap__half flap__half--bottom"><span>{first}</span></span>
      <span className="flap__half flap__half--top flap__fold"><span>{first}</span></span>
      <span className="flap__half flap__half--bottom flap__fold"><span>{first}</span></span>
    </span>
  );
}

export function Flaps({ value, digits, still }) {
  const chars = [...String(value).padStart(digits)];
  return (
    <span className="flaps" role="img" aria-label={value.toLocaleString('en-US')}>
      {chars.map((c, i) => (
        <Flap key={i} char={c} order={i} still={still} />
      ))}
    </span>
  );
}
