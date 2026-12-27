import { geometry, stripes, themeOf } from './ribbon.js';

/** A static drawing of one screen's stripes, for the PDF, share images and the portfolio card. */
export function RibbonSvg({ id, width, height, className }) {
  const { xy, thickness } = geometry(id, width, height);
  const { colors } = themeOf(id);
  const lines = [];
  stripes(xy, thickness, colors.length, (s, line, w) => {
    lines.push(
      <polyline
        key={s}
        points={line.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}
        stroke={colors[s]}
        strokeWidth={w + 0.8}
      />
    );
  });
  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" fill="none" strokeLinejoin="round" aria-hidden="true">
      {lines}
    </svg>
  );
}
