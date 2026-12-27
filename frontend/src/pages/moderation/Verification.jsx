import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import useDonnees from "../../hooks/useDonnees";
import useAction from "../../hooks/useAction";
import { Badge, Entete, Etat, Fenetre } from "../../components/moderation/UI";
import { date, libelle } from "../../components/moderation/formats";

const repere = L.divIcon({ className: "", html: "<span style='font-size:30px'>📍</span>", iconSize: [30, 34], iconAnchor: [15, 32] });
const CRITERES = [
  "La catégorie est correcte", "La description est compréhensible",
  "La photo correspond au problème", "La localisation est cohérente"
];
const MOTIFS = ["Informations insuffisantes", "Localisation incorrecte", "Photo non pertinente",
  "Signalement hors sujet", "Signalement déjà existant", "Autre"];
const RAISONS = ["Description insuffisante", "Localisation imprécise", "Photo manquante",
  "Informations contradictoires", "Autre"];

export default function Verification() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { donnees, erreur, recharger } = useDonnees(`/signalements/${id}`);
  const [ouvrir, fenetre] = useAction(recharger);
  const [coches, setCoches] = useState([]);
  const [zoom, setZoom] = useState(false);

  return (
    <>
      <Link className="mod-btn" style={{ alignSelf: "flex-start" }} to="/moderateur/file">Retour à la file</Link>
      <Etat donnees={donnees} erreur={erreur}>{(s) => {
        const resume = `« ${s.titre} » de ${s.citoyen}.`;
        const base = `/signalements/${s.id}`;
        return (
          <>
            <Entete titre="Vérification du signalement">
              <Badge code={s.statut} texte={s.statut === "SIGNALE" ? "En attente de validation" : ""} />
            </Entete>
            <div className="mod-large">
              <div className="mod-pile">
                <section className="mod-carte">
                  <h2>{s.titre}</h2>
                  <p>{s.description}</p>
                  <small>{libelle(s.categorie)}. Quartier {s.quartier}. Envoyé le {date(s.date, true)}.</small>
                  {s.motsDetectes.length > 0 && (
                    <p className="mod-message erreur">Mots à vérifier : {s.motsDetectes.join(", ")}</p>
                  )}
                </section>
                <section className="mod-carte">
                  <h2>Photo</h2>
                  {s.photo ? (
                    <img className="mod-grande" src={s.photo} alt={s.titre} onClick={() => setZoom(true)} />
                  ) : <p className="mod-doux">Aucune photo jointe.</p>}
                  {s.photo && <button type="button" className="mod-btn" onClick={() => setZoom(true)}>🔍 Agrandir</button>}
                </section>
                <section className="mod-carte">
                  <h2>Localisation</h2>
                  {s.latitude != null && (
                    <MapContainer key={s.id} className="mod-plan" center={[s.latitude, s.longitude]} zoom={16}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
                      <Marker position={[s.latitude, s.longitude]} icon={repere} />
                    </MapContainer>
                  )}
                  <p>{s.adresse || "Adresse non précisée"}</p>
                  <small>GPS : {s.latitude}, {s.longitude}</small>
                </section>
              </div>

              <div className="mod-pile">
                <section className="mod-carte">
                  <h2>Citoyen</h2>
                  <div className="mod-actions">
                    {s.avatar ? <img className="mod-avatar" src={s.avatar} alt="" />
                      : <span className="mod-avatar">{s.citoyen[0]}</span>}
                    <div><strong>{s.citoyen}</strong><br />
                      <small>{s.identitePublique ? "Identité publique" : "Signalement anonyme"}. {s.soutiens} soutien(s).</small></div>
                  </div>
                  {s.reponses.map((r) => (
                    <p className="mod-message" key={r.date}>{r.contenu}<br /><small>{date(r.date, true)}</small></p>
                  ))}
                </section>

                {s.statut === "SIGNALE" ? (
                  <section className="mod-carte">
                    <h2>Liste de vérification</h2>
                    {CRITERES.map((c) => (
                      <label className="mod-case" key={c}>
                        <input type="checkbox" checked={coches.includes(c)}
                          onChange={() => setCoches((v) => v.includes(c) ? v.filter((x) => x !== c) : [...v, c])} />
                        {c}
                      </label>
                    ))}
                    <small>{coches.length} critère(s) vérifié(s) sur {CRITERES.length}</small>
                    <button type="button" className="mod-btn succes" onClick={() => ouvrir({
                      titre: "Valider le signalement", chemin: `${base}/valider`,
                      texte: "Voulez-vous vraiment valider ce signalement ? Il sera publié dans l’accueil et le citoyen sera notifié.",
                      champs: [{ nom: "message", label: "Message au citoyen", facultatif: true }],
                      succes: "Signalement validé"
                    })}>Valider le signalement</button>
                    <button type="button" className="mod-btn danger" onClick={() => ouvrir({
                      titre: "Rejeter le signalement", chemin: `${base}/rejeter`, danger: true,
                      texte: `${resume} Ce signalement ne sera pas publié sur la carte.`,
                      champs: [
                        { nom: "motif", label: "Motif du rejet", options: MOTIFS },
                        { nom: "explication", label: "Explication complémentaire",
                          placeholder: "Expliquez au citoyen pourquoi son signalement est rejeté…" }
                      ],
                      bouton: "Confirmer le rejet", succes: "Signalement rejeté avec succès"
                    })}>Rejeter</button>
                    <button type="button" className="mod-btn" onClick={() => ouvrir({
                      titre: "Demander des précisions", chemin: `${base}/precisions`,
                      texte: `${resume} Le citoyen recevra une notification pour compléter son signalement.`,
                      champs: [
                        { nom: "raison", label: "Pourquoi demander des précisions ?", options: RAISONS },
                        { nom: "question", label: "Votre question au citoyen",
                          placeholder: "Pouvez-vous préciser l’emplacement exact du problème ?" }
                      ],
                      bouton: "Envoyer la demande", succes: "Demande envoyée au citoyen"
                    })}>Demander des précisions</button>
                  </section>
                ) : (
                  <section className="mod-carte">
                    <h2>Historique du statut</h2>
                    {s.historique.map((h) => (
                      <div className="mod-ligne" key={h.date}>
                        <div><Badge code={h.nouveau} /> <small>{date(h.date, true)}</small><br />{h.motif}</div>
                      </div>
                    ))}
                  </section>
                )}
                <button type="button" className="mod-btn danger" onClick={() => ouvrir({
                  titre: "Supprimer le signalement", chemin: `${base}/supprimer`, danger: true,
                  texte: `${resume} Suppression définitive de la base de données. Le citoyen sera notifié.`,
                  champs: [{ nom: "motif", label: "Motif de la suppression" }],
                  bouton: "Supprimer définitivement", succes: "Signalement supprimé",
                  apres: () => navigate("/moderateur/file", { replace: true })
                })}>Supprimer le signalement</button>
              </div>
            </div>
            {zoom && s.photo && (
              <Fenetre titre={s.titre} fermer={() => setZoom(false)}>
                <img className="mod-zoom" src={s.photo} alt={s.titre} />
              </Fenetre>
            )}
          </>
        );
      }}</Etat>
      {fenetre}
    </>
  );
}
