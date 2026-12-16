import type { CSSProperties } from "react";
import { allTech, techGroups } from "../data/techGroups";
import { Reveal } from "./Reveal";

const groupColors = ["var(--lime)", "var(--cyan)", "var(--magenta)", "var(--violet)"];
const technologies = Object.values(techGroups).flat();
const splitAt = Math.ceil(technologies.length / 2);
const marqueeRows = [technologies.slice(0, splitAt), technologies.slice(splitAt)];

export function Stack() {
  return (
    <section className="scene" id="stack" data-scene="Stack" aria-labelledby="stack-title">
      <span className="ghost-number" aria-hidden="true">03</span>
      <div className="scene-wrap">
        <Reveal>
          <p className="eyebrow">03 / tech stack</p>
          <h2 className="scene-title" id="stack-title"><span>The <em className="lime" style={{ fontStyle: "normal" }}>toolkit</em></span></h2>
        </Reveal>
        {marqueeRows.map((row, rowIndex) => (
          <Reveal key={rowIndex} delay={rowIndex * 100}>
            <div className={`marquee ${rowIndex === 1 ? "marquee--reverse" : ""}`} aria-hidden="true">
              <div className="marquee__track">
                {[0, 1].map((copy) => (
                  <span className="marquee__items" aria-hidden={copy === 1} key={copy}>
                    {row.map((technology, index) => (
                      <span className="tech-chip" key={`${technology}-${index}-${copy}`}>{technology}</span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
        <div className="skill-groups">
          {Object.entries(techGroups).map(([group, items], index) => (
            <Reveal key={group} delay={index * 100}>
              <article className="skill-group glass-card" style={{ "--group-color": groupColors[index] } as CSSProperties}>
                <h3>{group}</h3>
                <div className="chip-list">
                  {items.map((technology) => <span key={technology}>{technology}</span>)}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <span className="sr-only">{allTech.length} technologies across four skill groups.</span>
      </div>
    </section>
  );
}
