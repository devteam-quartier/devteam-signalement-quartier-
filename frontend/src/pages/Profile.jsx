
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();

    const [utilisateur, setUtilisateur] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState("");
    const [erreur, setErreur] = useState("");
    const [enregistrement, setEnregistrement] = useState(false);

    const [formulaire, setFormulaire] = useState({
        nom: "",
        prenom: "",
        email: "",
        telephone: "",
    });

    const [photo, setPhoto] = useState(null);
    const [apercu, setApercu] = useState("");

    const [motDePasse, setMotDePasse] = useState({
        ancien_mot_de_passe: "",
        nouveau_mot_de_passe: "",
        confirmation_mot_de_passe: "",
    });

    const deconnecter = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        navigate("/visitor", { replace: true });
    };

    // Chargement initial du profil
    useEffect(() => {
        let actif = true;

        const charger = async () => {
            try {
                const response = await api.get("/auth/me");

                if (!actif) return;

                const user = response.data.utilisateur;

                setUtilisateur(user);
                setFormulaire({
                    nom: user.nom || "",
                    prenom: user.prenom || "",
                    email: user.email || "",
                    telephone: user.telephone || "",
                });

                setApercu(user.photo_profil || "");
            } catch (error) {
                if (!actif) return;

                setErreur(
                    error.response?.data?.message ||
                    "Impossible de récupérer votre profil."
                );
            } finally {
                if (actif) {
                    setChargement(false);
                }
            }
        };

        charger();

        return () => {
            actif = false;
        };
    }, []);

    // Rechargement du profil après modification
    const chargerProfil = async () => {
        try {
            const response = await api.get("/auth/me");
            const user = response.data.utilisateur;

            setUtilisateur(user);
            setFormulaire({
                nom: user.nom || "",
                prenom: user.prenom || "",
                email: user.email || "",
                telephone: user.telephone || "",
            });

            setApercu(user.photo_profil || "");
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                "Impossible de récupérer votre profil."
            );
        } finally {
            setChargement(false);
        }
    };

    const modifierChamp = (e) => {
        setFormulaire({
            ...formulaire,
            [e.target.name]: e.target.value,
        });
    };

    const choisirPhoto = (e) => {
        const fichier = e.target.files[0];

        if (!fichier) return;

        const formatsAutorises = ["image/jpeg", "image/png", "image/webp"];

        if (!formatsAutorises.includes(fichier.type)) {
            setErreur("Format accepté : JPG, PNG ou WEBP.");
            return;
        }

        if (fichier.size > 5 * 1024 * 1024) {
            setErreur("La photo ne doit pas dépasser 5 Mo.");
            return;
        }

        setPhoto(fichier);
        setApercu(URL.createObjectURL(fichier));
        setErreur("");
    };

    const enregistrerProfil = async (e) => {
        e.preventDefault();
        setMessage("");
        setErreur("");
        setEnregistrement(true);

        try {
            const donnees = new FormData();

            donnees.append("nom", formulaire.nom);
            donnees.append("prenom", formulaire.prenom);
            donnees.append("email", formulaire.email);
            donnees.append("telephone", formulaire.telephone);

            if (photo) {
                donnees.append("photo_profil", photo);
            }

            const response = await api.put("/auth/me", donnees);

            const userActualise = {
                ...utilisateur,
                ...response.data.utilisateur,
            };

            setUtilisateur(userActualise);
            sessionStorage.setItem("user", JSON.stringify(userActualise));

            setPhoto(null);
            setMessage("Votre profil a été modifié avec succès.");

            await chargerProfil();
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                "Erreur lors de la modification du profil."
            );
        } finally {
            setEnregistrement(false);
        }
    };

    const modifierMotDePasse = async (e) => {
        e.preventDefault();
        setMessage("");
        setErreur("");
        setEnregistrement(true);

        try {
            const response = await api.patch(
                "/auth/me/password",
                motDePasse
            );

            setMessage(response.data.message);

            setMotDePasse({
                ancien_mot_de_passe: "",
                nouveau_mot_de_passe: "",
                confirmation_mot_de_passe: "",
            });
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                "Erreur lors du changement du mot de passe."
            );
        } finally {
            setEnregistrement(false);
        }
    };

    if (chargement) {
        return <div className="profile-loading">Chargement du profil...</div>;
    }

    if (!utilisateur) {
        return <div className="profile-loading">{erreur}</div>;
    }

    return (
        <div className="profile-phone-preview">
            <div className="profile-phone-screen">
                <div className="profile-status-bar">
                    <span>Mon Quartier</span>
                    <span>● ● ●</span>
                </div>

                <main className="profile-page">
                    <header className="profile-header">
                        <div className="profile-header-top">
                            <div>
                                <h1>Mon profil</h1>
                                <p>Gérez vos informations personnelles</p>
                            </div>

                            <button
                                type="button"
                                className="profile-logout-button"
                                onClick={deconnecter}
                            >
                                Déconnexion
                            </button>
                        </div>
                    </header>

                    <div className="profile-content">
                        {message && (
                            <div className="profile-message">{message}</div>
                        )}

                        {erreur && (
                            <div className="profile-error">{erreur}</div>
                        )}

                        <section className="profile-card profile-identity">
                            <div className="profile-avatar">
                                {apercu ? (
                                    <img src={apercu} alt="Photo de profil" />
                                ) : (
                                    <span>
                                        {utilisateur.prenom?.charAt(0)}
                                        {utilisateur.nom?.charAt(0)}
                                    </span>
                                )}
                            </div>

                            <h2>{utilisateur.prenom} {utilisateur.nom}</h2>
                            <span className="profile-role">
                                {utilisateur.nom_role}
                            </span>

                            <label className="profile-photo-button">
                                Changer la photo
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={choisirPhoto}
                                />
                            </label>
                        </section>

                        <section className="profile-card">
                            <h2>Informations personnelles</h2>

                            <form onSubmit={enregistrerProfil}>
                                <label>Nom</label>
                                <input
                                    name="nom"
                                    value={formulaire.nom}
                                    onChange={modifierChamp}
                                    maxLength="100"
                                    required
                                />

                                <label>Prénom</label>
                                <input
                                    name="prenom"
                                    value={formulaire.prenom}
                                    onChange={modifierChamp}
                                    maxLength="100"
                                    required
                                />

                                <label>Adresse e-mail</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formulaire.email}
                                    onChange={modifierChamp}
                                    maxLength="150"
                                    required
                                />

                                <label>Téléphone</label>
                                <input
                                    name="telephone"
                                    value={formulaire.telephone}
                                    onChange={modifierChamp}
                                    maxLength="20"
                                />

                                <button type="submit" disabled={enregistrement}>
                                    {enregistrement
                                        ? "Enregistrement..."
                                        : "Enregistrer les modifications"}
                                </button>
                            </form>
                        </section>

                        <section className="profile-card">
                            <h2>Sécurité</h2>

                            <form onSubmit={modifierMotDePasse}>
                                <label>Ancien mot de passe</label>
                                <input
                                    type="password"
                                    value={motDePasse.ancien_mot_de_passe}
                                    onChange={(e) =>
                                        setMotDePasse({
                                            ...motDePasse,
                                            ancien_mot_de_passe: e.target.value,
                                        })
                                    }
                                    required
                                />

                                <label>Nouveau mot de passe</label>
                                <input
                                    type="password"
                                    value={motDePasse.nouveau_mot_de_passe}
                                    onChange={(e) =>
                                        setMotDePasse({
                                            ...motDePasse,
                                            nouveau_mot_de_passe: e.target.value,
                                        })
                                    }
                                    minLength="8"
                                    required
                                />

                                <label>Confirmer le nouveau mot de passe</label>
                                <input
                                    type="password"
                                    value={motDePasse.confirmation_mot_de_passe}
                                    onChange={(e) =>
                                        setMotDePasse({
                                            ...motDePasse,
                                            confirmation_mot_de_passe: e.target.value,
                                        })
                                    }
                                    minLength="8"
                                    required
                                />

                                <button type="submit" disabled={enregistrement}>
                                    Changer le mot de passe
                                </button>
                            </form>
                        </section>

                        <section className="profile-card profile-rules">
                            <h2>Règles de bonne utilisation</h2>

                            <ul>
                                <li>Publier des signalements réels et utiles.</li>
                                <li>Choisir la catégorie appropriée.</li>
                                <li>Fournir une description claire et précise.</li>
                                <li>Respecter les autres utilisateurs.</li>
                                <li>Ne pas publier de contenu insultant ou discriminatoire.</li>
                                <li>Ne pas diffuser de fausses informations.</li>
                                <li>Respecter la vie privée des personnes.</li>
                                <li>Ne pas utiliser la plateforme à des fins abusives.</li>
                            </ul>
                        </section>
                    </div>
                </main>

                <nav className="profile-navigation">
                    <Link to="/home" className="profile-nav-item">
                        <span>⌂</span>
                        <small>Accueil</small>
                    </Link>

                    <Link to="/map" className="profile-nav-item">
                        <span>◎</span>
                        <small>Carte</small>
                    </Link>

                    <Link to="/create-report" className="profile-nav-item">
                        <span>＋</span>
                        <small>Signaler</small>
                    </Link>

                    <Link to="/my-reports" className="profile-nav-item">
                        <span>▤</span>
                        <small>Mes rapports</small>
                    </Link>

                    <Link to="/profile" className="profile-nav-item active">
                        <span>👤</span>
                        <small>Profil</small>
                    </Link>
                </nav>
            </div>
        </div>
    );
}

export default Profile;
