import useSignalements from "../../hooks/useSignalements";
import { Entete, Stats, Vide } from "../../components/moderation/UI";
import { libelle } from "../../components/moderation/formats";

const STATUTS = [
  ["VALIDE", "À affecter", "#f97316"],
  ["PRIS_EN_CHARGE", "Pris en charge", "#7c3aed"],
  ["EN_COURS", "En cours", "#2563eb"],
  ["RESOLU", "Résolus", "#15803d"],
];

const compter = (liste, cle) =>
  Object.entries(liste.reduce((t, x) => ({ ...t, [x[cle]]: (t[x[cle]] || 0) + 1 }), {}));

export default function Statistiques() {
  const liste = useSignalements();
  if (!liste) return <p className="mod-vide">Chargement…</p>;
  const resolus = liste.filter((x) => x.statut === "RESOLU");
  const delai = resolus.length
    ? (resolus.reduce((t, x) => t + (new Date(x.fin) - new Date(x.date)) / 86400000, 0) / resolus.length).toFixed(1)
    : "-";
  const taux = liste.length ? Math.round((resolus.length / liste.length) * 100) : 0;

  const exporter = () => {
    const lignes = [["id", "titre", "categorie", "quartier", "statut", "date"],
      ...liste.map((x) => [x.id, x.titre, x.categorie, x.quartier, x.statut, x.date])];
    const csv = lignes.map((l) => l.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(";")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "statistiques.csv";
    lien.click();
    URL.revokeObjectURL(url);
  };

  const parts = STATUTS.map(([code, nom, couleur]) => ({ nom, couleur, n: liste.filter((x) => x.statut === code).length }));
  const total = liste.length || 1;
  const anneau = parts.map((p, i) => {
    const debut = (parts.slice(0, i).reduce((s, q) => s + q.n, 0) / total) * 100;
    return `${p.couleur} ${debut}% ${debut + (p.n / total) * 100}%`;
  }).join(", ");

  const barres = (cle) => {
    const donnees = compter(liste, cle).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...donnees.map((d) => d[1]));
    if (!donnees.length) return <Vide texte="Aucune donnée disponible." />;
    return donnees.map(([nom, n]) => (
      <div className="mod-barres" key={nom}>
        <small>{libelle(nom)}</small>
        <span><i style={{ width: `${(n / max) * 100}%` }} /></span>
        <b>{n}</b>
      </div>
    ));
  };
  const retards = liste.filter((x) => x.enRetard).length;

  return (
    <>
      <Entete titre="Statistiques" sousTitre="Suivez l’activité des signalements et des interventions">
        <button type="button" className="mod-btn principal" onClick={exporter}>Exporter les statistiques</button>
      </Entete>
      <Stats items={[
        ["Signalements", liste.length, "bleu", "file"],
        ["Taux de résolution", `${taux} %`, "vert", "bouclier"],
        ["Délai moyen", `${delai} j`, "bleu", "horloge"],
        ["En retard", retards, "orange", "alerte"]
      ]} />
      <div className="mod-large">
        <div className="mod-pile">
          <section className="mod-carte">
            <h2>Par catégorie</h2>
            {barres("categorie")}
          </section>
          <section className="mod-carte">
            <h2>Par quartier</h2>
            {barres("quartier")}
          </section>
        </div>
        <section className="mod-carte">
          <h2>Répartition par statut</h2>
          <div className="resp-anneau" style={{ background: `conic-gradient(${liste.length ? anneau : "#e2e8f0 0 100%"})` }} aria-hidden="true">
            <div><strong>{liste.length}</strong><small>au total</small></div>
          </div>
          <div>
            {parts.map((p) => (
              <div className="mod-ligne" key={p.nom} style={{ flexWrap: "nowrap" }}>
                <i className="resp-legende" style={{ background: p.couleur }} />
                <span style={{ flex: 1 }}>{p.nom}</span>
                <b>{p.n}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
