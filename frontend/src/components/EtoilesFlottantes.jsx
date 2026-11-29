// Étoiles de zellige qui flottent doucement dans l'arrière-plan (décoratif)
const ETOILES = [
  { x: "6%", y: "14%", t: 46, d: "0s", c: "safran" },
  { x: "44%", y: "8%", t: 28, d: "-3s", c: "clair" },
  { x: "52%", y: "58%", t: 60, d: "-6s", c: "clair" },
  { x: "30%", y: "78%", t: 34, d: "-2s", c: "safran" },
  { x: "88%", y: "10%", t: 38, d: "-5s", c: "safran" },
];

export default function EtoilesFlottantes() {
  return (
    <div className="etoiles" aria-hidden="true">
      {ETOILES.map((e, i) => (
        <svg key={i} viewBox="0 0 64 64" className={`etoile etoile-${e.c}`} style={{ left: e.x, top: e.y, width: e.t, height: e.t, animationDelay: e.d }}>
          <polygon points="32,4 36.8,20.5 51.8,12.2 43.5,27.2 60,32 43.5,36.8 51.8,51.8 36.8,43.5 32,60 27.2,43.5 12.2,51.8 20.5,36.8 4,32 20.5,27.2 12.2,12.2 27.2,20.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}
