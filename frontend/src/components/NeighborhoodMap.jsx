import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";
import L from "leaflet";
import api from "../services/api";

const center = [36.2633, 6.6931];

const reportIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});

const statusLabels = {
  SIGNALE: "Signalé",
  VALIDE: "Validé",
  PRIS_EN_CHARGE: "Pris en charge",
  EN_COURS: "En cours",
  RESOLU: "Résolu"
};

function NeighborhoodMap({ small = false }) {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Toutes");
  const [selectedStatus, setSelectedStatus] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const categoriesResponse = await api.get(
          "/signalements/categories"
        );

        if (!active) return;

        setCategories(
          categoriesResponse.data.map(
            (category) => category.nom_categorie
          )
        );
      } catch (err) {
        console.error("Erreur chargement catégories :", err);
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get("/signalements/carte");

        if (!active) return;

        const validReports = response.data
          .map((report) => ({
            ...report,
            latitude: Number(report.latitude),
            longitude: Number(report.longitude)
          }))
          .filter(
            (report) =>
              Number.isFinite(report.latitude) &&
              Number.isFinite(report.longitude) &&
              report.latitude >= -90 &&
              report.latitude <= 90 &&
              report.longitude >= -180 &&
              report.longitude <= 180
          );

        setReports(validReports);
      } catch (err) {
        if (!active) return;

        console.error("Erreur chargement carte :", err);

        setError(
          err.response?.data?.message ||
          "Impossible de charger les signalements."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, []);

  const filteredReports = reports.filter((report) => {
    const matchesCategory =
      selectedCategory === "Toutes" ||
      report.category === selectedCategory;

    const matchesStatus =
      selectedStatus === "Tous" ||
      report.status === selectedStatus;

    return matchesCategory && matchesStatus;
  });

  return (
    <div className={`neighborhood-map ${small ? "map-small" : ""}`}>
      <div className="map-filters">
        <div className="map-filter">
          <label htmlFor="category-filter">Catégorie</label>

          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="Toutes">Toutes les catégories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="map-filter">
          <label htmlFor="status-filter">Statut</label>

          <select
            id="status-filter"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="Tous">Tous les statuts</option>

            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="map-results">
        {loading
          ? "Chargement des signalements..."
          : `${filteredReports.length} signalement(s) affiché(s)`}
      </p>

      {error && <p className="map-error">{error}</p>}

      <div className="map-display">
        <MapContainer
          center={center}
          zoom={14}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredReports.map((report) => (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={reportIcon}
            >
              <Popup>
                <strong>{report.category}</strong>
                <br />
                <strong>{report.title}</strong>
                <br />
                {report.description}
                <br />
                <strong>Statut :</strong>{" "}
                {statusLabels[report.status] || report.status}
                <br />

                {report.address && (
                  <>
                    <strong>Adresse :</strong> {report.address}
                    <br />
                  </>
                )}

                {report.neighborhood && (
                  <>
                    <strong>Quartier :</strong> {report.neighborhood}
                  </>
                )}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

export default NeighborhoodMap;