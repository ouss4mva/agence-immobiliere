import Logo from "./Logo";
import IllustrationArche from "./IllustrationArche";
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
      <IllustrationArche className="auth-visuel-arche" />
    </aside>
  );
}
