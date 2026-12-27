// Détection des mots interdits et comparaison de textes (doublons)
const MOTS_INTERDITS = [
  "idiot", "idiote", "imbecile", "con", "connard", "salaud", "merde", "putain",
  "abruti", "cretin", "voleur", "pourri", "arnaque", "haine",
  ...(process.env.MOTS_INTERDITS || "").split(",")
];

const normaliser = (texte = "") =>
  texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const listeMots = (texte) => normaliser(texte).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

function motsDetectes(texte) {
  const interdits = new Set(MOTS_INTERDITS.map((m) => normaliser(m.trim())).filter(Boolean));
  return [...new Set(listeMots(texte).filter((mot) => interdits.has(mot)))];
}

// Indice de Jaccard entre 0 et 1
function similarite(a, b) {
  const A = new Set(listeMots(a).filter((m) => m.length > 2));
  const B = new Set(listeMots(b).filter((m) => m.length > 2));
  if (!A.size || !B.size) return 0;
  const communs = [...A].filter((m) => B.has(m)).length;
  return communs / (A.size + B.size - communs);
}

// Distance en mètres (formule de Haversine)
function distanceMetres(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}

module.exports = { motsDetectes, similarite, distanceMetres };
