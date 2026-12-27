/**
 * Everything the Wrapped page says. The commit figures come from activity.js.
 *
 * TO PERSONALISE:
 *   - copy  : one headline and one detail per month. The pictures are in art.jsx.
 *   - goals : two to four goals for next year.
 * Keep client names, internal project names and ticket numbers out.
 * After editing, run `npm run wrapped:export` to refresh the PDF and share images.
 */
import { commits, daily, languages, through, year } from './activity.js';

export const goals = [];

export { commits, daily, year };
export const fmt = (n) => new Intl.NumberFormat('en-US').format(n);

const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const copy = [
  { title: 'Learning AI agents.', note: 'The year opened with how agents plan and use tools.' },
  { title: 'Building AI agents.', note: 'Small projects, to put the learning to work.' },
  { title: 'Learning RAG.', note: 'Built a RAG system to see how it works.' },
  { title: 'Learning MCP.', note: 'One standard way to connect a model to tools and data.' },
  { title: 'Portfolio, version three.', note: 'Merged on 2 May.' },
  { title: 'Small projects, with AI.', note: 'Ideas into working code, faster.' },
  { title: 'New certificates.', note: 'More learning, now on paper.' },
  { title: 'Off to Bombay with the team.', note: 'Travelled for onsite work with a client.' },
  { title: 'Legacy migration.', note: 'Moving older modules to Struts 7 at work.' },
  { title: 'Secure sign-in.', note: 'OAuth2 and role-based access at work.' },
  { title: 'POS backend, new portfolio.', note: 'The portfolio was merged on the 3rd. The backend took ten days.' },
  { title: 'Packed for 2027.', note: 'A full year of learning, and more to come.' },
];

export const months = copy.map((c, i) => ({
  ...c,
  id: LONG[i].toLowerCase(),
  name: LONG[i],
  short: LONG[i].slice(0, 3),
  commits: daily[i].reduce((a, b) => a + b, 0),
}));

/** Printed on November's till receipt. */
export const receipt = ['Sign-in and roles', 'Products and pricing', 'Billing and refunds', 'Stock and suppliers', 'Reports'];

export const quiz = {
  question: 'One team, one flight. Where did August take us?',
  options: ['Delhi', 'Bombay', 'Dubai', 'Bengaluru'],
  answer: 'Bombay',
};

const flat = daily.flat();
export const activeDays = flat.filter(Boolean).length;
const end = new Date(`${through}T00:00:00Z`);
export const throughLabel = `${end.getUTCDate()} ${LONG[end.getUTCMonth()]}`;

/** Longest run of consecutive days with a commit. */
export const streak = flat.reduce(({ best, run }, n) => ({ run: n ? run + 1 : 0, best: Math.max(best, n ? run + 1 : 0) }), { best: 0, run: 0 }).best;

export const facts = [
  ['Onsite in', 'Bombay'],
  ['Built', 'AI agents'],
  ['Also built', 'POS backend'],
  ['Learned', 'RAG and MCP'],
  ['Earned', 'Certificates'],
  ['Main language', languages[0].name],
];
