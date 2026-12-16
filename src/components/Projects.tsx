import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { projects } from "../data/projects";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { ProjectCard } from "./ProjectCard";
import { Reveal } from "./Reveal";

export function Projects() {
  const stripRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  const updateFilmStrip = useCallback(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const bounds = strip.getBoundingClientRect();
    const center = bounds.left + bounds.width / 2;
    const halfWidth = Math.max(bounds.width / 2, 1);
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    strip.querySelectorAll<HTMLElement>(".film-card").forEach((card, index) => {
      const cardBounds = card.getBoundingClientRect();
      const distance = cardBounds.left + cardBounds.width / 2 - center;
      const normalized = Math.max(-1, Math.min(1, distance / halfWidth));
      const absolute = Math.abs(normalized);
      if (Math.abs(distance) < nearestDistance) {
        nearestDistance = Math.abs(distance);
        nearestIndex = index;
      }
      card.style.transform = reducedMotion ? "none" : `rotateY(${-normalized * 20}deg) scale(${1 - absolute * 0.09})`;
      card.style.opacity = String(1 - absolute * 0.4);
    });

    setActiveIndex((current) => current === nearestIndex ? current : nearestIndex);
    const maxScroll = strip.scrollWidth - strip.clientWidth;
    const progress = maxScroll > 0 ? Math.max(0.08, strip.scrollLeft / maxScroll) : 1;
    controlsRef.current?.style.setProperty("--film-progress", String(progress));
  }, [reducedMotion]);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    let frame = 0;
    const requestUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateFilmStrip);
    };
    requestUpdate();
    strip.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      strip.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [updateFilmStrip]);

  const move = (direction: -1 | 1) => {
    const strip = stripRef.current;
    const firstCard = strip?.querySelector<HTMLElement>(".film-card");
    if (!strip || !firstCard) return;
    strip.scrollBy({
      left: direction * (firstCard.offsetWidth + 22),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
  };

  const counter = `${String(activeIndex + 1).padStart(2, "0")}/${String(projects.length).padStart(2, "0")}`;

  return (
    <section className="scene" id="projects" data-scene="Work" aria-labelledby="projects-title">
      <span className="ghost-number" aria-hidden="true">04</span>
      <div className="scene-wrap">
        <Reveal delay={0}>
          <p className="eyebrow">04 / selected work</p>
          <h2 className="scene-title" id="projects-title"><span>Projects in <em className="lime" style={{ fontStyle: "normal" }}>3D</em></span></h2>
        </Reveal>
        <div
          ref={stripRef}
          className="project-strip"
          tabIndex={0}
          aria-label="Projects, scroll sideways"
          onKeyDown={handleKeyDown}
        >
          {projects.map((project, index) => (
            <div className="film-card" key={project.id}>
              <ProjectCard project={project} index={index} />
            </div>
          ))}
        </div>
        <div className="film-controls" ref={controlsRef}>
          <button type="button" onClick={() => move(-1)} aria-label="Previous project">←</button>
          <div className="film-progress" aria-label="Project strip progress"><span /></div>
          <span className="film-counter" aria-live="polite">{counter}</span>
          <button type="button" onClick={() => move(1)} aria-label="Next project">→</button>
        </div>
      </div>
    </section>
  );
}
