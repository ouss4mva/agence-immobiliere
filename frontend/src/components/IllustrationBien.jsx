// Illustrations de biens (SVG) : s'affichent quand un bien n'a pas encore de photo,
// ou quand sa photo ne se charge pas. Chaque type de bien a sa scène, et la graine
// (identifiant du bien) change l'heure de la journée et les détails.

const PALETTES = [
  { nom: "aube", ciel: "#f6e3b8", bande: "#f1cf8f", soleil: "#e3a23a", loin: "#cfe0d6", milieu: "#9ec4b8", mur: "#f4ebd7", ombre: "#e2d3b2", toit: "#0f4c45", vitre: "#7fb0a3", sol: "#1b6b60", vegetal: "#0f4c45", lumiere: "#f6e3b8" },
  { nom: "jour", ciel: "#dcebe6", bande: "#c7ded7", soleil: "#f4dfb4", loin: "#bbd5cd", milieu: "#8db9ac", mur: "#fbf6ea", ombre: "#e6dcc3", toit: "#0a2b27", vitre: "#6aa496", sol: "#0f4c45", vegetal: "#1b6b60", lumiere: "#fff7e0" },
  { nom: "couchant", ciel: "#f0c27a", bande: "#e8a95a", soleil: "#c9631f", loin: "#e3a867", milieu: "#c98a52", mur: "#f7e6c6", ombre: "#e0c595", toit: "#0a2b27", vitre: "#8a5a2d", sol: "#0a2b27", vegetal: "#173f39", lumiere: "#ffe9a8" },
  { nom: "nuit", ciel: "#1b4a45", bande: "#245a53", soleil: "#f4dfb4", loin: "#2f6b62", milieu: "#1f5a52", mur: "#d9cfb6", ombre: "#b5ab92", toit: "#061c19", vitre: "#f3c25f", sol: "#061c19", vegetal: "#0a2b27", lumiere: "#f3c25f" },
];

// Petit générateur pseudo-aléatoire stable (même graine = même image)
const alea = (graine) => {
  let e = (graine * 9301 + 49297) % 233280;
  return () => { e = (e * 9301 + 49297) % 233280; return e / 233280; };
};

const Palmier = ({ x, y, h = 110, c }) => (
  <g className="anim-palmier" stroke={c} strokeLinecap="round" fill="none">
    <path d={`M${x} ${y}c3-${h * 0.4} 1-${h * 0.8} -5-${h}`} strokeWidth="6" />
    <path d={`M${x - 5} ${y - h}c-22-4-40 6-50 20M${x - 5} ${y - h}c-12-18-34-24-52-16M${x - 5} ${y - h}c12-20 34-24 50-12M${x - 5} ${y - h}c20-6 40 2 50 18`} strokeWidth="5" />
  </g>
);

const Fenetres = ({ x, y, colonnes, lignes, l, h, ecart, p, rnd }) => {
  const cases = [];
  for (let r = 0; r < lignes; r++) {
    for (let c = 0; c < colonnes; c++) {
      const allumee = p.nom === "nuit" ? rnd() > 0.35 : rnd() > 0.72;
      cases.push(<rect key={`${r}-${c}`} x={x + c * (l + ecart)} y={y + r * (h + ecart)} width={l} height={h} rx="2" fill={allumee ? p.lumiere : p.vitre} opacity={allumee ? 1 : 0.9} />);
    }
  }
  return <g>{cases}</g>;
};

