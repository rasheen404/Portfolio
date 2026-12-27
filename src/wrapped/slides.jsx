import { Ai, Board, Built, Hard, Intro, Merges, Month, Next, Pass, Quiz, Shape, Skills, Stack, Streak, Total } from './scenes.jsx';
import { months, year } from './story.js';

/** Running order. `ms` is reading time; screens without it wait for the viewer. */
export const slides = [
  { id: 'intro', label: `Rasheen Wrapped ${year}`, Scene: Intro },
  { id: 'total', label: 'Commits this year', Scene: Total, ms: 7000 },
  { id: 'quiz', label: 'Guess the busiest month', Scene: Quiz },
  { id: 'shape', label: 'The shape of the year', Scene: Shape, ms: 7000 },
  ...months.map((month) => ({ id: month.id, label: month.name, Scene: Month, month, ms: month.shipped ? 7000 : 5000 })),
  { id: 'board', label: 'Every month at a glance', Scene: Board, ms: 10000 },
  { id: 'streak', label: 'Longest streak', Scene: Streak, ms: 7000 },
  { id: 'merges', label: 'Pull and merge requests', Scene: Merges, ms: 7000 },
  { id: 'stack', label: 'Tech stack', Scene: Stack, ms: 8000 },
  { id: 'built', label: 'What I built', Scene: Built, ms: 8000 },
  { id: 'hard', label: 'The hard parts', Scene: Hard, ms: 8000 },
  { id: 'skills', label: 'Skills unlocked', Scene: Skills, ms: 5500 },
  { id: 'ai', label: 'AI journey', Scene: Ai, ms: 6500 },
  { id: 'next', label: `${year + 1}`, Scene: Next, ms: 5500 },
  { id: 'pass', label: `Thank you, ${year}`, Scene: Pass },
];

/** The ten pages of the LinkedIn PDF. */
export const carousel = ['intro', 'total', 'board', 'streak', 'stack', 'built', 'hard', 'skills', 'ai', 'pass'];
