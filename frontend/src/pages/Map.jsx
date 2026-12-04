import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import Navbar from "../components/Navbar";
import NeighborhoodMap from "../components/NeighborhoodMap";

function MapPage({ visitor = false }) {
  return (
    <main className="app-shell citizen-shell map-screen-shell">
      <header className="main-header map-header">
        <Brand compact />
        <div className="header-actions">
          {visitor ? <span className="visitor-badge">Visiteur</span> : <span className="header-avatar">K</span>}
        </div>
      </header>

      <section className="map-title-row">
        <div><h1>Carte du quartier</h1><p>Les signalements autour de vous</p></div>
        <button className="round-action" type="button" aria-label="Filtres">☷</button>
      </section>

      <div className="map-filter-row">
        <button className="filter-chip filter-selected" type="button">Tous</button>
        <button className="filter-chip" type="button">Voirie</button>
        <button className="filter-chip" type="button">Éclairage</button>
        <button className="filter-chip" type="button">Eau</button>
      </div>

      <section className="full-map-wrap">
        <NeighborhoodMap />
        <button className="map-locate" type="button" aria-label="Ma position">◎</button>
        <button className="map-zoom" type="button" aria-label="Zoom">＋<span>−</span></button>
      </section>

      <div className="map-legend">
        <span><i className="legend-dot dot-orange" /> Signalé</span>
        <span><i className="legend-dot dot-purple" /> En cours</span>
        <span><i className="legend-dot dot-green" /> Résolu</span>
      </div>

      <section className="section-block map-recent-section">
        <div className="section-heading">
          <div><h2>Les derniers signalements</h2><p>Dans le quartier Centre-ville</p></div>
          <Link className="see-all" to={visitor ? "/visitor" : "/"}>Accueil</Link>
        </div>
        <article className="map-report-row">
          <span className="map-report-icon road-symbol">⌁</span>
          <div><h3>Nid-de-poule rue Didouche Mourad</h3><p><span className="status-pill status-progress">En cours</span> · Il y a 2 h</p></div>
          <span className="row-chevron">›</span>
        </article>
        <article className="map-report-row">
          <span className="map-report-icon light-symbol">✧</span>
          <div><h3>Éclairage public en panne</h3><p><span className="status-pill status-new">Signalé</span> · Hier</p></div>
          <span className="row-chevron">›</span>
        </article>
      </section>

      <Navbar active="map" visitor={visitor} />
    </main>
  );
}

export default MapPage;
