// Bandeau décoratif qui défile lentement : une étoile à huit branches sépare chaque mot
function Etoile() {
  return (
    <svg viewBox="0 0 64 64" className="bandeau-etoile" aria-hidden="true">
      <polygon points="32,4 36.8,20.5 51.8,12.2 43.5,27.2 60,32 43.5,36.8 51.8,51.8 36.8,43.5 32,60 27.2,43.5 12.2,51.8 20.5,36.8 4,32 20.5,27.2 12.2,12.2 27.2,20.5" fill="currentColor" />
    </svg>
  );
}

export default function BandeauDefilant({ mots }) {
  if (!mots.length) return null;
  const serie = [...mots, ...mots, ...mots];
  return (
    <div className="bandeau" aria-hidden="true">
      <div className="bandeau-piste">
        {[0, 1].map((copie) => (
          <ul key={copie} className="bandeau-liste">
            {serie.map((mot, i) => (<li key={`${mot}-${i}`}>{mot}<Etoile /></li>))}
          </ul>
        ))}
      </div>
    </div>
  );
}
