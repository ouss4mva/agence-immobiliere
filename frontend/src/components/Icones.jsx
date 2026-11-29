// Icônes en trait (24 px). Toutes héritent de la couleur du texte (currentColor).
const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" className="icone" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const IconeRecherche = () => (<Svg><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></Svg>);
export const IconeUtilisateur = () => (<Svg><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5" /></Svg>);
export const IconeMenu = () => (<Svg><path d="M4 7h16M4 12h16M4 17h16" /></Svg>);
export const IconeFermer = () => (<Svg><path d="M6 6l12 12M18 6L6 18" /></Svg>);
export const IconeFlecheDroite = () => (<Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>);
export const IconeChevronGauche = () => (<Svg><path d="M14.5 6l-6 6 6 6" /></Svg>);
export const IconeChevronDroite = () => (<Svg><path d="M9.5 6l6 6-6 6" /></Svg>);
export const IconeRetablir = () => (<Svg><path d="M4 12a8 8 0 1 0 2.6-5.9" /><path d="M4 4v4.5h4.5" /></Svg>);
export const IconeLit = () => (<Svg><path d="M3 19V8" /><path d="M21 19v-5a3 3 0 0 0-3-3h-7v8" /><path d="M3 15h18" /><circle cx="7" cy="11.5" r="1.7" /></Svg>);
export const IconeBain = () => (<Svg><path d="M4 12h16v2.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 14.5z" /><path d="M6 12V6.5a2.3 2.3 0 0 1 4-1.5" /><path d="M7.5 19l-1 2M16.5 19l1 2" /></Svg>);
export const IconeSurface = () => (<Svg><path d="M4 9.5V4h5.5M20 14.5V20h-5.5M4 4l6 6M20 20l-6-6" /></Svg>);
export const IconePosition = () => (<Svg><path d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21z" /><circle cx="12" cy="10" r="2.5" /></Svg>);
export const IconeFiltres = () => (<Svg><path d="M4 7h16M7 12h10M10 17h4" /></Svg>);
export const IconeCalendrier = () => (<Svg><rect x="4" y="5.5" width="16" height="14.5" rx="2.2" /><path d="M4 10.5h16M9 3.5v4M15 3.5v4" /></Svg>);
export const IconeCle = () => (<Svg><circle cx="8" cy="15.5" r="3.8" /><path d="M10.8 12.7L20 3.5M16 7.5l3 3" /></Svg>);
export const IconeMaison = () => (<Svg><path d="M4 11l8-7 8 7v9H4z" /><path d="M10 20v-6h4v6" /></Svg>);
export const IconeCoeur = () => (<Svg><path d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.3C19.5 15.4 12 20 12 20z" /></Svg>);
export const IconeCheck = () => (<Svg><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>);
export const IconeBillet = () => (<Svg><rect x="3" y="6.5" width="18" height="11" rx="2.2" /><circle cx="12" cy="12" r="2.6" /><path d="M6.5 9.5v5M17.5 9.5v5" /></Svg>);
export const IconePersonnes = () => (<Svg><circle cx="9" cy="8.5" r="3.4" /><path d="M3 19.5c.6-3.3 3-5 6-5s5.4 1.7 6 5" /><path d="M16 5.3a3.4 3.4 0 0 1 0 6.4M18 14.8c1.7.7 2.8 2.2 3.2 4.7" /></Svg>);
export const IconeHorloge = () => (<Svg><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>);
export const IconeTendanceHaut = () => (<Svg><path d="M4 16l5-5 4 4 7-8" /><path d="M15 7h5v5" /></Svg>);
export const IconeTendanceBas = () => (<Svg><path d="M4 8l5 5 4-4 7 8" /><path d="M15 17h5v-5" /></Svg>);
export const IconeImage = () => (<Svg><rect x="3.5" y="5" width="17" height="14" rx="2.2" /><circle cx="9" cy="10.5" r="1.6" /><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4" /></Svg>);
export const IconeSortie = () => (<Svg><path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14M10 12h10M17 8.5L20.5 12 17 15.5" /></Svg>);
export const IconeCrayon = () => (<Svg><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" /><path d="M14.5 6.5l3 3" /></Svg>);
