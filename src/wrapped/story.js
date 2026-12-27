/**
 * Everything the Wrapped page says, and the figures derived from activity.js.
 *
 * TO PERSONALISE:
 *   - months[].shipped : one line on what you delivered that month. Shown on the month's
 *                        screen when filled in, hidden when empty.
 *   - goals            : up to four goals for next year, e.g. ['Cloud certification'].
 * Keep client names, internal project names and ticket numbers out of both.
 * After editing, run `npm run wrapped:export` to refresh the PDF and share images.
 */
import { commits, daily, languages, mergeRequests, repositories, through, year } from './activity.js';

const nf = new Intl.NumberFormat('en-US');
export const fmt = (n) => nf.format(n);

export const goals = [];

const flat = daily.flat();
export const activeDays = flat.filter(Boolean).length;
export const trackedDays = flat.length;
export { commits, daily, mergeRequests, repositories, through, year };

const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const throughDate = new Date(`${through}T00:00:00Z`);
export const throughLabel = `${throughDate.getUTCDate()} ${LONG[throughDate.getUTCMonth()]}`;

const december = daily[11].filter(Boolean);
const decemberPace = (december.reduce((a, b) => a + b, 0) / december.length).toFixed(1);

const copy = [
  { title: 'Wheels up.', note: 'The quietest month of the year. The busiest day was the 20th, with 10 commits.', remark: 'Wheels up', shipped: '' },
  { title: '27 days in a row.', note: 'A commit on every day from 2 to 28 February.', remark: '27-day streak', shipped: '' },
  { title: 'Steady cruising.', note: 'At least one commit on 25 days, and never more than 13 in a day.', remark: '25 active days', shipped: '' },
  { title: 'Commit number 500.', note: 'It landed on the 30th. The biggest day was the 6th, with 19 commits.', remark: 'Commit 500', shipped: '' },
  { title: 'Portfolio, version three.', note: 'Merged on 2 May. One Saturday later, 18 commits in a day.', remark: 'Portfolio v3', shipped: '' },
  { title: 'Halfway, at 723.', note: 'A lighter month: 85 commits across 23 days.', remark: 'Halfway, at 723', shipped: '' },
  { title: '13 days without a gap.', note: 'From 3 to 15 July, peaking at 15 commits on the 10th.', remark: '13-day streak', shipped: '' },
  { title: '35 commits in one day.', note: 'Saturday 22 August was the biggest day of the year.', remark: 'Biggest day: 35', shipped: '' },
  { title: 'The busiest month.', note: 'Active on 28 of 30 days. Commit number 1,000 landed on the 1st.', remark: 'Busiest month', shipped: '' },
  { title: 'The 29-day streak lands.', note: 'A commit every day from 8 September to 6 October.', remark: '29-day streak', shipped: '' },
  { title: 'A new portfolio.', note: 'Redesigned and merged on 3 November, in the second-busiest month of the year.', remark: 'New portfolio', shipped: '' },
  { title: `Closing on ${fmt(commits)}.`, note: `Counted through ${throughLabel}, averaging ${decemberPace} commits on every active day.`, remark: 'Final approach', shipped: '' },
];

export const months = copy.map((c, i) => ({
  ...c,
  id: LONG[i].toLowerCase(),
  name: LONG[i],
  short: LONG[i].slice(0, 3),
  commits: daily[i].reduce((a, b) => a + b, 0),
  active: daily[i].filter(Boolean).length,
  days: daily[i],
}));

export const maxMonth = Math.max(...months.map((m) => m.commits));
const minMonth = Math.min(...months.map((m) => m.commits));
/** 0 for the quietest month, 1 for the busiest. Drives type width and stripe thickness. */
export const load = (m) => (m.commits - minMonth) / (maxMonth - minMonth);
export const ranking = [...months].sort((a, b) => b.commits - a.commits);

/** Longest run of consecutive days with a commit, as indexes into the year. */
export const streak = (() => {
  let best = { start: 0, length: 0 };
  let run = 0;
  flat.forEach((n, i) => {
    run = n ? run + 1 : 0;
    if (run > best.length) best = { start: i - run + 1, length: run };
  });
  return best;
})();

const other = 100 - languages.slice(0, 5).reduce((n, l) => n + l.share, 0);
export const stack = [...languages.slice(0, 5), { name: 'Everything else', share: Math.round(other * 10) / 10 }];
export const tools = ['Spring Boot', 'Spring Security', 'Struts\u00a07', 'Oracle', 'Redis', 'Jenkins', 'Docker'];

export const built = [
  { name: 'Airport Management System', text: 'Modules for airport operations, ground handling and contract management.' },
  { name: 'Spring Authorization Server', text: 'OAuth2 and OpenID Connect sign-in, with refresh tokens and role-based access.' },
  { name: 'This portfolio', text: 'Rebuilt in React, with case-study diagrams and a command palette.' },
];

export const challenges = [
  { name: 'Legacy migration', text: 'Moving older modules to Struts 7 while keeping them backward compatible.' },
  { name: 'SQL optimisation', text: 'Reworking the Oracle queries behind backend workflows.' },
  { name: 'Architecture', text: 'One set of REST APIs, serving both web and mobile.' },
];

export const skills = ['Modern Java', 'Spring Boot', 'Security', 'AI'];
export const aiStops = ['AI-assisted development', 'Automation', 'AI agents', 'MCP'];
