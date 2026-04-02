import dayjs from "dayjs";
import { useState } from "react";

const ProjectCard = ({
  projectId,
  projectType,
  clientName,
  startDate,
  budget,
  imageUrl,
  status,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);
  const formattedDate = startDate ? dayjs(startDate).format("DD/MM/YYYY") : "-";
  const normalizedStatus = String(status || "ongoing").toLowerCase();
  const statusClass = `status-badge status-badge--${normalizedStatus}`;

  return (
    <>
      <article className="project-card">
        <div className="project-grid">
          <div className="project-field">
            <span className="project-label">Client</span>
            <span className="project-value">{clientName}</span>
          </div>
          <div className="project-field">
            <span className="project-label">Budget</span>
            <span className="project-value">{budget}</span>
          </div>
          <div className="project-field">
            <span className="project-label">Project type</span>
            <span className="project-value">{projectType}</span>
          </div>
          <div className="project-field">
            <span className="project-label">Start date</span>
            <span className="project-value">{formattedDate}</span>
          </div>
          <div className="project-field">
            <span className="project-label">Status</span>
            <span className={statusClass}>{normalizedStatus}</span>
          </div>
        </div>
        <div className="project-side">
          <button type="button" className="image-btn" onClick={() => setOpen(true)}>
            <img src={imageUrl} alt={clientName} className="project-image" />
          </button>
          <button
            type="button"
            className="btn btn--danger btn--block"
            onClick={() => onDelete?.(projectId)}
          >
            Delete
          </button>
          <p className="secondary-copy">Open image preview</p>
        </div>
      </article>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal-content" onClick={(event) => event.stopPropagation()}>
            <div className="dashboard-toolbar" style={{ marginBottom: 14 }}>
              <div className="header-stack">
                <p className="section-kicker">Preview</p>
                <h3 className="section-title" style={{ fontSize: "1.2rem" }}>
                  {clientName}
                </h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            <img src={imageUrl} alt={clientName} className="modal-image" />
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectCard;
