import { Code2, Heart } from "lucide-react";
import type { Project } from "../data/projects";
import { ProjectVisual } from "./ProjectVisual";

export function ProjectCard({ project, selected, onSelect }: { project: Project; selected: boolean; onSelect: () => void }) {
  return (
    <article
      className={`project-card ${selected ? "selected" : ""}`}
      tabIndex={0}
      role="button"
      aria-label={`View ${project.title} details`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="project-image">
        <ProjectVisual project={project} />
        <span className="tech-pill">{project.category}</span>
        <button className="card-heart" type="button" aria-label={`Save ${project.title}`} onClick={(event) => event.stopPropagation()}><Heart size={13} /></button>
      </div>
      <div className="project-author">
        <span className="card-avatar">CV</span>
        <div><h3>{project.title}</h3><p>{project.subtitle}</p></div>
      </div>
      <div className="project-card-tags">{project.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>
      <div className="project-card-actions">
        <a className="card-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}><Code2 size={14} /> GitHub</a>
        {project.liveUrl && <a className="card-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>Live demo</a>}
      </div>
    </article>
  );
}
