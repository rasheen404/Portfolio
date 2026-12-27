import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/content.js';
import { Flaps } from './Flaps.jsx';
import { chartBox, chartPoint, routeStops } from './ribbon.js';
import {
  activeDays, aiStops, built, challenges, commits, daily, fmt, goals, load, mergeRequests, months,
  ranking, repositories, skills, stack, streak, throughLabel, tools, trackedDays, year,
} from './story.js';

const pct = (n) => `${(n * 100).toFixed(2)}%`;
const delay = (ms) => ({ '--d': `${ms}ms` });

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

export function Total({ still }) {
  return (
    <div className="scene total">
      <h2 className="head rise">This year I made</h2>
      <p className="total__count"><Flaps value={commits} digits={4} still={still} /></p>
      <div className="total__rest">
        <p className="head rise" style={delay(120)}>commits.</p>
        <ul className="total__facts rise" style={delay(900)}>
          <li><b>{activeDays}</b> active days out of {trackedDays}</li>
          <li><b>{repositories}</b> repositories</li>
          <li><b>{mergeRequests.opened}</b> pull and merge requests</li>
        </ul>
      </div>
    </div>
  );
}

const options = ['February', 'August', 'September', 'November'];

export function Quiz({ guess, onGuess, onDone }) {
  const answer = ranking[0].name;
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pick = (name) => {
    onGuess(name);
    timer.current = setTimeout(onDone, 1500);
  };
  return (
    <div className="scene quiz">
      <h2 className="display rise">Which month did I commit the most?</h2>
      <div className="quiz__options rise" style={delay(160)}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className="quiz__option"
            disabled={Boolean(guess)}
            data-state={guess ? (o === answer ? 'right' : o === guess ? 'wrong' : 'rest') : undefined}
            onClick={() => pick(o)}
          >
            {o}
          </button>
        ))}
      </div>
      <p className="body quiz__result" role="status">
        {guess && (guess === answer ? 'Spot on.' : `Not quite. It was ${answer}.`)}
      </p>
    </div>
  );
}

const ordinal = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'last'];

export function Shape({ guess }) {
  const [top] = ranking;
  const guessed = guess && guess !== top.name ? ranking.findIndex((m) => m.name === guess) : -1;
  const lowest = ranking[11];
  return (
    <div className="scene shape">
      <h2 className="display rise">{top.name}, with {top.commits}.</h2>
      <p className="body rise" style={delay(120)}>
        {guessed > 0
          ? `You said ${guess}. It came ${ordinal[guessed]}, with ${ranking[guessed].commits}.`
          : `${ranking[1].name} came second with ${ranking[1].commits}, then ${ranking[2].name} with ${ranking[2].commits}.`}
      </p>
      <div className="shape__labels" aria-hidden="true">
        {[top, lowest].map((m) => {
          const [x, y] = chartPoint(months.indexOf(m));
          return <b key={m.id} className={`shape__value ${m === lowest ? 'is-below' : ''}`} style={{ left: pct(x), top: pct(y) }}>{m.commits}</b>;
        })}
        {months.map((m, i) => (
          <span key={m.id} className="shape__month" style={{ left: pct(chartPoint(i)[0]), top: pct(chartBox.bottom) }}>
            <span className="only-tall">{m.short[0]}</span>
            <span className="only-wide">{m.short}</span>
          </span>
        ))}
      </div>
      <p className="note shape__note">Commits per month, GitHub and GitLab combined</p>
    </div>
  );
}

