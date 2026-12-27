const CHEMINS = {
  accueil: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z",
  file: "M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01",
  drapeau: "M5 22V4h12l-2 4 2 4H5",
  bulle: "M4 5h16v11H9l-5 4z",
  doublon: "M9 9h11v11H9zM5 15H4V4h11v1",
  horloge: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  cloche: "M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4",
  profil: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-8 15-8 16 0",
  sortie: "M10 4H4v16h6M15 8l4 4-4 4M19 12H9",
  alerte: "M12 3l10 18H2zM12 10v5M12 18h.01",
  photo: "M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  bouclier: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  activite: "M3 12h4l3-8 4 16 3-8h4",
  menu: "M4 6h16M4 12h16M4 18h16"
};

export default function Icone({ nom, taille = 18 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={CHEMINS[nom]} />
    </svg>
  );
}
