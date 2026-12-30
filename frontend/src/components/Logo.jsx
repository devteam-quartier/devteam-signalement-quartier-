
function Logo({ espace = "citoyen" }) {
  return (
    <>
      <style>{`
        .app-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #1e293b;
          cursor: default;
        }

        .app-logo-icon {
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

        .app-logo-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .app-logo-text strong {
          font-size: 16px;
          font-weight: 800;
          color: #1e3a8a;
        }

        .app-logo-text strong span {
          color: #2563eb;
        }

        .app-logo-text small {
          font-size: 10px;
          color: #64748b;
        }
      `}</style>

      <div className="app-logo">
        <span className="app-logo-icon">📍</span>

        <div className="app-logo-text">
          <strong>
            Chouf <span>problème</span>
          </strong>
          <small>
            {espace === "agent" ? "Espace agent" : "Espace citoyen"}
          </small>
        </div>
      </div>
    </>
  );
}

export default Logo;
