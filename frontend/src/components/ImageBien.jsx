import { useState } from "react";
import IllustrationBien from "./IllustrationBien";

// Photo d'un bien. Si l'image manque ou ne se charge pas, une illustration du type de bien la remplace.
export default function ImageBien({ src, alt, className = "", type, graine = 1 }) {
  const [echec, setEchec] = useState(null);
  if (!src || echec === src) {
    return <IllustrationBien type={type} graine={graine} className={className} />;
  }
  return <img src={src} alt={alt} loading="lazy" className={className} onError={() => setEchec(src)} />;
}
