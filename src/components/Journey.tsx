import { Reveal } from "./Reveal";

const experience = {
  role: "AI / Machine Learning Intern",
  company: "Linnk Academy · Kochi, Kerala",
  bullets: [
    "Build end-to-end Python pipelines for preprocessing, EDA, feature engineering and predictive modeling.",
    "Train and evaluate supervised classification and forecasting models, with validation and hyperparameter tuning.",
    "Serve trained models through REST APIs with version-controlled documentation.",
  ],
};

const education = {
  degree: "B.Sc. Information Technology",
  institution: "Siena College of Professional Studies · Mahatma Gandhi University",
  skills: ["Problem solving", "Technical communication", "Team collaboration", "Adaptability", "Time management"],
};

export function Journey() {
  return (
    <section className="scene" id="path" data-scene="Path" aria-labelledby="path-title">
      <span className="ghost-number" aria-hidden="true">05</span>
      <div className="scene-wrap">
        <Reveal>
          <p className="eyebrow">05 / journey</p>
          <h2 className="scene-title" id="path-title"><span>Experience &amp; <em className="lime" style={{ fontStyle: "normal" }}>education</em></span></h2>
        </Reveal>
        <div className="timeline">
          <Reveal>
            <article className="timeline-item glass-card">
              <span className="lime">Current</span>
              <h3>{experience.role}</h3>
              <small>{experience.company}</small>
              <ul>{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            </article>
          </Reveal>
          <Reveal delay={150}>
            <article className="timeline-item glass-card">
              <span className="lime">Graduated 2026</span>
              <h3>{education.degree}</h3>
              <small>{education.institution}</small>
              <div className="soft-skills">
                {education.skills.map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
