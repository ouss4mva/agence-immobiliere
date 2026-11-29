import { libelleStatut } from "../utils/labels";

const TON = {
  DISPONIBLE: "ok", CONFIRMEE: "ok", EFFECTUEE: "neutre", TERMINEE: "neutre",
  RESERVE: "attention", LOUE: "info", VENDU: "info", ANNULEE: "danger",
};

export default function BadgeStatut({ statut }) {
  return <span className={`badge-statut ton-${TON[statut] ?? "neutre"}`}>{libelleStatut(statut)}</span>;
}
