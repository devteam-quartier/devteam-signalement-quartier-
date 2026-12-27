import useSignalements from "../../hooks/useSignalements";
import "./Statistiques.css";

const COULEURS = ["#8db9ed", "#83cba9", "#f2bd91", "#b8a9e8", "#83cbd1", "#e6a7c2"];
const STATUTS = [
  ["VALIDE", "À affecter", "#e9aa75"],
  ["PRIS_EN_CHARGE", "Pris en charge", "#b6a8e6"],
  ["EN_COURS", "En cours", "#8db9ed"],
  ["RESOLU", "Résolus", "#83cba9"],
];

const compter = (liste, cle) =>
  Object.entries(liste.reduce((t, x) => ({ ...t, [x[cle]]: (t[x[cle]] || 0) + 1 }), {}));

function Picto({ type }) {
  const paths = {
    signalements: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 4h8m-8 4h8m-8 4h5",
    resolution: "m5 12 4 4L19 6",
    delai: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
    retard: "M12 8v5m0 4h.01M10.3 4.6 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.4a2 2 0 0 0-3.4 0Z",
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[type]} /></svg>;
}

export default function Statistiques() {
  const liste = useSignalements();
  if (!liste) return <p>Chargement...</p>;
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
    if (!donnees.length) return <p className="stat-vide">Aucune donnée disponible.</p>;
    return donnees.map(([nom, n], i) => (
      <div className="stat-ligne" key={nom}>
        <span title={nom}>{nom}</span>
        <div><i style={{ width: `${(n / max) * 100}%`, background: COULEURS[i % COULEURS.length] }} /></div>
        <b>{n}</b>
      </div>
    ));
  };
  const retards = liste.filter((x) => x.enRetard).length;

  return (
    <div className="stat">
      <div className="stat-intro">
        <div><span>VUE D’ENSEMBLE</span><h2>Vos indicateurs</h2><p>Suivez l’activité des signalements et des interventions.</p></div>
        <span className="stat-intro-point" aria-hidden="true" />
      </div>
      <div className="stat-cartes">
        {[
          ["signalements", liste.length, "Signalements", "blue"],
          ["resolution", `${taux} %`, "Taux de résolution", "green"],
          ["delai", `${delai} j`, "Délai moyen", "lilac"],
          ["retard", retards, "En retard", "peach"],
        ].map(([icone, valeur, nom, ton]) => (
          <div key={nom} className={`stat-carte stat-${ton}`}>
            <span className="stat-picto"><Picto type={icone} /></span>
            <b>{valeur}</b><small>{nom}</small>
          </div>
        ))}
      </div>
      <div className="stat-grille">
        <section className="stat-repartition">
          <div className="stat-section-titre"><div><span>ANALYSE</span><h3>Répartition par statut</h3></div><span className="stat-section-badge">Statuts</span></div>
          <div className="stat-anneau" style={{ background: `conic-gradient(${anneau || "#e9eef3 0 100%"})` }} aria-hidden="true">
            <div><b>{liste.length}</b><small>au total</small></div>
          </div>
          <ul>{parts.map((p) => <li key={p.nom}><i style={{ background: p.couleur }} />{p.nom}<b>{p.n}</b></li>)}</ul>
        </section>
        <section>
          <div className="stat-section-titre"><div><span>RÉPARTITION</span><h3>Par catégorie</h3></div></div>
          {barres("categorie")}
        </section>
        <section>
          <div className="stat-section-titre"><div><span>LOCALISATION</span><h3>Par quartier</h3></div></div>
          {barres("quartier")}
        </section>
      </div>
      <button type="button" className="resp-bouton stat-export" onClick={exporter}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3" /></svg>
        Exporter les statistiques
      </button>
    </div>
  );
}
