import { Plane } from '../wrapped/art.jsx';
import { RibbonSvg } from '../wrapped/RibbonSvg.jsx';
import { year } from '../wrapped/story.js';
import { Icon } from './ui/Icon';
import './WrappedTeaser.css';

/** The permanent annual recap card. */
export function WrappedTeaser() {
  return (
    <section id="wrapped" className="section wrapped-teaser" aria-labelledby="wrapped-title">
      <div className="container">
        <a className="wrapped-card" href={`/wrapped/${year}/`} data-reveal>
          <RibbonSvg id="teaser" width={1200} height={520} className="wrapped-card__line wrapped-card__line--wide" />
          <RibbonSvg id="teaser" width={360} height={480} className="wrapped-card__line wrapped-card__line--tall" />
          <Plane className="wrapped-card__plane" />
          <h2 id="wrapped-title" className="wrapped-card__title">My {year}, wrapped</h2>
          <p className="wrapped-card__text">Twelve months of AI agents, RAG, MCP and a team trip to Bombay.</p>
          <span className="wrapped-card__cta">Play the story <Icon name="arrowRight" size={18} /></span>
        </a>
      </div>
    </section>
  );
}
