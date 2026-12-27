/* Flat illustrations in the livery colours. All decorative: the words carry the meaning. */
const INK = '#1a1038', PAPER = '#f7f4ff', COBALT = '#2b3bff', RED = '#ff4d24', SUN = '#ffc21f', PINK = '#ff9fcf', SKY = '#8ed2ff', GREEN = '#00704a';

export function Plane({ className }) {
  return (
    <svg className={className} viewBox="0 0 240 120" aria-hidden="true">
      <path d="M34 54 14 8h28l38 42z" fill={RED} />
      <path d="M28 66h30L38 88H18z" fill={COBALT} />
      <path d="M18 62c0-12 20-17 44-17h114c30 0 52 12 52 24 0 9-16 13-40 13H62C36 82 18 74 18 62z" fill={PAPER} />
      <path d="M20 68h206c-4 4-10 7-20 9H40c-10-2-17-5-20-9z" fill={RED} />
      <path d="M194 52c14 2 24 7 30 13h-30z" fill={INK} />
      {[76, 92, 108, 124, 140, 156, 172].map((x) => <circle key={x} cx={x} cy="57" r="4" fill={COBALT} />)}
      <path d="M112 68h44l-52 48H82z" fill={SUN} />
    </svg>
  );
}

const cables = [16, 30, 44, 58, 72, 86];
const Tower = ({ x }) => (
  <g stroke={INK} strokeWidth="2">
    {cables.map((d, i) => <path key={d} d={`M${x} ${34 + i * 7}L${x - d} 130M${x} ${34 + i * 7}L${x + d} 130`} strokeWidth="1.4" />)}
    <path d={`M${x} 18v24L${x - 13} 170M${x} 42l13 128`} strokeWidth="7" strokeLinecap="round" fill="none" />
  </g>
);

/** The Bandra–Worli Sea Link and the Gateway of India. */
export function Mumbai() {
  return (
    <svg className="mumbai__city" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <circle cx="292" cy="112" r="78" fill={SUN} />
      <Tower x={196} />
      <Tower x={330} />
      <path d="M90 126h1200v8H90z" fill={INK} />
      <g fill={RED}>
        <path d="M22 86h96v84H22z" />
        <path d="M14 76h14v94H14zM112 76h14v94h-14zM46 66h12v24H46zM82 66h12v24H82z" />
        <path d="M14 76a7 9 0 0 1 14 0zM112 76a7 9 0 0 1 14 0zM46 66a6 9 0 0 1 12 0zM82 66a6 9 0 0 1 12 0z" />
      </g>
      <path d="M54 170v-38c0-10 8-18 16-24 8 6 16 14 16 24v38zM32 170v-26c0-5 3-8 6-11 3 3 6 6 6 11v26zM96 170v-26c0-5 3-8 6-11 3 3 6 6 6 11v26z" fill={INK} />
      <path d="M-900 168h1800v12H-900z" fill={COBALT} />
      <path d="M-900 180h1800v10H-900z" fill={PAPER} />
      <path d="M-900 190h1800v12H-900z" fill={COBALT} />
    </svg>
  );
}

function Robot({ body, cap, label, wink, ...rest }) {
  return (
    <svg viewBox="0 0 120 170" aria-hidden="true" {...rest}>
      <path d="M30 96h60a18 18 0 0 1 18 18v56H12v-56a18 18 0 0 1 18-18z" fill={body} />
      <path d="M50 82h20v18H50z" fill={INK} />
      <rect x="14" y="34" width="92" height="56" rx="20" fill={PAPER} />
      <rect x="24" y="46" width="72" height="32" rx="14" fill={INK} />
      <g className="robot__eyes" fill={SKY}>
        <circle cx="45" cy="62" r="6.5" />
        {wink ? <path d="M67 60h16v5H67z" /> : <circle cx="75" cy="62" r="6.5" />}
      </g>
      <path d="M22 32c2-16 18-24 38-24s36 8 38 24z" fill={cap} />
      <path d="M12 30h96a4 4 0 0 1 0 9H12a4 4 0 0 1 0-9z" fill={INK} />
      <circle cx="60" cy="20" r="5" fill={SUN} stroke={INK} strokeWidth="2" />
      {label && <rect x="22" y="118" width="76" height="26" rx="6" fill={PAPER} />}
      <text x="60" y="137" textAnchor="middle" className="art__label" fontSize="15.5" fill={INK}>{label}</text>
    </svg>
  );
}

