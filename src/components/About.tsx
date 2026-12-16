import { useEffect, useRef, useState } from "react";
import { projects } from "../data/projects";
import { techGroups } from "../data/techGroups";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useReveal } from "../hooks/useReveal";
import { Reveal } from "./Reveal";

const terminalLines = [
  { prompt: "$ ", command: "whoami" },
  { output: "christo → ai/ml engineer & full stack developer" },
  { prompt: "$ ", command: "cat focus.txt" },
  { output: "predictive models · RAG apps · production APIs" },
  { prompt: "$ ", command: "python train.py --models xgboost,catboost" },
  { output: "✔ pipeline ready · model saved" },
  { prompt: "$ ", command: "uvicorn app:api --port 8000" },
  { output: "✔ serving /predict" },
];

const internships = [{ role: "AI / Machine Learning Intern", company: "Linnk Academy" }];
const mlFrameworks = techGroups["ML & Data"].filter((technology) =>
  /scikit|xgboost|lightgbm|catboost/i.test(technology)
);

function Terminal() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const [lines, setLines] = useState<string[]>([]);
  const started = useRef(false);

  useEffect(() => {
    if (!isVisible || started.current) return;
    started.current = true;
    if (reducedMotion) {
      setLines(terminalLines.map((line) => (line.prompt ?? "") + (line.command ?? line.output ?? "")));
      return;
    }

    let cancelled = false;
    const wait = (milliseconds: number) => new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
    const typeTerminal = async () => {
      for (let index = 0; index < terminalLines.length; index += 1) {
        const line = terminalLines[index];
        const fullText = (line.prompt ?? "") + (line.command ?? line.output ?? "");
        setLines((previous) => [...previous, ""]);
        for (let position = 1; position <= fullText.length; position += 1) {
          if (cancelled) return;
          const currentText = fullText.slice(0, position);
          setLines((previous) => previous.map((entry, lineIndex) => lineIndex === index ? currentText : entry));
          await wait(18);
        }
        await wait(line.command ? 180 : 220);
      }
    };
    void typeTerminal();
    return () => {
      cancelled = true;
      started.current = false;
    };
  }, [isVisible, reducedMotion]);

  return (
    <div className="terminal glass-card" ref={ref}>
      <div className="terminal__header" aria-hidden="true">
        <i className="terminal__dot" /><i className="terminal__dot" /><i className="terminal__dot" />
      </div>
      <pre className="terminal__output" aria-label="Terminal introduction">
        {lines.map((line, index) => {
          const entry = terminalLines[index];
          const prefix = entry?.prompt ?? "";
          const isCommand = Boolean(entry?.command);
          return (
            <span className="terminal__line" key={index}>
              {prefix && <span className="terminal__prompt">{prefix}</span>}
              <span className={isCommand ? "terminal__command" : ""}>{line.slice(prefix.length)}</span>
              {"\n"}
            </span>
          );
        })}
      </pre>
    </div>
  );
}

function AnimatedStat({ value, label }: { value: number; label: string }) {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    if (reducedMotion || value === 0) {
      setCount(value);
      return;
    }

    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const update = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setCount(Math.floor(value * progress));
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [isVisible, reducedMotion, value]);

  return (
    <div className="stat-card glass-card" ref={ref}>
      <strong>{count}</strong>
      <span>{label}</span>
    </div>
  );
}

export function About() {
  return (
    <section className="scene" id="about" data-scene="About" aria-labelledby="about-title">
      <span className="ghost-number" aria-hidden="true">02</span>
      <div className="scene-wrap">
        <Reveal>
          <p className="eyebrow">02 / about</p>
          <h2 className="scene-title" id="about-title"><span>From raw data to <em className="lime" style={{ fontStyle: "normal" }}>shipped product</em></span></h2>
        </Reveal>
        <div className="two-column">
          <Terminal />
          <Reveal delay={200}>
            <p className="lead" style={{ marginTop: 0 }}>2026 B.Sc. IT graduate and AI/ML intern at Linnk Academy. I take problems end to end: clean the data, train and validate the model, wrap it in an API and give it a fast, usable interface.</p>
            <div className="stats-grid">
              <AnimatedStat value={projects.length} label="Projects shipped" />
              <AnimatedStat value={mlFrameworks.length} label="ML frameworks" />
              <AnimatedStat value={internships.length} label="AI/ML internship" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
