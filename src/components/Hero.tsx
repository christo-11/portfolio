import { useEffect, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Reveal } from "./Reveal";

const roles = ["AI/ML Engineer", "Full Stack Developer", "RAG Systems Builder", "Model → API → UI"];
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function useScrambledName(name: string, enabled: boolean, reducedMotion: boolean) {
  const [text, setText] = useState(reducedMotion ? name : "");

  useEffect(() => {
    if (!enabled) return;
    if (reducedMotion) {
      setText(name);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 1100;
    const animate = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const resolved = Math.floor(progress * name.length);
      setText(name.split("").map((character, index) => {
        if (index < resolved) return character;
        return alphabet[Math.floor(Math.random() * alphabet.length)];
      }).join(""));
      if (progress < 1) frame = requestAnimationFrame(animate);
      else setText(name);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [enabled, name, reducedMotion]);

  return text || name;
}

export function Hero({ ready }: { ready: boolean }) {
  const reducedMotion = useReducedMotion();
  const [role, setRole] = useState(roles[0]);
  const firstName = useScrambledName("CHRISTO", ready, reducedMotion);
  const lastName = useScrambledName("VARGHESE", ready, reducedMotion);

  useEffect(() => {
    if (!ready || reducedMotion) return;
    let roleIndex = 0;
    let timer = 0;
    let cancelled = false;
    const typeRole = (text: string, position: number) => {
      if (cancelled) return;
      setRole(text.slice(0, position));
      if (position <= text.length) {
        timer = window.setTimeout(() => typeRole(text, position + 1), 55);
      } else {
        timer = window.setTimeout(() => eraseRole(text.length), 1500);
      }
    };
    const eraseRole = (position: number) => {
      if (cancelled) return;
      setRole(roles[roleIndex]);
      if (position >= 0) {
        setRole(roles[roleIndex].slice(0, position));
        timer = window.setTimeout(() => eraseRole(position - 1), 28);
      } else {
        roleIndex = (roleIndex + 1) % roles.length;
        timer = window.setTimeout(() => typeRole(roles[roleIndex], 1), 250);
      }
    };
    timer = window.setTimeout(() => typeRole(roles[roleIndex], 1), 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ready, reducedMotion]);

  return (
    <section className="scene hero-scene" id="hero" data-scene="Intro" aria-labelledby="hero-title">
      <div className="scene-wrap hero-content">
        <Reveal delay={0}>
          <p className="eyebrow">// AI/ML engineer · full stack developer</p>
        </Reveal>
        <h1 className="hero-title" id="hero-title" aria-label="Christo Varghese">
          <span className="hero-name" data-text="CHRISTO">{firstName}</span>
          <span className="hero-name hero-name--lime" data-text="VARGHESE">{lastName}</span>
        </h1>
        <Reveal delay={150}>
          <p className="typed-role"><span>{role}</span><i className="typed-caret" aria-hidden="true" /></p>
        </Reveal>
        <Reveal delay={250}>
          <p className="lead">I build predictive models, RAG applications and the APIs and interfaces that put them in front of users.</p>
        </Reveal>
        <Reveal delay={350}>
          <div className="button-row">
            <a className="button button--primary" href="#projects">View Projects →</a>
            <a className="button" href="https://github.com/christo-11" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a className="button" href="#contact">Contact</a>
            <a className="button" href="/Christo_Varghese_Resume.pdf" download>Download Resume</a>
          </div>
        </Reveal>
        <Reveal delay={500}>
          <a className="scroll-cue" href="#about"><i aria-hidden="true" />SCROLL TO ENTER</a>
        </Reveal>
      </div>
    </section>
  );
}