export function Month({ month: m, onPick, still }) {
  return (
    <div className="scene month">
      <h2 key={m.id} className="month__name" style={{ '--wdth': Math.round(72 + 63 * load(m)) }} aria-label={m.name}>
        <span>{m.short}</span>
      </h2>
      <div className="month__foot">
        <div className="month__count">
          <Flaps value={m.commits} digits={3} still={still} />
          <span className="body">commits</span>
        </div>
        <div key={m.id} className="month__copy">
          <p className="head rise">{m.title}</p>
          <p className="body rise" style={delay(70)}>{m.note}</p>
          {m.shipped && <p className="body month__shipped rise" style={delay(120)}>{m.shipped}</p>}
        </div>
      </div>
      {onPick && (
        <nav className="month__nav" aria-label="Months">
          {months.map((o) => (
            <button key={o.id} type="button" onClick={() => onPick(o.id)} aria-label={`${o.name}, ${o.commits} commits`} aria-current={o === m ? 'true' : undefined}>
              <i style={{ transform: `scaleY(${(o.commits / ranking[0].commits).toFixed(3)})` }} />
              <span>{o.short[0]}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export function Board() {
  return (
    <div className="scene board">
      <h2 className="head">What each month brought</h2>
      <table>
        <thead>
          <tr><th scope="col">Month</th><th scope="col">Commits</th><th scope="col">Remarks</th></tr>
        </thead>
        <tbody>
          {months.map((m, i) => (
            <tr key={m.id} className="board__row" style={delay(Math.round(420 * Math.sqrt(i / 11)))}>
              <th scope="row">{m.short}</th>
              <td>{m.commits}</td>
              <td>{m.shipped || m.remark}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const dateOf = (index) => {
  const d = new Date(Date.UTC(year, 0, 1 + index));
  return `${d.getUTCDate()}\u00a0${months[d.getUTCMonth()].name}`;
};
const heat = (n) => (n === 0 ? 0 : n < 4 ? 1 : n < 9 ? 2 : n < 15 ? 3 : 4);
const monthStart = daily.map((_, i) => daily.slice(0, i).reduce((n, d) => n + d.length, 0));

export function Streak() {
  const [hover, setHover] = useState(null);
  const inStreak = (i) => i >= streak.start && i < streak.start + streak.length;
  const point = (e) => {
    const i = e.pointerType === 'mouse' ? e.target.dataset.day : undefined;
    setHover(i === undefined ? null : Number(i));
  };
  return (
    <div className="scene streak">
      <h2 className="display rise">{streak.length} days in a row.</h2>
      <p className="body rise" style={delay(100)}>
        A commit every day from {dateOf(streak.start)} to {dateOf(streak.start + streak.length - 1)}. Weekends too.
      </p>
      <div className="heat" onPointerOver={point} onPointerLeave={() => setHover(null)} role="img" aria-label={`Calendar of the year. ${activeDays} of ${trackedDays} days have at least one commit.`}>
        {daily.map((days, m) => (
          <div key={months[m].id} className="heat__row">
            <span>{months[m].short}</span>
            {days.map((n, d) => {
              const i = monthStart[m] + d;
              return <i key={d} data-day={i} data-heat={heat(n)} className={inStreak(i) ? 'is-streak' : undefined} />;
            })}
          </div>
        ))}
      </div>
      <p className="note heat__note">
        {hover === null ? (
          <><i className="is-streak" data-heat="4" /> The streak <i data-heat="0" /> No commits <i data-heat="1" /><i data-heat="2" /><i data-heat="3" /><i data-heat="4" /> More</>
        ) : (
          `${dateOf(hover)}: ${daily.flat()[hover]} ${daily.flat()[hover] === 1 ? 'commit' : 'commits'}`
        )}
      </p>
    </div>
  );
}

export function Merges() {
  const { opened, merged } = mergeRequests;
  return (
    <div className="scene merges">
      <h2 className="display rise"><span>{opened} requests took off.</span> <span>{merged} landed.</span></h2>
      <p className="body rise" style={delay(100)}>
        {Math.round((merged / opened) * 100)}% of the pull and merge requests I opened this year were merged by {throughLabel}.
      </p>
      <div className="dots" role="img" aria-label={`${merged} of ${opened} requests merged`}>
        {Array.from({ length: opened }, (_, i) => <i key={i} className={i < merged ? undefined : 'is-open'} />)}
      </div>
      <p className="note merges__note">One square per request. Outlined: not merged yet, or closed.</p>
    </div>
  );
}

export function Stack() {
  return (
    <div className="scene stack">
      <h2 className="display rise">Java did the heavy lifting.</h2>
      <ul className="bars">
        {stack.map((l, i) => (
          <li key={l.name}>
            <span>{l.name}</span>
            <b>{Math.round(l.share)}%</b>
            <i style={{ '--w': l.share / stack[0].share, ...delay(i * 50) }} />
          </li>
        ))}
      </ul>
      <p className="body">Built on {tools.slice(0, -1).join(', ')} and {tools.at(-1)}.</p>
      <p className="note">Average language mix of the GitLab repositories I committed to, not lines I wrote.</p>
    </div>
  );
}

function Items({ items }) {
  return (
    <ul className="items">
      {items.map((it, i) => (
        <li key={it.name} className="rise" style={delay(120 + i * 90)}>
          <h3>{it.name}</h3>
          <p className="body">{it.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Built() {
  return (
    <div className="scene built">
      <h2 className="display rise">What I built</h2>
      <Items items={built} />
    </div>
  );
}

export function Hard() {
  return (
    <div className="scene hard">
      <h2 className="display rise">The hard parts</h2>
      <Items items={challenges} />
    </div>
  );
}

export function Skills() {
  return (
    <div className="scene skills">
      <h2 className="head">Skills unlocked</h2>
      <ul>
        {skills.map((s, i) => <li key={s} style={delay(100 + i * 110)}>{s}</li>)}
      </ul>
    </div>
  );
}

export function Ai({ wide }) {
  const stops = wide ? routeStops.wide : routeStops.tall;
  return (
    <div className="scene ai">
      <h2 className="display rise">Then AI joined the route.</h2>
      <ol>
        {aiStops.map((s, i) => (
          <li key={s} style={{ left: pct(stops[i][0]), top: pct(stops[i][1]), ...delay(450 + i * 140) }}><span>{s}</span></li>
        ))}
      </ol>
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
    <svg className="pass__code" viewBox={`0 0 ${days.length} 40`} preserveAspectRatio="none" role="img" aria-label="Barcode drawn from the commits on each day of the year">
      {days.map((n, i) => n > 0 && <rect key={i} x={i} y="0" width={Math.min(1, 0.25 + n / 14)} height="40" />)}
    </svg>
  );
}

export function Pass({ actions }) {
  const facts = [
    ['Commits', fmt(commits)],
    ['Active days', activeDays],
    ['Longest streak', `${streak.length} days`],
    ['Busiest month', ranking[0].name],
    ['Requests merged', mergeRequests.merged],
    ['Main language', stack[0].name],
  ];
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

