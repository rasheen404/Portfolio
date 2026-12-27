import { useEffect, useRef } from 'react';
import { profile } from '../data/content.js';
import { Adapter, Browser, Crew, Library, Lock, Migration, Mumbai, Passport, Plane, Student, Suitcase, Tiles } from './art.jsx';
import { Flaps } from './Flaps.jsx';
import { chartBox, chartPoint, plug, tail } from './ribbon.js';
import { activeDays, commits, daily, facts, fmt, goals, months, quiz, receipt, streak, throughLabel, year } from './story.js';

const pct = (n) => `${(n * 100).toFixed(2)}%`;
const delay = (ms) => ({ '--d': `${ms}ms` });
const at = ([x, y]) => ({ left: pct(x), top: pct(y) });

export function Intro({ onStart }) {
  return (
    <div className="scene intro">
      <p className="intro__kicker">The annual developer recap</p>
      <h1 className="intro__title">
        <span>Rasheen</span>
        <span>Wrapped</span>
        <span>’{String(year).slice(2)}</span>
      </h1>
      <p className="body">365 days. One evolving engineer.</p>
      <p className="body">Built. Learned. Debugged. Evolved.</p>
      {onStart && <button type="button" className="cta" onClick={onStart}>Play my {year}</button>}
    </div>
  );
}

export function Quiz({ guess, onGuess, onDone }) {
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pick = (name) => {
    onGuess(name);
    timer.current = setTimeout(onDone, 1500);
  };
  return (
    <div className="scene quiz">
      <h2 className="display rise">{quiz.question}</h2>
      <div className="quiz__options rise" style={delay(160)}>
        {quiz.options.map((o) => (
          <button
            key={o}
            type="button"
            className="quiz__option"
            disabled={Boolean(guess)}
            data-state={guess ? (o === quiz.answer ? 'right' : o === guess ? 'wrong' : 'rest') : undefined}
            onClick={() => pick(o)}
          >
            {o}
          </button>
        ))}
      </div>
      <p className="body quiz__result" role="status">
        {guess && (guess === quiz.answer ? 'Spot on.' : `Not quite. It was ${quiz.answer}.`)}
      </p>
    </div>
  );
}

const Receipt = () => (
  <div className="till__printer">
    <div className="till__slot" />
    <div className="till__window">
      <div className="till__paper">
        <b>POS backend</b>
        <ul>{receipt.map((r) => <li key={r}><span>{r}</span><span>1</span></li>)}</ul>
        <p><span>Total</span><span>10 days</span></p>
      </div>
    </div>
  </div>
);

const art = {
  january: Student, february: Crew, march: Library, may: Browser, june: Tiles, july: Passport,
  august: Mumbai, september: Migration, october: Lock, november: Receipt, december: Suitcase,
};

/** One month: a picture, the month on a split-flap board, and what it brought. */
export function Month({ month: m, onPick, wide, still }) {
  const Art = art[m.id];
  const anchored = (spot) => at(wide ? spot.wide : spot.tall);
  return (
    <div className={`scene moment ${m.id}`}>
      {Art && <div key={m.id} className="moment__art" aria-hidden="true"><Art /></div>}
      {m.id === 'april' && <div className="plugged" style={anchored(plug)}><Adapter /></div>}
      {m.id === 'august' && <div className="flying" style={anchored(tail)}><div className="idle glide"><Plane /></div></div>}
      <div className="moment__text">
        <p className="moment__month"><Flaps value={m.short.toUpperCase()} label={m.name} still={still} /></p>
        <div key={m.id}>
          <h2 className="display rise" style={delay(120)}>{m.title}</h2>
          <p className="body rise" style={delay(200)}>{m.note}</p>
        </div>
      </div>
      {onPick && (
        <nav className="months" aria-label="Months">
          {months.map((o) => (
            <button key={o.id} type="button" onClick={() => onPick(o.id)} aria-label={`${o.name}: ${o.title}`} aria-current={o === m ? 'true' : undefined}>
              <span>{o.short[0]}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export function Log() {
  return (
    <div className="scene log">
      <h2 className="display rise">And the log book, for the record.</h2>
      <div className="log__months" aria-hidden="true">
        {months.map((m, i) => (
          <span key={m.name} style={{ left: pct(chartPoint(i)[0]), top: pct(chartBox.bottom) }}>
            <span className="only-tall">{m.short[0]}</span>
            <span className="only-wide">{m.short}</span>
          </span>
        ))}
      </div>
      <dl className="log__facts rise" style={delay(300)}>
        <div><dt>commits</dt><dd>{fmt(commits)}</dd></div>
        <div><dt>active days</dt><dd>{activeDays}</dd></div>
        <div><dt>days in a row</dt><dd>{streak}</dd></div>
      </dl>
      <p className="note">Line: commits per month, through {throughLabel}</p>
    </div>
  );
}

export function Next() {
  return (
    <div className="scene next">
      <h2 className="next__year">{year + 1}</h2>
      <p className="head rise" style={delay(150)}>Next level loading…</p>
      <div className="next__bar" aria-hidden="true"><i /></div>
      {goals.length > 0 && <ul className="next__goals body">{goals.map((g) => <li key={g}>{g}</li>)}</ul>}
    </div>
  );
}

/** The year as a barcode: one slot per day, wider bars on busier days. */
function Barcode() {
  const days = daily.flat();
  return (
    <svg className="pass__code" viewBox={`0 0 ${days.length} 40`} preserveAspectRatio="none" aria-hidden="true">
      {days.map((n, i) => n > 0 && <rect key={i} x={i} y="0" width={Math.min(1, 0.25 + n / 14)} height="40" />)}
    </svg>
  );
}

export function Pass({ actions }) {
  return (
    <div className="scene passes">
      <h2 className="display">Thank you, {year}.</h2>
      <div className="pass">
        <div className="pass__top">
          <p><span>Passenger</span><b>{profile.name}</b></p>
          <p className="pass__route"><b>{year}</b><i aria-hidden="true" /><b>{year + 1}</b></p>
          <dl>
            {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        <div className="pass__stub">
          <Barcode />
          <p>rasheen.netlify.app/wrapped/{year}</p>
        </div>
      </div>
      {actions}
    </div>
  );
}
