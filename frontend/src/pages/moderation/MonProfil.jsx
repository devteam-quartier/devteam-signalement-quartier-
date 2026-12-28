import { useState } from "react";
import api from "../../services/api";
import { Entete } from "../../components/moderation/UI";

function Formulaire({ titre, champs, envoyer, bouton }) {
  const [message, setMessage] = useState(null);

  const soumettre = async (e) => {
    e.preventDefault();
    const formulaire = e.currentTarget;
    try {
      const reponse = await envoyer(new FormData(formulaire));
      setMessage({ texte: reponse.data.message });
    } catch (erreur) {
      setMessage({ erreur: true, texte: erreur.response?.data?.message || "Enregistrement impossible." });
    }
  };

  return (
    <form className="mod-carte" onSubmit={soumettre}>
      <h2>{titre}</h2>
      {champs.map(([nom, label, type = "text", valeur]) => (
        <label className="mod-champ" key={nom}>
          <span>{label}</span>
          <input name={nom} type={type} defaultValue={valeur}
            accept={type === "file" ? "image/jpeg,image/png,image/webp" : undefined}
            style={{ padding: 9, border: "1px solid #e2e8f0", borderRadius: 10 }} />
        </label>
      ))}
      {message && <p className={`mod-message ${message.erreur ? "erreur" : ""}`} role="status">{message.texte}</p>}
      <button type="submit" className="mod-btn principal">{bouton}</button>
    </form>
  );
}

export default function MonProfil({ role = "modérateur" }) {
  const user = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");

  const enregistrer = async (donnees) => {
    const reponse = await api.put("/auth/me", donnees);
    sessionStorage.setItem("utilisateur", JSON.stringify({ ...user, ...reponse.data.utilisateur }));
    return reponse;
  };

  return (
    <>
      <Entete titre="Mon profil" sousTitre={`Vos informations de ${role}`} />
      <div className="mod-duo">
        <Formulaire titre="Informations personnelles" bouton="Enregistrer" envoyer={enregistrer} champs={[
          ["prenom", "Prénom", "text", user.prenom], ["nom", "Nom", "text", user.nom],
          ["email", "E-mail", "email", user.email], ["telephone", "Téléphone", "tel", user.telephone || ""],
          ["photo_profil", "Photo de profil", "file"]
        ]} />
        <Formulaire titre="Mot de passe" bouton="Changer le mot de passe"
          envoyer={(f) => api.patch("/auth/me/password", Object.fromEntries(f))} champs={[
            ["ancien_mot_de_passe", "Ancien mot de passe", "password"],
            ["nouveau_mot_de_passe", "Nouveau mot de passe", "password"],
            ["confirmation_mot_de_passe", "Confirmation", "password"]
          ]} />
      </div>
    </>
  );
}
