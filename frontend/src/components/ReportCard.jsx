
import { Link } from "react-router-dom";

const statusClass = (status = "Signalé") =>
  status.toLowerCase().replaceAll(" ", "-");

export default function ReportCard({ report }) {
  return (
    <Link
      to={`/reports/${report.id}`}
      className="report-card"
    >
      <div className="report-card-image">
        {report.photo ? (
          <img src={report.photo} alt={report.title} />
        ) : (
          <div className="report-image-placeholder">📍</div>
        )}
      </div>

      <div className="report-card-content">
        <span className={`status-badge status-${statusClass(report.status)}`}>
          {report.status || "Signalé"}
        </span>

        <h3>{report.title || "Signalement sans titre"}</h3>

        <p className="report-card-address">
          📍 {report.address || "Localisation non précisée"}
        </p>

        <div className="report-card-footer">
          <span>
            {report.createdAt
              ? new Date(report.createdAt).toLocaleDateString("fr-FR")
              : "Date inconnue"}
          </span>

          <span>♡ {report.supports?.length || 0}</span>
        </div>
      </div>
    </Link>
  );
}