export function Crew() {
  return (
    <div className="crew" aria-hidden="true">
      <Robot body={COBALT} cap={RED} label="Search" />
      <Robot body={RED} cap={COBALT} label="Draft" wink />
      <Robot body={GREEN} cap={PINK} label="Ask" />
    </div>
  );
}

const Sheet = ({ fill = PAPER, line = '#cfc8e6', mark }) => (
  <g>
    <rect x="-55" y="-72" width="110" height="144" rx="8" fill={fill} stroke={INK} strokeWidth="3" />
    <path d="M-38-48h50M-38-26h76M-38-8h76M-38 10h76M-38 28h60M-38 46h70" stroke={line} strokeWidth="7" />
    {mark && <path d="M-42-8h84M-42 10h84" stroke={SUN} strokeWidth="15" />}
    {mark && <path d="M-38-8h76M-38 10h62" stroke={INK} strokeWidth="6" />}
  </g>
);

export function Library() {
  return (
    <svg className="art" viewBox="0 0 400 340" aria-hidden="true">
      {[[-28, 78], [-14, 136], [14, 264], [28, 322]].map(([r, x]) => (
        <g key={x} transform={`translate(${x} ${214 + Math.abs(r)}) rotate(${r})`}><Sheet /></g>
      ))}
      <g className="library__page"><g transform="translate(200 172) scale(1.18)"><Sheet mark line="#b9b0d8" /></g></g>
      <g className="library__lens">
        <path d="m268 216 52 56" stroke={INK} strokeWidth="20" strokeLinecap="round" />
        <circle cx="236" cy="180" r="50" fill={SKY} fillOpacity="0.35" stroke={INK} strokeWidth="12" />
      </g>
      <path d="M278 22h96a14 14 0 0 1 14 14v44a14 14 0 0 1-14 14h-58l-26 24V94h-12a14 14 0 0 1-14-14V36a14 14 0 0 1 14-14z" fill={COBALT} stroke={INK} strokeWidth="3" />
      <path d="m304 58 15 15 30-30" fill="none" stroke={PAPER} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** AI plug → MCP adapter → tools. The stripes are the cable. */
export function Adapter() {
  return (
    <svg className="adapter" viewBox="0 0 320 200" aria-hidden="true">
      <path d="M92 74h26v12H92zM92 114h26v12H92z" fill={SUN} />
      <path d="M0 62h24V48h54a16 16 0 0 1 16 16v72a16 16 0 0 1-16 16H24v-14H0z" fill={INK} />
      <text x="58" y="109" textAnchor="middle" className="art__label" fontSize="28" fill={PAPER}>AI</text>
      <g className="adapter__block">
        <path d="M206 40h30M206 100h30M206 160h30" stroke={SUN} strokeWidth="10" />
        <rect x="110" y="18" width="100" height="164" rx="18" fill={PAPER} />
        <path d="M110 70h14v20h-14zM110 110h14v20h-14z" fill={INK} />
        <text x="164" y="109" textAnchor="middle" className="art__label" fontSize="28" fill={INK}>MCP</text>
        {[['Files', PINK, 20], ['Data', SUN, 80], ['Search', RED, 140]].map(([t, c, y]) => (
          <g key={t}>
            <rect x="232" y={y} width="88" height="40" rx="10" fill={c} />
            <text x="276" y={y + 26} textAnchor="middle" className="art__label" fontSize="16" fill={INK}>{t}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function Passport() {
  return (
    <svg className="art" viewBox="0 0 400 340" aria-hidden="true">
      <rect x="14" y="34" width="372" height="276" rx="20" fill={INK} />
      <path d="M36 50h160v244H36a10 10 0 0 1-10-10V60a10 10 0 0 1 10-10z" fill={PAPER} />
      <path d="M204 50h160a10 10 0 0 1 10 10v224a10 10 0 0 1-10 10H204z" fill={PAPER} />
      <path d="M46 256h130M46 272h90M224 256h130M224 272h90" stroke="#cfc8e6" strokeWidth="6" />
      <g className="stamp" style={{ '--d': '350ms' }}>
        <g transform="translate(112 140) rotate(-14)" fill="none" stroke={RED} strokeWidth="6">
          <circle r="64" /><circle r="50" strokeWidth="3" />
          <text textAnchor="middle" y="-6" className="art__label" fontSize="16.5" fill={RED} stroke="none">Certified</text>
          <text textAnchor="middle" y="24" className="art__label" fontSize="26" fill={RED} stroke="none">2026</text>
        </g>
      </g>
      <g className="stamp" style={{ '--d': '620ms' }}>
        <g transform="translate(286 104) rotate(9)" fill="none" stroke={COBALT} strokeWidth="6">
          <rect x="-66" y="-32" width="132" height="64" rx="8" />
          <text textAnchor="middle" y="-3" className="art__label" fontSize="19" fill={COBALT} stroke="none">Learning</text>
          <text textAnchor="middle" y="20" className="art__label" fontSize="19" fill={COBALT} stroke="none">visa</text>
        </g>
      </g>
      <g className="stamp" style={{ '--d': '840ms' }}>
        <g transform="translate(278 198) rotate(-7)" fill="none" stroke={GREEN} strokeWidth="6">
          <path d="M0-46 54 32H-54z" strokeLinejoin="round" />
          <text textAnchor="middle" y="20" className="art__label" fontSize="26" fill={GREEN} stroke="none">AI</text>
        </g>
      </g>
    </svg>
  );
}

export function Browser() {
  return (
    <svg className="art" viewBox="0 0 400 340" aria-hidden="true">
      <rect x="18" y="38" width="364" height="268" rx="20" fill={INK} />
      {[RED, SUN, GREEN].map((c, i) => <circle key={c} cx={46 + i * 22} cy="62" r="7" fill={c} />)}
      <rect x="120" y="52" width="180" height="20" rx="10" fill="#3a2d63" />
      <path d="M30 86h340v196a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12z" fill={PAPER} />
      <g className="browser__type" fill={INK}>
        <rect x="52" y="112" width="150" height="24" rx="5" /><rect x="52" y="144" width="112" height="24" rx="5" />
      </g>
      <path d="M52 188h120M52 204h92" stroke="#b9b0d8" strokeWidth="8" />
      <rect x="52" y="230" width="86" height="34" rx="17" fill={COBALT} />
      <g className="browser__stack">
        {[[PINK, 0], [SKY, 34], [COBALT, 68]].map(([c, y]) => <path key={c} d={`m288 ${120 + y} 62 32-62 32-62-32z`} fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />)}
      </g>
    </svg>
  );
}

const Chip = ({ x, y, w, fill, ink = INK, d, children }) => (
  <g className="pop" style={{ '--d': d }}>
    <g className="idle bob" style={{ '--d': d }}>
      <rect x={x} y={y} width={w} height="42" rx="21" fill={fill} stroke={INK} strokeWidth="3" />
      <text x={x + w / 2} y={y + 28} textAnchor="middle" className="art__label" fontSize="19" fill={ink}>{children}</text>
    </g>
  </g>
);

/** January: a robot with its nose in a book. */
export function Student() {
  return (
    <svg className="art" viewBox="0 0 400 340" aria-hidden="true">
      <g className="lift"><Robot body={RED} cap={SUN} label="" x="110" y="6" width="180" height="255" /></g>
      <g className="lift" style={{ '--d': '120ms' }}>
        <path d="M200 226c-34-22-76-26-118-18v96c42-8 84-4 118 18z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M200 226c34-22 76-26 118-18v96c-42-8-84-4-118 18z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M102 232c26-3 52 0 78 11M102 254c26-3 52 0 78 11M102 276c20-2 40 0 56 6M298 232c-26-3-52 0-78 11M298 254c-26-3-52 0-78 11" fill="none" stroke="#b9b0d8" strokeWidth="6" strokeLinecap="round" />
        <path className="page-turn" d="M200 226c30-20 66-25 104-19v92c-38-6-74-1-104 19z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      </g>
      <Chip x={6} y={62} w={92} fill={SUN} d="420ms">Plan</Chip>
      <Chip x={302} y={36} w={96} fill={PINK} d="540ms">Tools</Chip>
      <Chip x={296} y={126} w={104} fill={SKY} d="680ms">Agents</Chip>
    </svg>
  );
}

/** June: four little apps landing in a grid, with a spark of AI. */
export function Tiles() {
  const tiles = [
    [96, 40, COBALT, <path key="a" d="M26 66V46M48 66V26M70 66V36" stroke={PAPER} strokeWidth="11" strokeLinecap="round" />],
    [208, 40, RED, <path key="b" d="m24 48 16 17 32-35" stroke={PAPER} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />],
    [96, 152, SUN, <path key="c" d="M22 26h52v34H48L34 74V60H22z" fill={INK} />],
    [208, 152, PINK, <path key="d" d="M36 28 18 48l18 20M60 28l18 20-18 20" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />],
  ];
  return (
    <svg className="art" viewBox="66 14 272 264" aria-hidden="true">
      {tiles.map(([x, y, fill, glyph], i) => (
        <g key={fill} className="drop" style={{ '--d': `${[80, 170, 250, 320][i]}ms` }}>
          <g transform={`translate(${x} ${y})`}>
            <rect width="100" height="100" rx="24" fill={fill} stroke={INK} strokeWidth="4" />
            <g transform="translate(2 2)">{glyph}</g>
          </g>
        </g>
      ))}
      <g className="pop" style={{ '--d': '700ms' }}>
        <g className="idle twinkle"><path d="M202 92Q208 140 256 146Q208 152 202 200Q196 152 148 146Q196 140 202 92Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" /></g>
      </g>
    </svg>
  );
}

/** September: crates hop from the old machine to the new one. */
export function Migration() {
  return (
    <svg className="migration" viewBox="0 0 400 190" aria-hidden="true">
      <g className="lift">
        <path d="M22 44h118a10 10 0 0 1 10 10v88a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10V54a10 10 0 0 1 10-10z" fill="#d9cfae" stroke={INK} strokeWidth="4" />
        <rect x="26" y="58" width="110" height="70" rx="8" fill={INK} />
        <path d="M38 76h44M38 92h66M38 108h30" stroke="#5fdc9c" strokeWidth="6" />
        <path d="M46 152h70v18H46zM24 170h114v20H24z" fill="#d9cfae" stroke={INK} strokeWidth="4" />
      </g>
      <g className="lift" style={{ '--d': '120ms' }}>
        <rect x="252" y="62" width="130" height="94" rx="10" fill={INK} />
        <rect x="260" y="70" width="114" height="78" rx="4" fill={SKY} />
        <path d="m296 110 14 14 28-30" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M234 156h166v10a24 24 0 0 1-24 24H258a24 24 0 0 1-24-24z" fill={PAPER} stroke={INK} strokeWidth="4" />
      </g>
      {[SUN, PINK, RED].map((c, i) => (
        <g key={c} className="idle hop" style={{ '--d': `${500 + i * 800}ms` }}>
          <rect x="62" y="6" width="36" height="36" rx="5" fill={c} stroke={INK} strokeWidth="4" />
          <path d="M80 6v36" stroke={INK} strokeWidth="4" />
        </g>
      ))}
    </svg>
  );
}

/** October: the padlock clicks shut over a sign-in card. */
export function Lock() {
  return (
    <svg className="art" viewBox="0 0 400 340" aria-hidden="true">
      <g className="lift">
        <g transform="rotate(-9 130 190)">
          <rect x="14" y="96" width="226" height="146" rx="18" fill={COBALT} stroke={PAPER} strokeWidth="4" />
          <circle cx="62" cy="146" r="24" fill={SKY} /><path d="M26 208c4-26 18-34 36-34s32 8 36 34z" fill={SKY} />
          <path d="M116 138h80M116 160h50" stroke={PAPER} strokeWidth="10" strokeLinecap="round" />
        </g>
      </g>
      <g className="lift" style={{ '--d': '90ms' }}><path className="shackle" d="M206 170v-52a52 52 0 0 1 104 0v52" fill="none" stroke={PAPER} strokeWidth="24" /></g>
      <g className="lift" style={{ '--d': '90ms' }}>
        <rect x="170" y="156" width="176" height="150" rx="26" fill={RED} />
        <path d="M258 206a20 20 0 0 1 11 37l7 33h-36l7-33a20 20 0 0 1 11-37z" fill={INK} />
      </g>
      <g className="pop" style={{ '--d': '820ms' }}>
        <circle cx="346" cy="162" r="34" fill="#5fdc9c" stroke={INK} strokeWidth="5" />
        <path d="m331 163 11 11 20-23" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

const Sticker = ({ x, y, r, d, children }) => (
  <g className="stamp" style={{ '--d': d }}><g transform={`translate(${x} ${y}) rotate(${r})`}>{children}</g></g>
);
const word = (t, size, fill = INK) => <text textAnchor="middle" y={size * 0.35} className="art__label" fontSize={size} fill={fill}>{t}</text>;

/** December: the year, packed. Every sticker is something from an earlier month. */
export function Suitcase() {
  return (
    <svg className="art" viewBox="0 0 400 340" aria-hidden="true">
      <g className="lift">
        <path d="M150 74V40a16 16 0 0 1 16-16h68a16 16 0 0 1 16 16v34" fill="none" stroke={INK} strokeWidth="14" />
        <path d="M84 306h34v18H84zM282 306h34v18h-34z" fill={INK} />
        <rect x="46" y="70" width="308" height="240" rx="30" fill={COBALT} stroke={INK} strokeWidth="6" />
        <path d="M86 73v234M314 73v234" stroke={INK} strokeWidth="6" />
      </g>
      <Sticker x={144} y={128} r={-10} d="380ms"><circle r="40" fill={SUN} stroke={INK} strokeWidth="4" />{word('AI', 34)}</Sticker>
      <Sticker x={248} y={122} r={7} d="500ms"><rect x="-50" y="-27" width="100" height="54" rx="10" fill={PAPER} stroke={INK} strokeWidth="4" />{word('RAG', 30)}</Sticker>
      <Sticker x={140} y={214} r={6} d="600ms"><rect x="-46" y="-27" width="92" height="54" rx="27" fill={PINK} stroke={INK} strokeWidth="4" />{word('MCP', 27)}</Sticker>
      <Sticker x={246} y={200} r={-7} d="690ms"><path d="M-54-30H54v60H-54z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />{word('BOM', 32, PAPER)}</Sticker>
      <Sticker x={196} y={274} r={3} d="770ms"><rect x="-42" y="-21" width="84" height="42" rx="8" fill={SKY} stroke={INK} strokeWidth="4" />{word('POS', 24)}</Sticker>
    </svg>
  );
}
