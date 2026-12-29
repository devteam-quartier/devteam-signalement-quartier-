import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import api from "../services/api";

const vide = { ancien_mot_de_passe: "", nouveau_mot_de_passe: "", confirmation_mot_de_passe: "" };

export default function AdminProfile() {
  const [profil, setProfil] = useState({ nom: "", prenom: "", email: "", telephone: "" });
  const [photo, setPhoto] = useState(null);
  const [apercu, setApercu] = useState("");
  const [mdp, setMdp] = useState(vide);
  const [message, setMessage] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  async function charger() {
    const { data } = await api.get("/auth/me");
    const u = data.utilisateur;
    sessionStorage.setItem("utilisateur", JSON.stringify(u));
    setProfil({ nom: u.nom || "", prenom: u.prenom || "", email: u.email || "", telephone: u.telephone || "" });
    setApercu(u.photo_profil || "");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    charger().catch(() => setMessage({ erreur: true, texte: "Impossible de charger le profil." }));
  }, []);

  async function envoyer(e, action) {
    e.preventDefault();
    setEnvoi(true);
    setMessage(null);
    try {
      const { data } = await action();
      setMessage({ texte: data.message });
    } catch (err) {
      setMessage({ erreur: true, texte: err.response?.data?.message || "L’enregistrement a échoué. Vérifiez la photo (JPG, PNG ou WEBP, 5 Mo maximum)." });
    } finally {
      setEnvoi(false);
    }
  }

  const enregistrer = async () => {
    const donnees = new FormData();
    Object.entries(profil).forEach(([k, v]) => donnees.append(k, v));
    if (photo) donnees.append("photo_profil", photo);
    const reponse = await api.put("/auth/me", donnees);
    setPhoto(null);
    await charger();
    return reponse;
  };

  const changerMdp = async () => {
    const reponse = await api.patch("/auth/me/password", mdp);
    setMdp(vide);
    return reponse;
  };

  return (
    <AdminLayout>
      <div className="adm-accueil">
        <div><h1>Mon profil</h1><p>Gérez vos informations personnelles</p></div>
      </div>
      {message && <p role="alert" className={message.erreur ? "adm-message erreur" : "adm-message"}>{message.texte}</p>}
      <div className="adm-formulaires">
        <form className="adm-liste" onSubmit={(e) => envoyer(e, enregistrer)}>
          <h2>Informations</h2>
          {apercu && <img className="adm-photo" src={apercu} alt="Photo de profil" />}
          <label>Photo de profil
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => {
              const f = e.target.files[0];
              if (!f) return;
              setPhoto(f);
              setApercu(URL.createObjectURL(f));
            }} />
          </label>
          {[["prenom", "Prénom"], ["nom", "Nom"], ["email", "E-mail", "email"], ["telephone", "Téléphone", "tel"]].map(([k, nom, type = "text"]) => (
            <label key={k}>{nom}
              <input type={type} required={k !== "telephone"} value={profil[k]} onChange={(e) => setProfil({ ...profil, [k]: e.target.value })} />
            </label>
          ))}
          <button className="adm-bouton" disabled={envoi}>Enregistrer</button>
        </form>
        <form className="adm-liste" onSubmit={(e) => envoyer(e, changerMdp)}>
          <h2>Mot de passe</h2>
          {[["ancien_mot_de_passe", "Ancien mot de passe"], ["nouveau_mot_de_passe", "Nouveau (8 caractères minimum)"], ["confirmation_mot_de_passe", "Confirmation"]].map(([k, nom]) => (
            <label key={k}>{nom}
              <input type="password" required value={mdp[k]} onChange={(e) => setMdp({ ...mdp, [k]: e.target.value })} />
            </label>
          ))}
          <button className="adm-bouton" disabled={envoi}>Changer le mot de passe</button>
        </form>
      </div>
    </AdminLayout>
  );
}
