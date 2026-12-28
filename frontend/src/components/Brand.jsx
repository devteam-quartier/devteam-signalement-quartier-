
import { Link } from "react-router-dom";

function Brand({ compact = false, sansLien = false }) {
  const Cadre = sansLien ? "div" : Link;

  return (
    <>
      <style>{`
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #1e293b;
          width: fit-content;
        }

        .brand-mark {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eff6ff;
          border-radius: 13px;
          font-size: 22px;
          flex-shrink: 0;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .brand-name {
          font-size: 16px;
          font-weight: 800;
          color: #1e3a8a;
          line-height: 1.2;
        }

        .brand-name span {
          color: #2563eb;
        }

        .brand-subtitle {
          font-size: 10px;
          color: #64748b;
          font-weight: 400;
        }

        .brand-compact .brand-subtitle {
          display: none;
        }
      `}</style>

      <Cadre {...(!sansLien && { to: "/" })} className={`brand ${compact ? "brand-compact" : ""}`}>
        <span className="brand-mark" aria-hidden="true">
          📍
        </span>

        <span className="brand-text">
          <span className="brand-name">
            Chouf <span>problème</span>
          </span>

        </span>
      </Cadre>
    </>
  );
}

export default Brand;
