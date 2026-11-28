import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import BienCard from "../components/BienCard";
import { getBiens } from "../api/bienApi";

export default function BiensPage() {
  const [searchParams] = useSearchParams();
  const [biens, setBiens] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;
    getBiens(Object.fromEntries(searchParams)).then((res) => {
      if (!actif) return;
      setBiens(res);
      setChargement(false);
    });
    return () => { actif = false; };
  }, [searchParams]);

  const operation = searchParams.get("type_operation");
  const titre = operation === "LOCATION" ? "Biens à louer" : operation === "VENTE" ? "Biens à acheter" : "Tous les biens";

  return (
    <main className="container">
      <h1>{titre}</h1>
      {!chargement && <p>{biens.length} résultat{biens.length > 1 ? "s" : ""}</p>}
      {!chargement && biens.length === 0 && <p className="message-vide">Aucun bien ne correspond à votre recherche.</p>}

      {biens.length > 0 && (
        <div className="grille-biens">
          {biens.map((bien) => <BienCard key={bien.id} bien={bien} />)}
        </div>
      )}
    </main>
  );
}
