import { useEffect, useState } from "react";
import type { Project } from "../data/projects";

export function ProjectVisual({ project, detail = false }: { project: Project; detail?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [project.id, project.image]);

  if (project.image && !failed) {
    return (
      <>
        {!loaded && <span className="project-image-skeleton" aria-hidden="true" />}
        <img
          className={detail ? "project-visual-image detail" : "project-visual-image"}
          src={project.image}
          alt={project.imageAlt}
          width={1600}
          height={1000}
          loading={detail ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      </>
    );
  }

  if (project.category === "RAG") {
    return (
      <svg className="project-visual-svg" viewBox="0 0 228 185" role="img" aria-label="Document to answer RAG workflow">
        <rect width="228" height="185" rx="12" fill="var(--visual-rag)" />
        <g fill="none" stroke="var(--lime)" strokeWidth="2">
          <rect x="18" y="48" width="48" height="62" rx="6" fill="rgba(10,15,44,.42)" />
          <rect x="90" y="28" width="48" height="62" rx="6" fill="rgba(10,15,44,.42)" />
          <circle cx="184" cy="91" r="28" fill="rgba(10,15,44,.42)" />
        </g>
        <path d="M66 79h24M138 59l20 18M138 81l18 10" fill="none" stroke="var(--cyan)" strokeWidth="2" />
        <g fill="var(--lime)" fontFamily="Inter" fontSize="9"><rect x="29" y="65" width="26" height="3" rx="1"/><rect x="29" y="76" width="20" height="3" rx="1"/><rect x="101" y="45" width="26" height="3" rx="1"/><rect x="101" y="56" width="20" height="3" rx="1"/></g>
        <text x="184" y="95" textAnchor="middle" fill="var(--text)" fontSize="11" fontFamily="Orbitron">Answer</text>
      </svg>
    );
  }

  if (project.category === "Full Stack") {
    return (
      <svg className="project-visual-svg" viewBox="0 0 228 185" role="img" aria-label="Full-stack browser and database architecture">
        <rect width="228" height="185" rx="12" fill="var(--visual-full)" />
        <rect x="18" y="24" width="192" height="118" rx="8" fill="rgba(10,15,44,.58)" stroke="rgba(255,255,255,.18)" />
        <rect x="18" y="24" width="192" height="18" rx="8" fill="rgba(255,255,255,.08)" />
        <circle cx="31" cy="33" r="2.5" fill="var(--lime)" /><circle cx="40" cy="33" r="2.5" fill="var(--cyan)" />
        <rect x="32" y="55" width="92" height="10" rx="3" fill="var(--lime)" opacity=".78" />
        <rect x="32" y="75" width="68" height="38" rx="5" fill="rgba(124,58,237,.55)" />
        <rect x="108" y="75" width="88" height="38" rx="5" fill="rgba(255,255,255,.09)" />
        <ellipse cx="152" cy="91" rx="22" ry="7" fill="var(--cyan)" opacity=".72" />
        <path d="M130 91v18c0 4 10 7 22 7s22-3 22-7V91" fill="none" stroke="var(--cyan)" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg className="project-visual-svg" viewBox="0 0 228 185" role="img" aria-label="Machine learning chart and model evaluation">
      <rect width="228" height="185" rx="12" fill="var(--visual-ai)" />
      <g fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1"><path d="M30 145h168M30 115h168M30 85h168M30 55h168" /></g>
      <g fill="var(--cyan)" opacity=".8"><rect x="42" y="122" width="18" height="23" rx="3"/><rect x="72" y="102" width="18" height="43" rx="3"/><rect x="102" y="82" width="18" height="63" rx="3"/><rect x="132" y="92" width="18" height="53" rx="3"/></g>
      <path d="M42 112l30-18 30-24 30 12 30-34 28-10" fill="none" stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="var(--lime)"><circle cx="42" cy="112" r="3"/><circle cx="72" cy="94" r="3"/><circle cx="102" cy="70" r="3"/><circle cx="132" cy="82" r="3"/><circle cx="162" cy="48" r="3"/><circle cx="190" cy="38" r="3"/></g>
    </svg>
  );
}
