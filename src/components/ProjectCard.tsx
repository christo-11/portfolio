import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import type { Project } from "../data/projects";
import { useFinePointer } from "../hooks/useFinePointer";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { ProjectArt } from "./ProjectArt";

type Props = { project: Project; index: number };

function ProjectLightbox({ project, onClose }: { project: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const categoryClass = project.category === "RAG" ? "rag" : project.category === "AI/ML" ? "ml" : "web";

  useEffect(() => {
    const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      activeElement?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} image preview`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button ref={closeRef} type="button" onClick={onClose}>Close image</button>
      {project.image
        ? <img src={project.image} alt={project.imageAlt} width="1600" height="1000" decoding="async" />
        : <div className={`project-art project-art--${categoryClass}`}><ProjectArt project={project} /></div>}
    </div>,
    document.body
  );
}

export function ProjectCard({ project, index }: Props) {
  const cardRef = useRef<HTMLElement>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const categoryClass = project.category === "RAG" ? "rag" : project.category === "AI/ML" ? "ml" : "web";
  const projectNumber = String(index + 1).padStart(2, "0");
  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  function updateSpotlight(event: PointerEvent<HTMLElement>) {
    if (!finePointer || reducedMotion) return;
    const card = cardRef.current;
    if (!card) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--mouse-x", `${x * 100}%`);
    card.style.setProperty("--mouse-y", `${y * 100}%`);
    card.style.setProperty("--tilt-x", `${(0.5 - y) * 12}deg`);
    card.style.setProperty("--tilt-y", `${(x - 0.5) * 14}deg`);
  }

  function resetSpotlight() {
    const card = cardRef.current;
    card?.style.setProperty("--tilt-x", "0deg");
    card?.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <>
      <article
        ref={cardRef}
        className="project-card glass-card"
        data-film-card=""
        onPointerMove={updateSpotlight}
        onPointerLeave={resetSpotlight}
      >
        <div className={`project-art project-art--${categoryClass}`}>
          {project.image
            ? <img src={project.image} alt={project.imageAlt} width="1600" height="1000" loading="lazy" decoding="async" />
            : <ProjectArt project={project} />}
          <span className="project-tag">{project.category}</span>
          <span className="project-index" aria-hidden="true">{projectNumber}</span>
          <button
            type="button"
            className="project-art-open"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Open ${project.title} image`}
          />
        </div>
        <h3>{project.title}</h3>
        <p className="project-subtitle">{project.subtitle}</p>
        <p className="project-description">{project.description}</p>
        <div className="chip-list" aria-label="Technology stack">
          {project.stack.map((item) => <span key={item}>{item}</span>)}
        </div>
        <div className="button-row">
          <a className="button button--primary" href={project.githubUrl} target="_blank" rel="noopener noreferrer">View code ↗</a>
          <a className="button" href="#contact">Discuss</a>
        </div>
      </article>
      {lightboxOpen && <ProjectLightbox project={project} onClose={closeLightbox} />}
    </>
  );
}
