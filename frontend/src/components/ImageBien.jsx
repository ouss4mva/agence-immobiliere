import { useState } from "react";
import { IconeImage } from "./Icones";
import { photosPourType } from "../data/photos";

// Photo d'un bien. Si elle manque ou ne se charge pas, une photo réelle d'un bien du même type la remplace.
// `variante` permet de choisir une autre photo de remplacement (utile dans la galerie).
export default function ImageBien({ src, alt, className = "", type, graine = 1, variante = 0 }) {
  const [echec, setEchec] = useState(null);
  const remplacement = photosPourType(type, graine + variante, 1)[0];
  const adresse = !src || echec === src ? remplacement : src;

  if (echec === adresse) {
    return (
      <div className={`image-vide ${className}`} role="img" aria-label={alt}>
        <IconeImage />
      </div>
    );
  }
  return <img src={adresse} alt={alt} loading="lazy" className={className} onError={() => setEchec(adresse)} />;
}
