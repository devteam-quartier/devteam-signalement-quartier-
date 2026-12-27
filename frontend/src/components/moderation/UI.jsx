import { useEffect, useState } from "react";
import { envoyer } from "../../services/moderationService";
import { libelle } from "./formats";
import Icone from "./Icone";

export function Entete({ titre, sousTitre, children }) {
  return (
    <header className="mod-entete">
      <div>
        <h1>{titre}</h1>
        {sousTitre && <p>{sousTitre}</p>}
      </div>
      {children}
    </header>
  );
}

export function Stats({ items }) {
  return (
    <div className="mod-stats">
      {items.map(([titre, valeur, ton = "bleu", icone = "activite"]) => (
        <div className={`mod-stat ${ton}`} key={titre}>
          <span><Icone nom={icone} taille={20} /></span>
          <div><strong>{valeur}</strong><small>{titre}</small></div>
        </div>
      ))}
    </div>
  );
}

export const Badge = ({ code, texte }) => (
  <span className={`mod-badge ${code}`}>{texte || libelle(code)}</span>
);

export const Vide = ({ texte }) => <p className="mod-vide">{texte}</p>;

export function Etat({ donnees, erreur, children }) {
  if (erreur) return <p className="mod-message erreur" role="alert">{erreur}</p>;
  if (!donnees) return <p className="mod-vide">Chargement…</p>;
  return children(donnees);
}

export function Filtres({ recherche, setRecherche, placeholder, listes = [] }) {
  return (
    <div className="mod-filtres">
      {setRecherche && (
        <input type="search" value={recherche} placeholder={placeholder} aria-label={placeholder}
          onChange={(e) => setRecherche(e.target.value)} />
      )}
      {listes.map(([nom, valeur, changer, options]) => (
        <select key={nom} value={valeur} aria-label={nom} onChange={(e) => changer(e.target.value)}>
          <option value="">{nom} : tous</option>
          {options.map((o) => <option key={o} value={o}>{libelle(o)}</option>)}
        </select>
      ))}
    </div>
  );
}

export function Fenetre({ titre, fermer, children }) {
  useEffect(() => {
    const echap = (e) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [fermer]);

  return (
    <div className="mod-voile" onMouseDown={(e) => e.target === e.currentTarget && fermer()}>
      <div className="mod-fenetre" role="dialog" aria-modal="true" aria-label={titre}>
        <div className="mod-fenetre-tete">
          <h2>{titre}</h2>
          <button type="button" className="mod-fermer" onClick={fermer} aria-label="Fermer">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/*
 * Fenêtre d'action : confirmation + champs facultatifs.
 * champs : { nom, label, options?, placeholder?, facultatif? }
 */
export function Action({ action, fermer, reussite }) {
  const [valeurs, setValeurs] = useState(action.initial || {});
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const champs = (action.champs || []).filter((c) => !c.si || c.si(valeurs));

  const confirmer = async () => {
    const manquant = champs.find((c) => !c.facultatif && !String(valeurs[c.nom] ?? "").trim());
    if (manquant) return setErreur(`Renseignez le champ « ${manquant.label} ».`);
    setEnvoi(true);
    try {
      await envoyer(action.chemin, { ...action.donnees, ...valeurs });
      reussite(action.succes);
    } catch (e) {
      setErreur(e.response?.data?.message || "Action impossible. Réessayez.");
      setEnvoi(false);
    }
  };

  const changer = (nom, valeur) => {
    setValeurs((v) => ({ ...v, [nom]: valeur }));
    setErreur("");
  };

  return (
    <Fenetre titre={action.titre} fermer={fermer}>
      {action.texte && <p className={action.danger ? "mod-message erreur" : "mod-message"}>{action.texte}</p>}
      {champs.map((c) => (
        <label className="mod-champ" key={c.nom}>
          <span>{c.label} {c.facultatif ? "(facultatif)" : "*"}</span>
          {c.options ? (
            <select value={valeurs[c.nom] ?? ""} onChange={(e) => changer(c.nom, e.target.value)}>
              <option value="">Choisir…</option>
              {c.options.map((o) => {
                const [val, txt] = Array.isArray(o) ? o : [o, o];
                return <option key={val} value={val}>{txt}</option>;
              })}
            </select>
          ) : (
            <>
              <textarea rows={4} maxLength={500} placeholder={c.placeholder}
                value={valeurs[c.nom] ?? ""} onChange={(e) => changer(c.nom, e.target.value)} />
              <small>{(valeurs[c.nom] || "").length}/500</small>
            </>
          )}
        </label>
      ))}
      {erreur && <p className="mod-message erreur" role="alert">{erreur}</p>}
      <div className="mod-actions fin">
        <button type="button" className="mod-btn" onClick={fermer}>Annuler</button>
        <button type="button" className={`mod-btn ${action.danger ? "danger" : "principal"}`}
          onClick={confirmer} disabled={envoi}>
          {envoi ? "Envoi…" : action.bouton || "Confirmer"}
        </button>
      </div>
    </Fenetre>
  );
}