const SCENES = {
  villa: (p) => (
    <g>
      <rect y="330" width="640" height="150" fill={p.sol} />
      <rect x="120" y="236" width="300" height="130" fill={p.mur} />
      <rect x="120" y="360" width="300" height="8" fill={p.ombre} />
      <rect x="230" y="168" width="290" height="74" fill={p.mur} />
      <rect x="214" y="156" width="322" height="14" fill={p.toit} />
      <rect x="104" y="224" width="332" height="14" fill={p.toit} />
      <rect x="146" y="262" width="150" height="84" fill={p.vitre} />
      <rect x="146" y="262" width="150" height="84" fill={p.lumiere} opacity=".25" />
      <path d="M221 262v84M146 304h150" stroke={p.toit} strokeWidth="3" />
      <rect x="326" y="262" width="70" height="104" fill={p.toit} />
      <rect x="250" y="186" width="230" height="40" fill={p.vitre} />
      <path d="M327 186v40M404 186v40" stroke={p.mur} strokeWidth="4" />
      <rect x="440" y="372" width="170" height="56" rx="8" fill="#5fb0c4" opacity={p.nom === "nuit" ? 0.5 : 0.9} />
      <path d="M452 392q14-8 28 0t28 0 28 0 28 0 28 0M452 410q14-8 28 0t28 0 28 0 28 0" stroke="#fff" strokeOpacity=".55" strokeWidth="3" fill="none" />
      <Palmier x={560} y={372} h={120} c={p.vegetal} />
      <ellipse cx="90" cy="372" rx="44" ry="26" fill={p.vegetal} />
      <ellipse cx="150" cy="380" rx="34" ry="18" fill={p.vegetal} opacity=".85" />
    </g>
  ),
  appartement: (p, rnd) => (
    <g>
      <rect y="400" width="640" height="80" fill={p.sol} />
      <rect x="70" y="190" width="120" height="212" fill={p.milieu} />
      <rect x="470" y="150" width="110" height="252" fill={p.milieu} />
      <Fenetres x={84} y={206} colonnes={3} lignes={6} l={26} h={20} ecart={8} p={p} rnd={rnd} />
      <Fenetres x={484} y={166} colonnes={3} lignes={8} l={24} h={20} ecart={8} p={p} rnd={rnd} />
      <rect x="210" y="70" width="240" height="332" fill={p.mur} />
      <rect x="210" y="70" width="240" height="14" fill={p.toit} />
      <Fenetres x={228} y={104} colonnes={4} lignes={7} l={34} h={28} ecart={12} p={p} rnd={rnd} />
      {[0, 1, 2].map((i) => <rect key={i} x={222} y={150 + i * 80} width="216" height="5" fill={p.ombre} />)}
      <rect x="302" y="352" width="56" height="50" rx="3" fill={p.toit} />
      <rect x="296" y="344" width="68" height="8" fill={p.ombre} />
      <Palmier x={170} y={402} h={90} c={p.vegetal} />
      <ellipse cx="500" cy="404" rx="46" ry="14" fill={p.vegetal} />
    </g>
  ),
  maison: (p) => (
    <g>
      <rect y="350" width="640" height="130" fill={p.sol} />
      <rect x="170" y="230" width="300" height="140" fill={p.mur} />
      <polygon points="150,236 320,130 490,236" fill={p.toit} />
      <rect x="400" y="150" width="28" height="52" fill={p.ombre} />
      <rect x="296" y="290" width="48" height="80" rx="24" ry="4" fill={p.toit} />
      <rect x="198" y="262" width="62" height="56" fill={p.vitre} /><path d="M229 262v56M198 290h62" stroke={p.mur} strokeWidth="3" />
      <rect x="380" y="262" width="62" height="56" fill={p.vitre} /><path d="M411 262v56M380 290h62" stroke={p.mur} strokeWidth="3" />
      <circle cx="320" cy="214" r="12" fill={p.vitre} />
      <path d="M60 372h520" stroke={p.ombre} strokeWidth="4" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={70 + i * 38} y="344" width="8" height="32" rx="2" fill={p.ombre} />)}
      <circle cx="130" cy="342" r="34" fill={p.vegetal} /><circle cx="520" cy="338" r="40" fill={p.vegetal} /><circle cx="560" cy="360" r="26" fill={p.vegetal} opacity=".85" />
    </g>
  ),
  studio: (p, rnd) => (
    <g>
      <rect y="360" width="640" height="120" fill={p.sol} />
      <rect x="150" y="200" width="340" height="170" fill={p.mur} />
      <rect x="138" y="188" width="364" height="16" fill={p.toit} />
      <rect x="180" y="226" width="170" height="110" fill={p.vitre} /><rect x="180" y="226" width="170" height="110" fill={p.lumiere} opacity={p.nom === "nuit" ? 0.7 : 0.2} />
      <path d="M265 226v110" stroke={p.mur} strokeWidth="4" />
      <rect x="388" y="236" width="64" height="134" fill={p.toit} />
      <path d="M150 204l20 24h300l20-24z" fill={rnd() > 0.5 ? "#d8962a" : "#1b6b60"} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${170 + i * 54} 204l-10 24h27z`} fill="#fff" opacity=".35" />)}
      <rect x="120" y="340" width="34" height="30" rx="4" fill="#b5651d" /><circle cx="137" cy="326" r="18" fill={p.vegetal} />
      <rect x="486" y="340" width="34" height="30" rx="4" fill="#b5651d" /><circle cx="503" cy="324" r="20" fill={p.vegetal} />
      <path d="M330 372h-6M310 372h40" stroke={p.ombre} strokeWidth="6" />
    </g>
  ),
  riad: (p) => (
    <g>
      <rect y="0" width="640" height="480" fill={p.mur} opacity=".0" />
      <rect x="40" y="130" width="560" height="350" fill={p.mur} />
      <rect x="40" y="130" width="560" height="22" fill="#0f4c45" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${54 + i * 40} 141l8-8 8 8-8 8z`} fill="#d8962a" />)}
      <path d="M210 480V290c0-52 50-92 110-92s110 40 110 92v190z" fill={p.toit} />
      <path d="M228 480V294c0-42 42-76 92-76s92 34 92 76v186z" fill={p.lumiere} />
      <path d="M244 480V298c0-32 34-58 76-58s76 26 76 58v182z" fill="#d8962a" opacity=".8" />
      {[88, 478].map((x, i) => (<g key={i}><path d={`M${x} 480V320c0-28 22-48 48-48s48 20 48 48v160z`} fill={p.ombre} /><path d={`M${x + 14} 480V326c0-20 14-34 34-34s34 14 34 34v154z`} fill={p.toit} opacity=".85" /></g>))}
      <rect y="440" width="640" height="40" fill="#e9cf9c" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 40} y={i % 2 ? 440 : 460} width="40" height="20" fill="#dcbb80" />)}
      <g transform="translate(320 452)"><ellipse rx="38" ry="9" fill="#5fb0c4" /><path d="M0 0V-22M-10-8q10-22 20 0" stroke="#fff" strokeWidth="3" fill="none" /></g>
      <Palmier x={560} y={150} h={80} c={p.vegetal} />
      <Palmier x={70} y={150} h={70} c={p.vegetal} />
    </g>
  ),
  terrain: (p, rnd) => (
    <g>
      <path d="M0 330q120-50 260-20t230-10 150-10v200H0z" fill={p.milieu} />
      <path d="M0 380q160-40 320-10t320-14v124H0z" fill={p.sol} />
      {Array.from({ length: 9 }, (_, i) => (<g key={i}><rect x={40 + i * 66} y={370 + Math.sin(i) * 4} width="8" height="44" rx="2" fill="#8a5a0b" /></g>))}
      <path d="M44 384h528M44 398h528" stroke="#b9a57a" strokeWidth="3" />
      <rect x="292" y="268" width="8" height="120" fill="#8a5a0b" />
      <rect x="236" y="236" width="120" height="58" rx="6" fill="#d8962a" /><rect x="244" y="244" width="104" height="42" rx="3" fill="none" stroke="#0a2b27" strokeWidth="3" />
      <path d="M262 266h68" stroke="#0a2b27" strokeWidth="6" strokeLinecap="round" />
      {[110, 480, 540].map((x, i) => (<g key={x}><path d={`M${x} 360V${320 - i * 6}`} stroke="#0a2b27" strokeWidth="3" /><path d={`M${x} ${320 - i * 6}l26 8-26 8z`} fill="#d8962a" /></g>))}
      <circle cx="560" cy="300" r="26" fill={p.vegetal} /><rect x="556" y="318" width="8" height="40" fill="#8a5a0b" />
      <circle cx={80 + rnd() * 30} cy="312" r="22" fill={p.vegetal} opacity=".9" />
    </g>
  ),
  commerce: (p) => (
    <g>
      <rect y="408" width="640" height="72" fill="#a9b3ae" /><rect y="408" width="640" height="8" fill="#8a948f" />
      <rect x="110" y="120" width="420" height="292" fill={p.mur} />
      <rect x="110" y="120" width="420" height="22" fill={p.toit} />
      <rect x="150" y="160" width="340" height="52" rx="6" fill={p.toit} /><rect x="162" y="170" width="316" height="32" rx="3" fill="none" stroke="#d8962a" strokeWidth="3" />
      <path d="M140 228h360l16 42H124z" fill="#d8962a" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${140 + i * 45} 228l-4 42h-4z`} fill="#fff" opacity="0" />)}
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${140 + i * 40} 228h20l-2 42h-18z`} fill="#fff" opacity=".4" />)}
      <rect x="140" y="284" width="230" height="118" fill={p.vitre} /><rect x="140" y="284" width="230" height="118" fill={p.lumiere} opacity={p.nom === "nuit" ? 0.8 : 0.25} />
      <path d="M255 284v118" stroke={p.mur} strokeWidth="4" />
      <rect x="394" y="284" width="96" height="128" fill={p.toit} /><rect x="406" y="296" width="72" height="116" fill={p.vitre} opacity=".8" />
      <circle cx="466" cy="356" r="4" fill="#d8962a" />
      <rect x="170" y="364" width="170" height="38" fill={p.ombre} opacity=".6" />
    </g>
  ),
  bureau: (p, rnd) => (
    <g>
      <rect y="410" width="640" height="70" fill={p.sol} />
      <rect x="90" y="250" width="110" height="162" fill={p.milieu} /><rect x="450" y="220" width="100" height="192" fill={p.milieu} />
      <rect x="220" y="44" width="200" height="368" fill={p.vitre} />
      <rect x="220" y="44" width="200" height="368" fill={p.ciel} opacity=".18" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x="220" y={70 + i * 29} width="200" height="3" fill={p.toit} opacity=".5" />)}
      {[1, 2, 3].map((i) => <rect key={i} x={220 + i * 50} y="44" width="3" height="368" fill={p.toit} opacity=".5" />)}
      <Fenetres x={100} y={266} colonnes={3} lignes={5} l={22} h={16} ecart={8} p={p} rnd={rnd} />
      <Fenetres x={462} y={236} colonnes={3} lignes={6} l={20} h={16} ecart={8} p={p} rnd={rnd} />
      <rect x="318" y="14" width="4" height="32" fill={p.toit} /><circle cx="320" cy="14" r="5" fill="#d8962a" />
      <rect x="280" y="360" width="80" height="52" fill={p.toit} /><rect x="288" y="368" width="64" height="44" fill={p.lumiere} opacity=".8" />
      <circle cx="160" cy="418" r="22" fill={p.vegetal} /><circle cx="500" cy="418" r="26" fill={p.vegetal} />
    </g>
  ),
};

