import { useEffect } from "react";

// Arrière-plan vivant : de grandes lueurs de couleur qui dérivent lentement, un grain fin de papier
// et une lumière qui suit le curseur. Les positions du curseur et du défilement sont écrites dans
// des variables CSS (--mx, --my, --sy) sans jamais re-rendre React.
export default function FondAurore() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const racine = document.documentElement;
    let image = 0;
    let x = 0.5;
    let y = 0.3;
    const ecrire = () => {
      racine.style.setProperty("--mx", x.toFixed(3));
      racine.style.setProperty("--my", y.toFixed(3));
      racine.style.setProperty("--sy", String(Math.round(window.scrollY)));
      image = 0;
    };
    const planifier = () => { if (!image) image = requestAnimationFrame(ecrire); };
    const souris = (e) => { x = e.clientX / window.innerWidth; y = e.clientY / window.innerHeight; planifier(); };
    window.addEventListener("pointermove", souris, { passive: true });
    window.addEventListener("scroll", planifier, { passive: true });
    planifier();
    return () => {
      window.removeEventListener("pointermove", souris);
      window.removeEventListener("scroll", planifier);
      cancelAnimationFrame(image);
    };
  }, []);

  return (
    <div className="fond-aurore" aria-hidden="true">
      <span className="aurore aurore-1" />
      <span className="aurore aurore-2" />
      <span className="aurore aurore-3" />
      <span className="aurore aurore-4" />
      <span className="fond-lumiere" />
      <span className="fond-grain" />
    </div>
  );
}
