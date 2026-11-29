import Logo from "./Logo";
import ArchePhoto from "./ArchePhoto";
import { PHOTO_CONNEXION } from "../data/photos";
import { IconeCheck } from "./Icones";

// Panneau latéral des pages de connexion et d'inscription
export default function AuthVisuel({ titre, points }) {
  return (
    <aside className="auth-visuel">
      <Logo clair />
      <div className="auth-visuel-texte">
        <h2>{titre}</h2>
        <ul>{points.map((p) => <li key={p}><IconeCheck />{p}</li>)}</ul>
      </div>
      <ArchePhoto src={PHOTO_CONNEXION} className="auth-visuel-arche" />
    </aside>
  );
}
