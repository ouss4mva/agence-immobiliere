import { useEffect, useRef } from "react";

// Fait apparaître son contenu en douceur quand il entre dans l'écran.
// `delai` (en ms) permet d'étaler l'apparition d'une série d'éléments.
export default function Apparition({ children, delai = 0, as: Balise = "div", className = "", ...autres }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (!("IntersectionObserver" in window)) {
      element.classList.add("visible");
      return undefined;
    }
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          element.classList.add("visible");
          observateur.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  return (
    <Balise ref={ref} className={`apparition ${className}`} style={{ "--delai": `${delai}ms` }} {...autres}>
      {children}
    </Balise>
  );
}
