import { useCallback, useEffect, useState } from "react";
import { Action } from "../components/moderation/UI";

// Gère la fenêtre de confirmation et le message de réussite d'une page
export default function useAction(apres) {
  const [action, setAction] = useState(null);
  const [succes, setSucces] = useState("");
  const fermer = useCallback(() => setAction(null), []);

  useEffect(() => {
    if (!succes) return undefined;
    const minuteur = setTimeout(() => setSucces(""), 4000);
    return () => clearTimeout(minuteur);
  }, [succes]);

  const fenetre = (
    <>
      {action && (
        <Action action={action} fermer={fermer}
          reussite={(message) => { setAction(null); setSucces(message); (action.apres || apres)(); window.dispatchEvent(new Event("notifications-changees")); }} />
      )}
      {succes && <p className="mod-toast" role="status">✓ {succes}</p>}
    </>
  );

  return [setAction, fenetre];
}
