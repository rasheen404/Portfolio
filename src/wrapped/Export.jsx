import { RibbonSvg } from './RibbonSvg.jsx';
import { isWide, themeOf } from './ribbon.js';
import { carousel, slides } from './slides.jsx';

const FORMATS = {
  pdf: { width: 1080, height: 1350, ids: carousel },
  card: { width: 1080, height: 1920, ids: ['pass'] },
  og: { width: 1200, height: 630, ids: ['intro'] },
};

/** Still versions of the screens, captured by scripts/wrapped-export.mjs. */
export function Export({ format }) {
  const { width, height, ids } = FORMATS[format];
  return ids.map((id) => {
    const { Scene, month } = slides.find((s) => s.id === id);
    const { bg, fg } = themeOf(id);
    return (
      <section key={id} className="page" style={{ width, height, '--bg': bg, '--fg': fg }}>
        <RibbonSvg id={id} width={width} height={height} className="stage" />
        <div className="content"><Scene still month={month} wide={isWide(width, height)} /></div>
      </section>
    );
  });
}
