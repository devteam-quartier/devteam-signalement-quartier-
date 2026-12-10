
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Map.css";

// Correction des icônes Leaflet dans React
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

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

const STORAGE_KEY = "monQuartierReports";

// Centre initial de la carte
const DEFAULT_CENTER = [36.75, 5.06];

function MapResize() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => clearTimeout(timer);
  }, [map]);

  return null;
}

export default function Map() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    function loadReports() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const parsed = JSON.parse(stored || "[]");

        if (Array.isArray(parsed)) {
          setReports(parsed);
        }
      } catch (error) {
        console.error("Erreur de chargement des signalements :", error);
        setReports([]);
      }
    }

    loadReports();

    // Actualiser la carte si les données changent
    window.addEventListener("storage", loadReports);

    return () => {
      window.removeEventListener("storage", loadReports);
    };
  }, []);

  // Garder uniquement les signalements avec GPS valide
  const reportsWithLocation = reports.filter((report) => {
    const latitude = Number(report.latitude);
    const longitude = Number(report.longitude);

    return (
      report.latitude !== null &&
      report.longitude !== null &&
      report.latitude !== "" &&
      report.longitude !== "" &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  return (
    <div className="map-phone-preview">
      <div className="map-phone-screen">

        {/* Barre de statut */}
        <div className="map-status-bar">
          <span>14:37</span>
          <span>● ▮▮ Wi-Fi 87%</span>
        </div>

        <div className="map-page">

          {/* En-tête */}
          <header className="map-header">
            <Link to="/" className="map-back-link">
              ←
            </Link>

            <div>
              <h1>Carte du quartier</h1>
              <p>Les problèmes signalés autour de vous</p>
            </div>
          </header>

          {/* Informations */}
          <div className="map-info">
            <span className="map-info-icon">📍</span>

            <div>
              <strong>
                {reportsWithLocation.length} signalement
                {reportsWithLocation.length > 1 ? "s" : ""}
                {" "}sur la carte
              </strong>

              <p>
                Touchez un marqueur pour voir les détails.
              </p>
            </div>
          </div>

          {/* Carte interactive */}
          <main className="map-content">
            <MapContainer
              center={DEFAULT_CENTER}
              zoom={13}
              className="leaflet-map"
              scrollWheelZoom={true}
            >
              <MapResize />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {reportsWithLocation.map((report) => (
                <Marker
                  key={report.id}
                  position={[
                    Number(report.latitude),
                    Number(report.longitude),
                  ]}
                >
                  <Popup>
                    <div className="map-popup">
                      {report.photo && (
                        <img
                          src={report.photo}
                          alt={report.title}
                          className="map-popup-image"
                        />
                      )}

                      <span className="map-popup-category">
                        {(report.category || "AUTRE")
                          .replaceAll("_", " ")}
                      </span>

                      <h3>
                        {report.title || "Signalement"}
                      </h3>

                      <p>
                        {report.address ||
                          "Localisation non précisée"}
                      </p>

                      <span className="map-popup-status">
                        {report.status || "Signalé"}
                      </span>

                      <Link
                        to={`/reports/${report.id}`}
                        className="map-popup-link"
                      >
                        Voir les détails →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </main>

          {/* Message si aucun signalement */}
          {reportsWithLocation.length === 0 && (
            <div className="map-empty-message">
              <p>
                Aucun signalement avec une localisation GPS
                n'est disponible pour le moment.
              </p>
            </div>
          )}

          {/* Navigation inférieure */}
          <nav className="map-bottom-nav">
            <Link to="/" className="map-nav-item">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link
              to="/create-report"
              className="map-nav-item"
            >
              <span>＋</span>
              <small>Signaler</small>
            </Link>

            <Link
              to="/my-reports"
              className="map-nav-item"
            >
              <span>▤</span>
              <small>Mes signalements</small>
            </Link>
          </nav>

        </div>
      </div>
    </div>
  );
}
