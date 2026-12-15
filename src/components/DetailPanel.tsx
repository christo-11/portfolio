import { useEffect, useRef, useState } from "react";
import { Code2 } from "lucide-react";
import type { Project } from "../data/projects";
import { ProjectVisual } from "./ProjectVisual";

export function DetailPanel({ project, onSelectIndex }: { project: Project; onSelectIndex: (direction: -1 | 1) => void }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!lightboxOpen) return;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
        window.setTimeout(() => triggerRef.current?.focus(), 0);
      }
      if (event.key === "Tab") {
        const overlay = document.querySelector<HTMLElement>(".lightbox");
        const focusable = overlay?.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])');
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen]);

  const closeLightbox = () => {
    setLightboxOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  };

  return (
    <>
      <aside className="detail-panel" aria-label="Selected project details" tabIndex={0} onKeyDown={(event) => {
        if (event.key === "ArrowRight") onSelectIndex(1);
        if (event.key === "ArrowLeft") onSelectIndex(-1);
      }}>
        <div className="detail-transition" key={project.id}>
          <button ref={triggerRef} className="detail-image-button" type="button" aria-label={`Open ${project.title} image`} onClick={() => setLightboxOpen(true)}>
            <div className="detail-image-wrap"><ProjectVisual project={project} detail /></div>
          </button>
          <div className="detail-author"><span className="detail-avatar">CV</span><div><h3>{project.title}</h3><p>Christo Varghese</p></div><span className="category-chip">{project.category}</span></div>
          <p className="detail-description">{project.description}</p>
          <div className="detail-highlights"><span className="detail-label">Highlights</span><ul>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></div>
          <div className="detail-stack"><span className="detail-label">Tech stack</span><div className="detail-chips">{project.stack.map((item) => <span key={item}>{item}</span>)}</div></div>
          {project.metrics && project.metrics.length > 0 && <div className="stat-boxes">{project.metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</div>}
          <div className="detail-actions"><a className="button primary" href={project.githubUrl} target="_blank" rel="noopener noreferrer"><Code2 size={15} /> GitHub</a>{project.liveUrl && <a className="button secondary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo</a>}</div>
        </div>
      </aside>
      {lightboxOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${project.title} image preview`} onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeLightbox();
        }}>
          <button ref={closeButtonRef} className="lightbox-close" type="button" aria-label="Close image preview" onClick={closeLightbox}>Close</button>
          <img src={project.image} alt={project.imageAlt} width={1600} height={1000} decoding="async" />
        </div>
      )}
    </>
  );
}
