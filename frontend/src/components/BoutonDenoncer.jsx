import { useState } from "react";
import api from "../services/api";

const MOTIFS = ["Propos insultants", "Contenu inapproprié", "Spam", "Fausse information"];

// Permet à un citoyen de dénoncer un commentaire ou un signalement
export default function BoutonDenoncer({ type, idContenu }) {
  const [message, setMessage] = useState("");

  const denoncer = async (motif) => {
    if (!motif) return;
    try {
      await api.post("/denonciations", { type, idContenu, motif });
      setMessage("Merci, un modérateur va examiner ce contenu.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Envoi impossible.");
    }
  };

  if (message) return <small role="status">{message}</small>;

  return (
    <select value="" onChange={(e) => denoncer(e.target.value)} aria-label="Dénoncer ce contenu"
      style={{ border: 0, background: "transparent", color: "#64748b", fontSize: 12, cursor: "pointer" }}>
      <option value="">⚑ Dénoncer</option>
      {MOTIFS.map((m) => <option key={m} value={m}>{m}</option>)}
    </select>
  );
}
