import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listerLocations } from "../../api/adminLocationApi";
import { listerVentes } from "../../api/adminVenteApi";
import { changerStatutReservation, listerReservationsAdmin } from "../../api/reservationApi";
import { listerReunionsAdmin } from "../../api/reunionApi";
import Compteur from "../../components/Compteur";
import CarteKpi from "../../components/admin/CarteKpi";
import GraphiqueBarres from "../../components/admin/GraphiqueBarres";
import JaugeObjectif from "../../components/admin/JaugeObjectif";
import BadgeStatut from "../../components/BadgeStatut";
import { IconeBillet, IconeCalendrier, IconeChevronDroite, IconeChevronGauche, IconeCle, IconeRecherche } from "../../components/Icones";
import { debutDuMois, formatDate, formatDateHeure, moisComplet, nomDuMois } from "../../utils/dates";
import { formatMontant } from "../../utils/formatPrix";
import { STATUTS_RESERVATION } from "../../utils/labels";
import { pluriel } from "../../utils/biens";

const PERIODES = [
  { valeur: "30", label: "30 jours", jours: 30 },
  { valeur: "90", label: "3 mois", jours: 90 },
  { valeur: "365", label: "12 mois", jours: 365 },
  { valeur: "tout", label: "Tout", jours: null },
];
const CLE_OBJECTIF = "agence.objectif.mensuel";
const OBJECTIF_DEFAUT = 25000;
const LIGNES_PAR_PAGE = 8;
const JOUR = 86400000;

const lireObjectif = () => {
  try {
    const v = Number(localStorage.getItem(CLE_OBJECTIF));
    return v >= 1000 ? v : OBJECTIF_DEFAUT;
  } catch {
    return OBJECTIF_DEFAUT;
  }
};

// Une réservation rapporte de l'argent si elle n'est pas annulée
const genereDuChiffre = (r) => r.statut === "CONFIRMEE" || r.statut === "TERMINEE";
const compter = (liste, statut) => liste.filter((b) => b.statut === statut).length;

