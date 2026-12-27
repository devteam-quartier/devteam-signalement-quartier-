import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";
import { affecter, listerServices, PRIORITES } from "../../services/responsableService";
import "./Affectation.css";

const LIBELLES = { BASSE: "Basse", MOYENNE: "Normale", HAUTE: "Haute", URGENTE: "Critique" };

export default function Affectation() {
  const id = Number(useParams().id);
  const liste = useSignalements();
  if (!liste) return <p>Chargement...</p>;
  const demande = liste.find((x) => x.id === id && ["VALIDE", "PRIS_EN_CHARGE"].includes(x.statut));
  if (!demande) return <p>Cette demande ne peut pas être affectée.</p>;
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
    <form className="aff" onSubmit={envoyer}>
      <div className="aff-titre">
        <button type="button" onClick={() => navigate(-1)} aria-label="Retour">←</button>
        <h2>Affecter le signalement</h2>
      </div>
      <div className="aff-resume">
        <div className="aff-photo">{demande.photo ? <img src={demande.photo} alt="" /> : <span className="aff-photo-placeholder" aria-label="Aucune photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 19"/></svg></span>}</div>
        <div><strong>{demande.titre}</strong><span>{demande.categorie}</span><span>{demande.quartier}</span></div>
      </div>

      <label htmlFor="service">Service responsable</label>
      {chargement ? <p>Chargement des services...</p> : (
        <select id="service" value={form.id_service} required onChange={(e) => setForm({ ...form, id_service: e.target.value })}>
          <option value="">Choisir un service</option>
          {services.map((s) => <option key={s.id_service} value={s.id_service}>{s.nom_service}{s.agent_disponible ? "" : " — aucun agent associé"}</option>)}
        </select>
      )}
      {serviceChoisi && (
        <p className="aff-auto">
          {serviceChoisi.agent_disponible
            ? `Agent associé : ${[serviceChoisi.agent_prenom, serviceChoisi.agent_nom].filter(Boolean).join(" ")}`
            : "Aucun agent technique actif n'est encore associé à ce service."}
        </p>
      )}

      <fieldset>
        <legend>Priorité</legend>
        <div className="aff-priorites">
          {PRIORITES.map((p) => (
            <button type="button" key={p} aria-pressed={form.priorite === p}
              onClick={() => setForm({ ...form, priorite: p })}>{LIBELLES[p]}</button>
          ))}
        </div>
      </fieldset>

      <label htmlFor="delai">Délai cible</label>
      <input id="delai" type="date" value={form.delai}
        min={new Date().toISOString().slice(0, 10)}
        onChange={(e) => setForm({ ...form, delai: e.target.value })} />

      {erreur && <p role="alert" className="aff-auto">{erreur}</p>}
      <button type="submit" className="aff-valider" disabled={chargement || envoi || !serviceChoisi?.agent_disponible}>
        ✓ {envoi ? "Enregistrement..." : demande.statut === "VALIDE" ? "Affecter" : "Réaffecter"}
      </button>
    </form>
  );
}
