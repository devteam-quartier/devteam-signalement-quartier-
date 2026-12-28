import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";
import { affecter, listerServices, PRIORITES } from "../../services/responsableService";
import { Entete, Vide } from "../../components/moderation/UI";
import { libelle } from "../../components/moderation/formats";

const LIBELLES = { BASSE: "Basse", MOYENNE: "Normale", HAUTE: "Haute", URGENTE: "Critique" };

export default function Affectation() {
  const id = Number(useParams().id);
  const liste = useSignalements();
  if (!liste) return <p className="mod-vide">Chargement…</p>;
  const demande = liste.find((x) => x.id === id && ["VALIDE", "PRIS_EN_CHARGE"].includes(x.statut));
  if (!demande) return <Vide texte="Cette demande ne peut pas être affectée." />;
  return <Formulaire key={id} demande={demande} />;
}

function Formulaire({ demande }) {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [form, setForm] = useState({
    id_service: "",
    priorite: demande.priorite || "MOYENNE",
    delai: demande.delai || "",
  });

  useEffect(() => {
    listerServices()
      .then((data) => {
        setServices(data);
        const associe = data.find((s) => s.nom_service === demande.service && s.agent_disponible);
        if (associe) setForm((f) => ({ ...f, id_service: String(associe.id_service) }));
      })
      .catch((e) => setErreur(e.response?.data?.message || "Impossible de charger les services."))
      .finally(() => setChargement(false));
  }, [demande.service]);

  const serviceChoisi = services.find((s) => String(s.id_service) === form.id_service);
  const envoyer = async (e) => {
    e.preventDefault();
    if (!serviceChoisi?.agent_disponible) {
      setErreur("Aucun agent technique actif n'est associé à ce service.");
      return;
    }
    try {
      setEnvoi(true);
      setErreur("");
      await affecter(demande.id, form);
      navigate(`/responsable/signalements/${demande.id}`, { replace: true });
    } catch (e) {
      setErreur(e.response?.data?.message || "L'affectation a échoué.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <>
      <button type="button" className="mod-btn" style={{ alignSelf: "flex-start" }} onClick={() => navigate(-1)}>Retour</button>
      <Entete titre="Affecter le signalement" sousTitre="Choisissez le service, la priorité et le délai" />
      <div className="mod-large">
        <form className="mod-carte" onSubmit={envoyer}>
          <label className="mod-champ">
            <span>Service responsable</span>
            {chargement ? <p className="mod-doux">Chargement des services…</p> : (
              <select value={form.id_service} required onChange={(e) => setForm({ ...form, id_service: e.target.value })}>
                <option value="">Choisir un service</option>
                {services.map((s) => <option key={s.id_service} value={s.id_service}>{s.nom_service}{s.agent_disponible ? "" : " — aucun agent associé"}</option>)}
              </select>
            )}
          </label>
          {serviceChoisi && (
            <p className="mod-message">
              {serviceChoisi.agent_disponible
                ? `Agent associé : ${[serviceChoisi.agent_prenom, serviceChoisi.agent_nom].filter(Boolean).join(" ")}`
                : "Aucun agent technique actif n'est encore associé à ce service."}
            </p>
          )}

          <div className="mod-champ">
            <span>Priorité</span>
            <div className="mod-onglets">
              {PRIORITES.map((p) => (
                <button type="button" key={p} aria-pressed={form.priorite === p}
                  className={`mod-btn ${form.priorite === p ? "actif" : ""}`}
                  onClick={() => setForm({ ...form, priorite: p })}>{LIBELLES[p]}</button>
              ))}
            </div>
          </div>

          <label className="mod-champ">
            <span>Délai cible</span>
            <input type="date" value={form.delai}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setForm({ ...form, delai: e.target.value })} />
          </label>

          {erreur && <p role="alert" className="mod-message erreur">{erreur}</p>}
          <button type="submit" className="mod-btn principal" disabled={chargement || envoi || !serviceChoisi?.agent_disponible}>
            {envoi ? "Enregistrement…" : demande.statut === "VALIDE" ? "Affecter" : "Réaffecter"}
          </button>
        </form>
        <section className="mod-carte">
          <h2>{demande.titre}</h2>
          {demande.photo && <img className="mod-grande" src={demande.photo} alt="" style={{ cursor: "default" }} />}
          <small>{libelle(demande.categorie)}. {demande.quartier}.</small>
        </section>
      </div>
    </>
  );
}
