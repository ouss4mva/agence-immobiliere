import { useId } from "react";

// Scène illustrée : une porte en arche ouvrant sur une médina au soleil couchant,
// bordée de zellige. Dessinée en SVG : aucune image externe à charger.
export default function IllustrationArche({ className = "" }) {
  const id = useId().replace(/:/g, "");
  const arche = "M0 520V235C0 104 88 0 200 0s200 104 200 235v285z";
  return (
    <svg viewBox="0 0 400 520" className={className} role="img" aria-label="Illustration d’une porte en arche ouvrant sur une médina au coucher du soleil">
      <defs>
        <clipPath id={`${id}-arche`}><path d={arche} /></clipPath>
        <pattern id={`${id}-zellige`} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#0f4c45" />
          <path d="M12 1.5l3.5 6 6.5 4.5-6.5 4.5-3.5 6-3.5-6L2 12l6.5-4.5z" fill="#d8962a" />
          <path d="M12 7l3 5-3 5-3-5z" fill="#f4dfb4" />
        </pattern>
        <pattern id={`${id}-carreaux`} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#e9cf9c" />
          <path d="M0 0h20v20H0zM20 20h20v20H20z" fill="#dcbb80" />
        </pattern>
      </defs>

      <g clipPath={`url(#${id}-arche)`}>
        {/* Ciel et soleil */}
        <rect width="400" height="520" fill="#f6e2b8" />
        <rect y="150" width="400" height="370" fill="#f1cf8f" opacity=".55" />
        <circle cx="262" cy="196" r="74" fill="#f0b95a" opacity=".35" className="anim-soleil" />
        <g fill="#fff" opacity=".55" className="anim-nuage"><ellipse cx="90" cy="96" rx="40" ry="10" /><ellipse cx="116" cy="88" rx="26" ry="10" /></g>
        <g fill="#fff" opacity=".4" className="anim-nuage lent"><ellipse cx="300" cy="62" rx="34" ry="9" /><ellipse cx="322" cy="55" rx="22" ry="8" /></g>
        <circle cx="262" cy="196" r="50" fill="#e3a23a" />

        {/* Médina au loin */}
        <g fill="#cfe0d6">
          <rect x="18" y="262" width="64" height="170" />
          <rect x="96" y="236" width="40" height="196" />
          <path d="M96 236l20-34 20 34z" />
          <rect x="150" y="280" width="70" height="152" />
          <path d="M290 330a46 46 0 0 1 92 0z" />
          <rect x="290" y="330" width="92" height="102" />
          <rect x="333" y="288" width="6" height="42" />
        </g>
        <g fill="#9ec4b8">
          <rect x="0" y="318" width="58" height="120" />
          <rect x="70" y="300" width="64" height="138" />
          <rect x="140" y="332" width="84" height="106" />
          <rect x="228" y="306" width="56" height="132" />
          <rect x="296" y="346" width="104" height="92" />
        </g>
        <g fill="#6aa496">
          <path d="M16 354a12 12 0 0 1 24 0v22H16zM88 338a12 12 0 0 1 24 0v22H88zM166 360a12 12 0 0 1 24 0v22h-24zM244 342a12 12 0 0 1 24 0v22h-24zM330 376a12 12 0 0 1 24 0v22h-24z" />
        </g>

        {/* Palmiers */}
        <g stroke="#0f4c45" strokeLinecap="round" fill="none">
          <g className="anim-palmier"><path d="M338 520c4-60 2-110-6-160" strokeWidth="7" />
          <path d="M332 360c-26-4-46 6-58 22M332 360c-14-20-38-28-58-22M332 360c14-22 38-26 56-14M332 360c22-8 44 2 56 20M332 360c0-22 6-36 10-48" strokeWidth="5" />
          </g>
          <g className="anim-palmier lent"><path d="M62 520c-3-48-1-90 6-130" strokeWidth="6" />
          <path d="M68 390c-20-2-36 6-46 18M68 390c-10-16-30-22-46-16M68 390c10-18 30-22 44-12M68 390c18-6 36 2 46 16" strokeWidth="4.5" /></g>
        </g>

        {/* Façade au premier plan */}
        <rect y="392" width="400" height="128" fill="#1b6b60" />
        <rect y="392" width="400" height="26" fill={`url(#${id}-zellige)`} />
        <rect y="418" width="400" height="4" fill="#d8962a" />
        <path d="M124 520V470c0-30 34-52 76-52s76 22 76 52v50z" fill="#0a2b27" />
        <path d="M140 520V472c0-22 26-38 60-38s60 16 60 38v48z" fill="#f4dfb4" />
        <path d="M152 520V474c0-15 20-26 48-26s48 11 48 26v46z" fill="#e3a23a" opacity=".85" />
        <rect y="486" width="400" height="34" fill={`url(#${id}-carreaux)`} opacity=".9" />
        <path d="M124 520h152" stroke="#0a2b27" strokeWidth="3" />
        {/* Lanternes */}
        <g fill="#f4dfb4" className="anim-lanterne">
          <rect x="84" y="436" width="14" height="22" rx="3" />
          <rect x="302" y="436" width="14" height="22" rx="3" />
        </g>
        <g stroke="#d8962a" strokeWidth="2"><path d="M91 424v12M309 424v12" /></g>
      </g>

      {/* Double filet autour de l'arche */}
      <path d={arche} fill="none" stroke="#d8962a" strokeWidth="3" />
    </svg>
  );
}
