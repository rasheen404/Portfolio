import { RibbonSvg } from '../wrapped/RibbonSvg.jsx';
import { commits, fmt, ranking, streak, year } from '../wrapped/story.js';
import { Icon } from './ui/Icon';
import './WrappedTeaser.css';

/** The permanent annual recap card. The stripes plot the year's monthly commits. */
export function WrappedTeaser() {
  return (
    <section id="wrapped" className="section wrapped-teaser" aria-labelledby="wrapped-title">
      <div className="container">
        <a className="wrapped-card" href={`/wrapped/${year}/`} data-reveal>
          <RibbonSvg id="teaser" width={1200} height={520} className="wrapped-card__line wrapped-card__line--wide" />
          <RibbonSvg id="shape" width={360} height={480} className="wrapped-card__line wrapped-card__line--tall" />
          <h2 id="wrapped-title" className="wrapped-card__title">My {year}, wrapped</h2>
          <p className="wrapped-card__text">
            {fmt(commits)} commits, {streak.length} days in a row, and one very busy {ranking[0].name}.
          </p>
          <span className="wrapped-card__cta">Play the story <Icon name="arrowRight" size={18} /></span>
        </a>
      </div>
    </section>
  );
}