export default function AdminTableauBordPage() {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState("");
  const [periode, setPeriode] = useState("90");
  const [mesure, setMesure] = useState("revenus");
  const [objectif, setObjectif] = useState(lireObjectif);

  // Tableau des réservations
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [tri, setTri] = useState({ colonne: "date_debut", sens: "desc" });
  const [page, setPage] = useState(1);
  const [erreurTableau, setErreurTableau] = useState("");

  useEffect(() => {
    Promise.all([listerLocations(), listerVentes(), listerReservationsAdmin(), listerReunionsAdmin()])
      .then(([locations, ventes, reservations, reunions]) => setDonnees({ locations, ventes, reservations, reunions }))
      .catch(() => setErreur("Impossible de charger les données. Vérifiez que le serveur est lancé."));
  }, []);

  const changerObjectif = (valeur) => {
    setObjectif(valeur);
    try { localStorage.setItem(CLE_OBJECTIF, String(valeur)); } catch { /* objectif gardé pour la session seulement */ }
  };

  const modifierStatut = async (reservation, statut) => {
    setErreurTableau("");
    try {
      const maj = await changerStatutReservation(reservation.id, statut);
      setDonnees((d) => ({ ...d, reservations: d.reservations.map((r) => (r.id === reservation.id ? maj : r)) }));
    } catch {
      setErreurTableau("Changement d’état impossible. Réessayez.");
    }
  };

  const calculs = useMemo(() => {
    if (!donnees) return null;
    const { locations, ventes, reservations, reunions } = donnees;
    const maintenant = new Date();
    const choix = PERIODES.find((p) => p.valeur === periode);

    const dans = (r, debut, fin) => {
      const t = new Date(r.date_debut).getTime();
      return t >= debut && t < fin;
    };
    const fin = maintenant.getTime() + JOUR * 400; // inclut les réservations à venir
    const debut = choix.jours ? maintenant.getTime() - choix.jours * JOUR : 0;
    const debutPrecedent = choix.jours ? debut - choix.jours * JOUR : null;

    const periodeCourante = reservations.filter((r) => dans(r, debut, fin));
    const periodePrecedente = choix.jours ? reservations.filter((r) => dans(r, debutPrecedent, debut)) : [];
    const somme = (liste) => liste.filter(genereDuChiffre).reduce((t, r) => t + Number(r.prix_total), 0);
    const revenus = somme(periodeCourante);
    const revenusAvant = somme(periodePrecedente);
    const nbReservations = periodeCourante.filter((r) => r.statut !== "ANNULEE").length;
    const nbAvant = periodePrecedente.filter((r) => r.statut !== "ANNULEE").length;
    const tauxAnnulation = periodeCourante.length ? (periodeCourante.filter((r) => r.statut === "ANNULEE").length / periodeCourante.length) * 100 : 0;

    const visitesAVenir = reunions
      .filter((v) => v.statut === "CONFIRMEE" && new Date(v.date_heure) >= maintenant)
      .sort((a, b) => new Date(a.date_heure) - new Date(b.date_heure));

    const occupees = locations.filter((b) => b.statut === "LOUE" || b.statut === "RESERVE").length;
    const tauxOccupation = locations.length ? (occupees / locations.length) * 100 : 0;
    const valeurVentes = ventes.filter((b) => b.statut === "DISPONIBLE").reduce((t, b) => t + Number(b.prix), 0);

    // Six derniers mois
    const mois = Array.from({ length: 6 }, (_, i) => {
      const debutMois = debutDuMois(maintenant, i - 5);
      const finMois = debutDuMois(maintenant, i - 4);
      const duMois = reservations.filter((r) => dans(r, debutMois.getTime(), finMois.getTime()));
      return {
        cle: debutMois.toISOString(),
        libelle: nomDuMois(debutMois),
        complet: moisComplet(debutMois),
        courant: i === 5,
        revenus: somme(duMois),
        reservations: duMois.filter((r) => r.statut !== "ANNULEE").length,
      };
    });

    return {
      revenus, revenusAvant, nbReservations, nbAvant, tauxAnnulation, visitesAVenir, tauxOccupation, occupees, valeurVentes,
      mois, revenuDuMois: mois[5].revenus, moisCourant: moisComplet(maintenant), choix,
    };
  }, [donnees, periode]);

  // Tableau : filtre, recherche, tri, pagination
  const lignes = useMemo(() => {
    if (!donnees) return [];
    const q = recherche.trim().toLowerCase();
    const valeur = {
      bien: (r) => r.bien?.titre ?? "",
      client: (r) => (r.user ? `${r.user.nom} ${r.user.prenom}` : ""),
      date_debut: (r) => r.date_debut,
      prix_total: (r) => Number(r.prix_total),
    }[tri.colonne];
    return donnees.reservations
      .filter((r) => !filtreStatut || r.statut === filtreStatut)
      .filter((r) => !q || (r.bien?.titre ?? "").toLowerCase().includes(q) || `${r.user?.prenom ?? ""} ${r.user?.nom ?? ""}`.toLowerCase().includes(q) || (r.user?.email ?? "").toLowerCase().includes(q))
      .sort((a, b) => {
        const x = valeur(a);
        const y = valeur(b);
        const ordre = typeof x === "number" ? x - y : String(x).localeCompare(String(y), "fr");
        return tri.sens === "asc" ? ordre : -ordre;
      });
  }, [donnees, recherche, filtreStatut, tri]);

  const nbPages = Math.max(1, Math.ceil(lignes.length / LIGNES_PAR_PAGE));
  const pageAffichee = Math.min(page, nbPages);
  const visibles = lignes.slice((pageAffichee - 1) * LIGNES_PAR_PAGE, pageAffichee * LIGNES_PAR_PAGE);

  const trierPar = (colonne) => {
    setTri((t) => (t.colonne === colonne ? { colonne, sens: t.sens === "asc" ? "desc" : "asc" } : { colonne, sens: colonne === "bien" || colonne === "client" ? "asc" : "desc" }));
    setPage(1);
  };
  const enteteTri = (colonne, libelle, classe = "") => (
    <th className={classe} aria-sort={tri.colonne === colonne ? (tri.sens === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className="tri-bouton" onClick={() => trierPar(colonne)}>
        {libelle}
        <span className="tri-fleche" aria-hidden="true">{tri.colonne === colonne ? (tri.sens === "asc" ? "▲" : "▼") : ""}</span>
      </button>
    </th>
  );

  if (erreur) return <main className="container admin"><p className="alerte-erreur">{erreur}</p></main>;
  if (!donnees || !calculs) {
    return (
      <main className="container admin" aria-busy="true">
        <div className="admin-entete"><div><h1>Tableau de bord</h1><p>Chargement des indicateurs…</p></div></div>
        <div className="kpi-grille">{Array.from({ length: 4 }, (_, i) => <div key={i} className="kpi squelette-kpi" />)}</div>
      </main>
    );
  }

  const { locations, ventes } = donnees;
  const variationRevenus = calculs.revenusAvant > 0 ? ((calculs.revenus - calculs.revenusAvant) / calculs.revenusAvant) * 100 : null;
  const variationReservations = calculs.nbAvant > 0 ? ((calculs.nbReservations - calculs.nbAvant) / calculs.nbAvant) * 100 : null;
  const donneesGraphique = calculs.mois.map((m) => ({ ...m, valeur: mesure === "revenus" ? m.revenus : m.reservations }));
  const comparaison = calculs.choix.jours ? `par rapport aux ${calculs.choix.jours} jours précédents` : "depuis l’ouverture";

  const repartition = (titre, liste, statuts) => {
    const total = liste.length || 1;
    return (
      <div className="repartition">
        <div className="repartition-tete"><h3>{titre}</h3><span>{pluriel(liste.length, "bien")}</span></div>
        <div className="repartition-barre" role="img" aria-label={statuts.map((s) => `${compter(liste, s)} ${s.toLowerCase()}`).join(", ")}>
          {statuts.map((s) => compter(liste, s) > 0 && <span key={s} className={`segment segment-${s}`} style={{ width: `${(compter(liste, s) / total) * 100}%` }} />)}
        </div>
        <ul className="repartition-legende">
          {statuts.map((s) => (
            <li key={s}><span className={`pastille-couleur segment-${s}`} /><BadgeStatut statut={s} /><strong>{compter(liste, s)}</strong></li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <main className="container admin tableau-bord">
      <div className="admin-entete">
        <div>
          <h1>Tableau de bord</h1>
          <p>Activité de l’agence : réservations, visites et état du parc de biens.</p>
        </div>
        <div className="segmente" role="group" aria-label="Période analysée">
          {PERIODES.map((p) => (
            <button key={p.valeur} type="button" className={periode === p.valeur ? "actif" : ""} aria-pressed={periode === p.valeur} onClick={() => setPeriode(p.valeur)}>{p.label}</button>
          ))}
        </div>
      </div>

      <section className="kpi-grille" aria-label="Indicateurs clés">
        <CarteKpi icone={<IconeBillet />} libelle="Revenus des réservations" valeur={<Compteur valeur={calculs.revenus} suffixe=" DH" />} variation={variationRevenus} detail={comparaison} />
        <CarteKpi icone={<IconeCalendrier />} libelle="Réservations" valeur={<Compteur valeur={calculs.nbReservations} />} variation={variationReservations} detail={`${Math.round(calculs.tauxAnnulation)} % d’annulations`} />
        <CarteKpi icone={<IconeCle />} libelle="Taux d’occupation des locations" valeur={<Compteur valeur={Math.round(calculs.tauxOccupation)} suffixe=" %" />} detail={`${calculs.occupees} bien${calculs.occupees > 1 ? "s" : ""} sur ${locations.length} loué${calculs.occupees > 1 ? "s" : ""} ou réservé${calculs.occupees > 1 ? "s" : ""}`} />
        <CarteKpi icone={<IconeBillet />} libelle="Valeur des biens à vendre" valeur={<Compteur valeur={calculs.valeurVentes / 1e6} decimales={2} suffixe=" M DH" />} detail={`${compter(ventes, "DISPONIBLE")} disponible${compter(ventes, "DISPONIBLE") > 1 ? "s" : ""}`} />
      </section>

      <div className="tb-grille">
        <section className="carte-tb tb-graphique" aria-labelledby="titre-evolution">
          <div className="carte-tb-entete">
            <div>
              <h2 id="titre-evolution">Évolution sur 6 mois</h2>
              <p>Selon la date d’arrivée des réservations non annulées.</p>
            </div>
            <div className="segmente segmente-petit" role="group" aria-label="Mesure affichée">
              <button type="button" className={mesure === "revenus" ? "actif" : ""} aria-pressed={mesure === "revenus"} onClick={() => setMesure("revenus")}>Revenus</button>
              <button type="button" className={mesure === "reservations" ? "actif" : ""} aria-pressed={mesure === "reservations"} onClick={() => setMesure("reservations")}>Réservations</button>
            </div>
          </div>
          <GraphiqueBarres donnees={donneesGraphique} unite={mesure === "revenus" ? "DH" : "réservations"} objectif={mesure === "revenus" ? objectif : undefined} />
        </section>

        <JaugeObjectif realise={calculs.revenuDuMois} objectif={objectif} mois={calculs.moisCourant} onChangerObjectif={changerObjectif} />
      </div>

      <div className="tb-grille tb-grille-bas">
        <section className="carte-tb" aria-labelledby="titre-parc">
          <div className="carte-tb-entete"><div><h2 id="titre-parc">État du parc de biens</h2><p>Tous les biens, publics ou non.</p></div></div>
          {repartition("Locations", locations, ["DISPONIBLE", "RESERVE", "LOUE"])}
          {repartition("Ventes", ventes, ["DISPONIBLE", "RESERVE", "VENDU"])}
        </section>

        <section className="carte-tb" aria-labelledby="titre-visites">
          <div className="carte-tb-entete">
            <div><h2 id="titre-visites">Prochaines visites</h2><p>{pluriel(calculs.visitesAVenir.length, "visite confirmée", "visites confirmées")} à venir.</p></div>
            <Link to="/admin/reunions" className="lien-fleche">Tout voir</Link>
          </div>
          {calculs.visitesAVenir.length === 0 ? (
            <p className="message-vide">Aucune visite à venir.</p>
          ) : (
            <ul className="liste-visites">
              {calculs.visitesAVenir.slice(0, 5).map((v) => (
                <li key={v.id}>
                  <time dateTime={v.date_heure}>{formatDateHeure(v.date_heure)}</time>
                  <Link to={`/biens/${v.bien?.id}`}>{v.bien?.titre}</Link>
                  <span>{v.user ? `${v.user.prenom} ${v.user.nom}` : "Client"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="carte-tb tb-tableau" aria-labelledby="titre-tableau">
        <div className="carte-tb-entete">
          <div><h2 id="titre-tableau">Réservations</h2><p>{pluriel(lignes.length, "résultat")} sur {donnees.reservations.length}.</p></div>
          <label className="recherche-tableau">
            <IconeRecherche />
            <input type="search" placeholder="Rechercher un bien ou un client" value={recherche} onChange={(e) => { setRecherche(e.target.value); setPage(1); }} aria-label="Rechercher une réservation" />
          </label>
        </div>

        <div className="filtres-puces" role="group" aria-label="Filtrer par état">
          {[{ valeur: "", label: "Toutes" }, ...STATUTS_RESERVATION].map((s) => (
            <button key={s.valeur} type="button" className={`puce${filtreStatut === s.valeur ? " actif" : ""}`} aria-pressed={filtreStatut === s.valeur} onClick={() => { setFiltreStatut(s.valeur); setPage(1); }}>
              {s.label}
              <span>{s.valeur ? compter(donnees.reservations, s.valeur) : donnees.reservations.length}</span>
            </button>
          ))}
        </div>

        {erreurTableau && <p className="alerte-erreur">{erreurTableau}</p>}

        {visibles.length === 0 ? (
          <p className="message-vide">Aucune réservation ne correspond à votre recherche.</p>
        ) : (
          <div className="table-defile">
            <table className="table-admin">
              <thead>
                <tr>
                  {enteteTri("bien", "Bien")}
                  {enteteTri("client", "Client")}
                  {enteteTri("date_debut", "Séjour")}
                  <th className="num">Pers.</th>
                  {enteteTri("prix_total", "Montant", "num")}
                  <th>État</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((r) => (
                  <tr key={r.id}>
                    <td><Link to={`/biens/${r.bien?.id}`}>{r.bien?.titre}</Link></td>
                    <td>{r.user ? `${r.user.prenom} ${r.user.nom}` : "—"}</td>
                    <td className="nowrap">{formatDate(r.date_debut)} au {formatDate(r.date_fin)}</td>
                    <td className="num">{r.nb_personnes}</td>
                    <td className="num nowrap">{formatMontant(Number(r.prix_total))} DH</td>
                    <td>
                      <select className={`etat-select etat-${r.statut}`} value={r.statut} aria-label={`État de la réservation de ${r.user?.prenom ?? "client"}`} onChange={(e) => modifierStatut(r, e.target.value)}>
                        {STATUTS_RESERVATION.map((s) => <option key={s.valeur} value={s.valeur}>{s.label}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {nbPages > 1 && (
          <div className="pagination">
            <button type="button" className="bouton-rond" aria-label="Page précédente" disabled={pageAffichee === 1} onClick={() => setPage(pageAffichee - 1)}><IconeChevronGauche /></button>
            <span>Page {pageAffichee} sur {nbPages}</span>
            <button type="button" className="bouton-rond" aria-label="Page suivante" disabled={pageAffichee === nbPages} onClick={() => setPage(pageAffichee + 1)}><IconeChevronDroite /></button>
          </div>
        )}
      </section>
    </main>
  );
}
