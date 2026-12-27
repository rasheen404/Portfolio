import { useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion.js';

const DIGITS = ' 0123456789';
const LETTERS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const FLIP = 38; // ms per card: a full turn through the alphabet stays under a second

/** One split-flap cell. Turns forward through the reel from whatever it last showed. */
function Flap({ char, order, still }) {
  const ref = useRef(null);
  const shown = useRef(' ');
  // Only the first character is rendered by React; the effect owns the cards after that.
  const [first] = useState(char);

  useLayoutEffect(() => {
    if (still) return;
    const reel = /[A-Z]/.test(char) ? LETTERS : DIGITS;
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
      const to = reel[(reel.indexOf(from) + 1) % reel.length];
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

export function Flaps({ value, label = value, still }) {
  const chars = [...String(value)];
  return (
    <span className="flaps" role="img" aria-label={label}>
      {chars.map((c, i) => (
        <Flap key={i} char={c} order={i} still={still} />
      ))}
    </span>
  );
}
