import { Link } from "react-router-dom";
import useDonnees from "../../hooks/useDonnees";
import { Badge, Etat, Stats, Vide } from "../../components/moderation/UI";
import Icone from "../../components/moderation/Icone";
import { date, libelle } from "../../components/moderation/formats";

export default function TableauDeBord() {
  const { donnees, erreur } = useDonnees("/tableau-de-bord");
  const user = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");

  return (
    <>
      <header className="mod-entete mod-bandeau">
        <div>
          <h1>Bonjour {user.prenom} 👋</h1>
          <p>Voici l’activité de modération aujourd’hui</p>
        </div>
        <Link className="mod-btn principal" to="/moderateur/file">Accéder à la file de modération</Link>
      </header>

      <Etat donnees={donnees} erreur={erreur}>{(d) => (
        <>
          <Stats items={[
            ["En attente", d.enAttente, "orange", "horloge"],
            ["Validés aujourd’hui", d.valides, "vert", "bouclier"],
            ["Rejetés aujourd’hui", d.rejetes, "rouge", "drapeau"],
            ["À vérifier en priorité", d.prioritaires, "orange", "alerte"]
          ]} />
          <div className="mod-large">
            <section className="mod-carte">
              <h2>Signalements récents</h2>
              {!d.recents.length && <Vide texte="Aucun signalement en attente" />}
              {d.recents.map((s) => (
                <div className="mod-ligne" key={s.id}>
                  {s.photo ? <img className="mod-mini" src={s.photo} alt="" />
                    : <span className="mod-mini"><Icone nom="photo" /></span>}
                  <div>
                    <strong>{s.titre}</strong><br />
                    <small>{libelle(s.categorie)}, {s.quartier}. {s.citoyen}, {date(s.date)}</small>
                  </div>
                  <Badge code={s.urgent ? "A_VERIFIER" : s.statut} texte={s.urgent ? "Prioritaire" : ""} />
                  <Link className="mod-btn" to={`/moderateur/signalements/${s.id}`}>Examiner</Link>
                </div>
              ))}
            </section>
            <div className="mod-pile">
              <section className="mod-carte">
                <h2>Répartition des signalements</h2>
                {!d.categories.length && <Vide texte="Pas encore de données" />}
                {d.categories.map((c) => (
                  <div className="mod-barres" key={c.categorie}>
                    <small>{libelle(c.categorie)}</small>
                    <span><i style={{ width: `${(c.total / d.categories[0].total) * 100}%` }} /></span>
                    <b>{c.total}</b>
                  </div>
                ))}
              </section>
              <section className="mod-carte">
                <h2>Activité récente</h2>
                {!d.activite.length && <Vide texte="Aucune action pour le moment" />}
                {d.activite.map((a) => (
                  <div className="mod-ligne" key={a.id}>
                    <div><strong>{a.action}</strong><br />
                      <small>{a.moderateur}, {date(a.date, true)}. {a.titre || a.cible}</small></div>
                  </div>
                ))}
              </section>
            </div>
          </div>
        </>
      )}</Etat>
    </>
  );
}
