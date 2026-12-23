
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import BottomNavbar from "../components/BottomNavbar";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import "./CreateReport.css";

// Configuration de l'icône du marqueur Leaflet
const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

// Catégories de signalement
const categories = [
  "VOIRIE",
  "ECLAIRAGE_PUBLIC",
  "DECHETS",
  "ESPACES_VERTS",
  "ASSAINISSEMENT",
  "EAU",
  "SIGNALISATION",
  "MOBILIER_URBAIN",
  "AUTRE",
];

// Déplacer la carte lorsque la position change
function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    map.setView(position, 15);
  }, [position, map]);

  return null;
}

// Permet de déplacer le marqueur en cliquant sur la carte
function MapClickHandler({ setPosition, setAddress }) {
  useMapEvents({
    click(event) {
      const latitude = event.latlng.lat;
      const longitude = event.latlng.lng;

      setPosition([latitude, longitude]);

      setAddress(
        `Latitude : ${latitude.toFixed(6)}, Longitude : ${longitude.toFixed(6)}`
      );
    },
  });

  return null;
}

function CreateReport() {
  const navigate = useNavigate();

  // États du formulaire
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("VOIRIE");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState("");
  const [address, setAddress] = useState("");
  const [hideName, setHideName] = useState(false);

  // Position initiale : Béjaïa
  const [position, setPosition] = useState([36.75, 5.06]);

  // État de la recherche
  const [searching, setSearching] = useState(false);

  // Rechercher une ville ou une adresse
  const handleSearchLocation = async () => {
    if (!address.trim()) {
      alert("Veuillez saisir une ville ou une adresse.");
      return;
    }

    try {
      setSearching(true);

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=dz&q=${encodeURIComponent(address)}`
      );

      if (!response.ok) {
        throw new Error("Erreur lors de la recherche.");
      }

      const data = await response.json();

      if (data.length === 0) {
        alert("Aucune localisation trouvée.");
        return;
      }

      const latitude = parseFloat(data[0].lat);
      const longitude = parseFloat(data[0].lon);

      setPosition([latitude, longitude]);
      setAddress(data[0].display_name);
    } catch (error) {
      console.error("Erreur de recherche :", error);

      alert("Impossible de rechercher cette localisation.");
    } finally {
      setSearching(false);
    }
  };

  // Ajouter et compresser une photo
  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Veuillez sélectionner une image.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");

        const maxSize = 1200;
        let width = image.width;
        let height = image.height;

        if (width > maxSize || height > maxSize) {
          const ratio = Math.min(
            maxSize / width,
            maxSize / height
          );

          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
          alert("Impossible de traiter cette photo.");
          return;
        }

        context.drawImage(image, 0, 0, width, height);

        const compressedPhoto = canvas.toDataURL(
          "image/jpeg",
          0.7
        );

        setPhoto(compressedPhoto);
      };

      image.onerror = () => {
        alert("Impossible de lire cette image.");
      };

      image.src = reader.result;
    };

    reader.onerror = () => {
      alert("Erreur lors de la lecture de la photo.");
    };

    reader.readAsDataURL(file);
  };

  // Obtenir la position GPS et déplacer la carte
  const handleGPS = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas disponible.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const latitude = result.coords.latitude;
        const longitude = result.coords.longitude;

        setPosition([latitude, longitude]);

        setAddress(
          `Latitude : ${latitude.toFixed(6)}, Longitude : ${longitude.toFixed(6)}`
        );
      },
      () => {
        alert(
          "Impossible d'obtenir votre position. Vérifiez l'autorisation GPS."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  // Passer à l'étape suivante
  const nextStep = () => {
    if (step === 1) {
      if (!category || !title.trim() || !description.trim()) {
        alert(
          "Veuillez remplir la catégorie, le titre et la description."
        );
        return;
      }
    }

    if (step === 2 && !address.trim()) {
      alert(
        "Veuillez saisir une adresse ou utiliser votre position GPS."
      );
      return;
    }

    setStep((previous) => Math.min(previous + 1, 3));
  };

  // Revenir à l'étape précédente
  const previousStep = () => {
    setStep((previous) => Math.max(previous - 1, 1));
  };

  // Enregistrer le signalement
  const saveReport = () => {
    const newReport = {
      id: Date.now(),
      category,
      title: title.trim(),
      description: description.trim(),
      photo,
      address: address.trim(),
      latitude: position[0],
      longitude: position[1],
      hideName,
      status: "Signalé",
      createdAt: new Date().toLocaleDateString("fr-FR"),
    };

    try {
      const storedReports = localStorage.getItem(
        "monQuartierReports"
      );

      let existingReports = [];

      if (storedReports) {
        const parsedReports = JSON.parse(storedReports);

        if (Array.isArray(parsedReports)) {
          existingReports = parsedReports;
        }
      }

      const updatedReports = [
        newReport,
        ...existingReports,
      ];

      localStorage.setItem(
        "monQuartierReports",
        JSON.stringify(updatedReports)
      );

      alert("Votre signalement a été enregistré avec succès !");

      navigate("/my-reports");
    } catch (error) {
      console.error("Erreur d'enregistrement :", error);

      alert(
        "Impossible d'enregistrer le signalement : " +
          error.message
      );
    }
  };

  return (
    <div className="report-phone-preview">
      <div className="report-phone-screen">
        <div className="report-status-bar">
          <span>14:37</span>
          <span>Wi-Fi　87%</span>
        </div>

        <div className="report-page">
          <header className="report-header">
            <div>
              <h1>Nouveau signalement</h1>
            </div>

            <Link
              to="/"
              className="report-close"
              aria-label="Fermer"
            >
              ×
            </Link>
          </header>

          {/* Progression */}
          <div className="report-progress">
            {[1, 2, 3].map((number) => (
              <div
                key={number}
                className={
                  number <= step
                    ? "progress-segment active"
                    : "progress-segment"
                }
              />
            ))}
          </div>

          <p className="report-step-label">
            Étape {step} sur 3 ·{" "}
            {step === 1
              ? "Le problème"
              : step === 2
              ? "La localisation"
              : "Vérification"}
          </p>

          <main className="report-content">
            {/* ÉTAPE 1 */}
            {step === 1 && (
              <section>
                <div className="report-field">
                  <label htmlFor="category">Catégorie</label>

                  <select
                    id="category"
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value)
                    }
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="report-field">
                  <label htmlFor="report-title">Titre</label>

                  <input
                    id="report-title"
                    type="text"
                    placeholder="Ex. : lampadaire en panne"
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                  />
                </div>

                <div className="report-field">
                  <label htmlFor="description">
                    Description
                  </label>

                  <textarea
                    id="description"
                    placeholder="Décrivez le problème en quelques mots..."
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    rows={5}
                  />
                </div>

                <div className="report-field">
                  <label className="photo-upload">
                    <span>📷</span>
                    <strong>Ajouter une photo</strong>
                    <small>Aperçu uniquement</small>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhoto}
                    />
                  </label>

                  {photo && (
                    <div className="photo-preview">
                      <img
                        src={photo}
                        alt="Aperçu du problème"
                      />

                      <button
                        type="button"
                        onClick={() => setPhoto("")}
                      >
                        Supprimer la photo
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ÉTAPE 2 */}
            {step === 2 && (
              <section>
                <div className="report-field">
                  <label htmlFor="address">
                    Adresse ou ville
                  </label>

                  <input
                    id="address"
                    type="text"
                    placeholder="Ex. : Béjaïa, quartier..."
                    value={address}
                    onChange={(event) =>
                      setAddress(event.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="search-location-button"
                    onClick={handleSearchLocation}
                    disabled={searching}
                  >
                    {searching
                      ? "Recherche en cours..."
                      : "Rechercher cette ville sur la carte"}
                  </button>
                </div>

                <button
                  type="button"
                  className="gps-button"
                  onClick={handleGPS}
                >
                  <span>⌖</span>
                  Utiliser ma position GPS
                </button>

                {/* Carte interactive */}
                <div className="report-map-container">
                  <MapContainer
                    center={position}
                    zoom={13}
                    scrollWheelZoom={true}
                    className="report-map"
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapUpdater position={position} />

                    <MapClickHandler
                      setPosition={setPosition}
                      setAddress={setAddress}
                    />

                    <Marker position={position} />
                  </MapContainer>
                </div>

                <div className="location-info">
                  <strong>📍 Localisation du problème</strong>
                  <p>
                    Recherchez une ville ou cliquez directement
                    sur la carte pour choisir l'emplacement.
                    Vous pouvez également utiliser votre GPS.
                  </p>
                </div>
              </section>
            )}

            {/* ÉTAPE 3 */}
            {step === 3 && (
              <section>
                <div className="summary-card">
                  <div className="summary-heading">
                    <h2>Résumé du signalement</h2>

                    <span className="report-status">
                      Signalé
                    </span>
                  </div>

                  <div className="summary-item">
                    <span>Catégorie</span>
                    <strong>
                      {category.replaceAll("_", " ")}
                    </strong>
                  </div>

                  <div className="summary-item">
                    <span>Titre</span>
                    <strong>{title}</strong>
                  </div>

                  <div className="summary-item">
                    <span>Description</span>
                    <p>{description}</p>
                  </div>

                  <div className="summary-item">
                    <span>Localisation</span>
                    <p>{address}</p>
                  </div>

                  {photo && (
                    <div className="summary-photo">
                      <span>Photo ajoutée</span>
                      <img
                        src={photo}
                        alt="Photo du signalement"
                      />
                    </div>
                  )}
                </div>

                <label className="anonymous-option">
                  <input
                    type="checkbox"
                    checked={hideName}
                    onChange={(event) =>
                      setHideName(event.target.checked)
                    }
                  />

                  <span>
                    <strong>
                      Masquer mon nom publiquement
                    </strong>
                    <small>
                      Mon identité ne sera pas affichée avec
                      le signalement.
                    </small>
                  </span>
                </label>
              </section>
            )}

            {/* Boutons */}
            <div className="report-actions">
              {step > 1 && (
                <button
                  type="button"
                  className="report-back-button"
                  onClick={previousStep}
                >
                  Retour
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  className="report-next-button"
                  onClick={nextStep}
                >
                  Continuer <span>→</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="report-next-button"
                  onClick={saveReport}
                >
                  Enregistrer le signalement
                </button>
              )}
            </div>
          </main>
          <BottomNavbar />
        </div>
      </div>
    </div>
  );
}

export default CreateReport;
