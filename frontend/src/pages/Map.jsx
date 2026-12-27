
import { Link } from "react-router-dom";
import BottomNavbar from "../components/BottomNavbar";
import NeighborhoodMap from "../components/NeighborhoodMap";
import "./Map.css";

export default function Map() {
  return (
    <div className="map-phone-preview">
      <div className="map-phone-screen">

        <div className="map-status-bar">
          <span>14:37</span>
          <span>● ▮▮ Wi-Fi 87%</span>
        </div>

        <div className="map-page">

          <header className="map-header">
            <Link to="/home" className="map-back-link">
              ←
            </Link>

            <div>
              <strong>Carte des signalements</strong>
              <p>
                Touchez un marqueur pour voir les détails.
              </p>
            </div>
          </header>

          <main className="map-content">
            <NeighborhoodMap />
          </main>

          <BottomNavbar />

        </div>
      </div>
    </div>
  );
}
