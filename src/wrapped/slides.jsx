import { Intro, Log, Month, Next, Pass, Quiz } from './scenes.jsx';
import { months, year } from './story.js';

const month = (m) => ({ id: m.id, label: m.name, Scene: Month, month: m, ms: 6000 });

/** Running order. `ms` is reading time; screens without it wait for the viewer. */
export const slides = [
  { id: 'intro', label: `Rasheen Wrapped ${year}`, Scene: Intro },
  ...months.slice(0, 7).map(month),
  { id: 'quiz', label: 'Guess the destination', Scene: Quiz },
  ...months.slice(7).map(month),
  { id: 'log', label: 'The log book', Scene: Log, ms: 6500 },
  { id: 'next', label: `${year + 1}`, Scene: Next, ms: 5500 },
  { id: 'pass', label: `Thank you, ${year}`, Scene: Pass },
];

/** The pages of the LinkedIn PDF. */
export const carousel = ['intro', ...months.map((m) => m.id), 'pass'];
