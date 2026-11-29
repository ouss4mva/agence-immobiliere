import { Link } from "react-router-dom";
import { NOM_AGENCE } from "../config";

// Marque : une arche marocaine + le nom de l'agence
export function MarqueArche({ taille = 30 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill="var(--vert-nuit)" />
      <path d="M16 52V30c0-10 7-18 16-18s16 8 16 18v22z" fill="none" stroke="var(--safran)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M25 52V33c0-5 3-9 7-9s7 4 7 9v19z" fill="var(--safran)" />
    </svg>
  );
}

export default function Logo({ clair = false }) {
  return (
    <Link to="/" className={`logo${clair ? " logo-clair" : ""}`} aria-label={`${NOM_AGENCE}, accueil`}>
      <MarqueArche />
      <span>{NOM_AGENCE}</span>
    </Link>
  );
}