const TYPES = { appartement: "appartement", villa: "villa", maison: "maison", studio: "studio", riad: "riad", terrain: "terrain", "local commercial": "commerce", bureau: "bureau" };

export default function IllustrationBien({ type, graine = 1, className = "" }) {
  const scene = TYPES[String(type ?? "").toLowerCase()] ?? "maison";
  const p = PALETTES[Math.abs(graine) % PALETTES.length];
  const rnd = alea(graine + scene.length);
  const soleilX = 90 + Math.floor(rnd() * 440);

  return (
    <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" className={`illustration-bien ${className}`} role="img" aria-label={`Illustration : ${type ?? "bien immobilier"}`}>
      <rect width="640" height="480" fill={p.ciel} />
      <rect y="170" width="640" height="310" fill={p.bande} opacity=".55" />
      <circle cx={soleilX} cy="96" r="64" fill={p.soleil} opacity=".28" className="anim-soleil" />
      <circle cx={soleilX} cy="96" r="38" fill={p.soleil} />
      <g fill="#fff" opacity={p.nom === "nuit" ? 0.1 : 0.6} className="anim-nuage"><ellipse cx="120" cy="70" rx="46" ry="12" /><ellipse cx="150" cy="60" rx="30" ry="12" /></g>
      <path d="M0 300q80-60 170-30t170-20 150 30 150-10v190H0z" fill={p.loin} />
      {SCENES[scene](p, rnd)}
    </svg>
  );
}
