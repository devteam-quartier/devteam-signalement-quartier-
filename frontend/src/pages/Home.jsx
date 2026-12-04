import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import Navbar from "../components/Navbar";
import NeighborhoodMap from "../components/NeighborhoodMap";

function Home({ visitor = false }) {
  return (
    <main className="app-shell citizen-shell">
      <header className="main-header">
        <Brand compact />
        <div className="header-actions">
          {visitor ? <span className="visitor-badge">Visiteur</span> : <span className="header-avatar">K</span>}
        </div>
      </header>

      <section className="home-welcome">
        <span className="eyebrow">{visitor ? "DÉCOUVRIR MON QUARTIER" : "VOTRE ESPACE CITOYEN"}</span>
        <h1>{visitor ? "Explorez votre quartier." : "Bienvenue dans votre quartier."}</h1>
        <p>{visitor ? "Consultez les signalements et découvrez ce qui se passe autour de vous." : "Ensemble, améliorons notre cadre de vie."}</p>
        <Link className="primary-button report-cta" to={visitor ? "/login" : "/map"}>
          <span className="cta-plus">＋</span> Signaler un problème
        </Link>
      </section>

      <section className="section-block nearby-section">
        <div className="section-heading">
          <div>
            <h2>Les signalements autour de vous</h2>
            <p>Découvrez les problèmes près de votre quartier</p>
          </div>
          <Link className="see-all" to={visitor ? "/visitor/map" : "/map"}>Tout voir</Link>
        </div>
        <div className="view-switch" aria-label="Affichage des signalements">
          <Link className="view-option selected" to={visitor ? "/visitor/map" : "/map"}>⌖ Carte</Link>
          <Link className="view-option" to={visitor ? "/visitor/map" : "/map"}>☷ Liste</Link>
        </div>
        <NeighborhoodMap small />
        <div className="map-caption"><span className="caption-dot" /> Centre-ville <span>•</span> Signalements récents</div>
      </section>

      <section className="section-block categories-section">
        <div className="section-heading">
          <div><h2>Parcourir les catégories</h2><p>Filtrez les signalements par type</p></div>
        </div>
        <div className="category-list">
          <div className="category-row"><span className="category-symbol road-symbol">⌁</span><span>Voirie et routes</span><span className="category-chevron">›</span></div>
          <div className="category-row"><span className="category-symbol light-symbol">✧</span><span>Éclairage public</span><span className="category-chevron">›</span></div>
          <div className="category-row"><span className="category-symbol water-symbol">⌁</span><span>Eau et assainissement</span><span className="category-chevron">›</span></div>
          <div className="category-row"><span className="category-symbol clean-symbol">♧</span><span>Propreté et déchets</span><span className="category-chevron">›</span></div>
        </div>
      </section>

      <section className="section-block recent-section">
        <div className="section-heading">
          <div><h2>Les derniers signalements</h2><p>Activité récente du quartier</p></div>
          <Link className="see-all" to={visitor ? "/visitor/map" : "/map"}>Tout voir</Link>
        </div>
        <article className="report-card">
          <div className="report-photo photo-road"><span>Voirie</span></div>
          <div className="report-info">
            <span className="status-pill status-progress">En cours</span>
            <h3>Nid-de-poule rue Didouche Mourad</h3>
            <p>Centre-ville · Il y a 2 h</p>
          </div>
        </article>
        <article className="report-card">
          <div className="report-photo photo-light"><span>Éclairage</span></div>
          <div className="report-info">
            <span className="status-pill status-new">Signalé</span>
            <h3>Éclairage public en panne</h3>
            <p>Centre-ville · Hier</p>
          </div>
        </article>
      </section>

      <Navbar active="home" visitor={visitor} />
    </main>
  );
}

export default Home;
