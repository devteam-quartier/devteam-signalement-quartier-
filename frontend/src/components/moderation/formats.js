export const STATUTS = {
  SIGNALE: "En attente", VALIDE: "Validé", PRIS_EN_CHARGE: "Pris en charge",
  EN_COURS: "En cours", RESOLU: "Résolu", REJETE: "Rejeté"
};

const CATEGORIES = { DECHETS: "Déchets", ECLAIRAGE_PUBLIC: "Éclairage public" };

export const libelle = (code = "") =>
  STATUTS[code] || CATEGORIES[code] || (code.charAt(0) + code.slice(1).toLowerCase()).replaceAll("_", " ");

export const date = (valeur, heure = false) =>
  valeur
    ? new Date(valeur).toLocaleDateString("fr-FR", {
        day: "numeric", month: "short", year: "numeric",
        ...(heure && { hour: "2-digit", minute: "2-digit" })
      })
    : "";

export const contient = (recherche, ...champs) =>
  champs.join(" ").toLowerCase().includes(recherche.trim().toLowerCase());

export const uniques = (liste, cle) => [...new Set(liste.map((x) => x[cle]).filter(Boolean))];
