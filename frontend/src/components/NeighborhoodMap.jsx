


import { useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

// Coordonnées approximatives d'El Khroub
const center = [36.2633, 6.6931];

// Données de démonstration des signalements
const markers = [
  {
    id: 1,
    position: [36.2650, 6.6900],
    label: "Nid-de-poule rue principale",
    category: "Voirie",
    status: "Signalé",
  },
  {
    id: 2,
    position: [36.2615, 6.6960],
    label: "Éclairage public en panne",
    category: "Éclairage",
    status: "En cours",
  },
  {
    id: 3,
    position: [36.2670, 6.6980],
    label: "Problème de distribution d'eau",
    category: "Eau",
    status: "Prise en charge",
  },
  {
    id: 4,
    position: [36.2590, 6.6910],
    label: "Déchets sur la voie publique",
    category: "Déchets",
    status: "Résolue",
  },
  {
    id: 5,
    position: [36.2640, 6.7000],
    label: "Trottoir endommagé",
    category: "Voirie",
    status: "En cours",
  },
  {
    id: 6,
    position: [36.2600, 6.6970],
    label: "Fuite d'eau",
    category: "Eau",
    status: "Signalé",
  },
  {
    id: 7,
    position: [36.2660, 6.6880],
    label: "Poubelles débordantes",
    category: "Déchets",
    status: "Prise en charge",
  },
  {
    id: 8,
    position: [36.2620, 6.6890],
    label: "Lampadaire défectueux",
    category: "Éclairage",
    status: "Résolue",
  },
];

// Icône des marqueurs
const reportIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

function NeighborhoodMap({ small = false }) {
  // États des deux filtres
  const [selectedCategory, setSelectedCategory] = useState("Toutes");
  const [selectedStatus, setSelectedStatus] = useState("Tous");

  // Filtrage automatique des signalements
  const filteredMarkers = markers.filter((marker) => {
    const matchesCategory =
      selectedCategory === "Toutes" ||
      marker.category === selectedCategory;

    const matchesStatus =
      selectedStatus === "Tous" ||
      marker.status === selectedStatus;

    return matchesCategory && matchesStatus;
  });


  return (
    <div className={`neighborhood-map ${small ? "map-small" : ""}`}>

      {/* Filtres : restent toujours visibles au-dessus de la carte */}
      <div className="map-filters">

        <div className="map-filter">
          <label htmlFor="category-filter">Catégorie</label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="Toutes">Toutes les catégories</option>
            <option value="Voirie">Voirie</option>
            <option value="Éclairage">Éclairage</option>
            <option value="Déchets">Déchets</option>
            <option value="Espace vert">Espace vert</option>
            <option value="Assainissement">Assainissement</option>
            <option value="Eau">Eau</option>
            <option value="Signalisation">Signalisation</option>
            <option value="Mobilier urbain">Mobilier urbain</option>
            <option value="Autre">Autre</option>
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
            <option value="Signalé">Signalé</option>
            <option value="En cours">En cours</option>
            <option value="Prise en charge">Prise en charge</option>
            <option value="Résolue">Résolue</option>
          </select>
        </div>

      </div>

      {/* Nombre de résultats */}
      <p className="map-results">
        {filteredMarkers.length} signalement(s) affiché(s)
      </p>

      {/* Carte indépendante des filtres */}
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

          {filteredMarkers.map((marker) => (
            <Marker
              key={marker.id}
              position={marker.position}
              icon={reportIcon}
            >
              <Popup>
                <strong>{marker.category}</strong>
                <br />
                {marker.label}
                <br />
                <strong>Statut :</strong> {marker.status}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

    </div>
  );

}

export default NeighborhoodMap;
