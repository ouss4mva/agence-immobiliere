import { useEffect, useRef } from "react";

const formatNombre = (n, decimales) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(n);

// Nombre qui défile jusqu'à sa valeur quand il devient visible (sans effet si l'utilisateur réduit les animations)
export default function Compteur({ valeur, decimales = 0, suffixe = "", duree = 1100 }) {
  const ref = useRef(null);
  const precedente = useRef(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const cible = Number(valeur) || 0;
    const ecrire = (n) => { element.textContent = `${formatNombre(n, decimales)}${suffixe}`; };
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduit || !("IntersectionObserver" in window)) { ecrire(cible); precedente.current = cible; return undefined; }

    let image = 0;
    const depart = precedente.current;
    const lancer = () => {
      const debut = performance.now();
      const pas = (maintenant) => {
        const t = Math.min(1, (maintenant - debut) / duree);
        const adouci = 1 - Math.pow(1 - t, 3);
        ecrire(depart + (cible - depart) * adouci);
        if (t < 1) image = requestAnimationFrame(pas);
        else precedente.current = cible;
      };
      image = requestAnimationFrame(pas);
    };
    ecrire(depart);
    const observateur = new IntersectionObserver(([e]) => { if (e.isIntersecting) { lancer(); observateur.disconnect(); } }, { threshold: 0.3 });
    observateur.observe(element);
    return () => { observateur.disconnect(); cancelAnimationFrame(image); };
  }, [valeur, decimales, suffixe, duree]);

  return <span ref={ref}>{formatNombre(Number(valeur) || 0, decimales)}{suffixe}</span>;
}
