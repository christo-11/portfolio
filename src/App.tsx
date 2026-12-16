import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Code2, Download, Grid2X2, Search, SlidersHorizontal, WalletCards, GraduationCap, BriefcaseBusiness, Mail, Network } from "lucide-react";
import { projects } from "./data/projects";
import { ProjectCard } from "./components/ProjectCard";
import { DetailPanel } from "./components/DetailPanel";
import { NeuralHero } from "./components/NeuralHero";

const icons = [Grid2X2, SlidersHorizontal, WalletCards, GraduationCap, BriefcaseBusiness, Search];
const techGroups = {
  All: ["Python","JavaScript","TypeScript","SQL","HTML5","CSS3","Git","GitHub","Scikit-learn","Pandas","NumPy","SHAP","XGBoost","LightGBM","CatBoost","React","Next.js","Tailwind CSS","FastAPI","Flask","PostgreSQL","Supabase","SQLAlchemy","SQLite","Plotly","Jupyter","Linux","Ollama","FAISS"],
  Languages: ["Python","JavaScript","TypeScript","SQL","HTML5","CSS3","Git","GitHub","Linux"],
  "ML & Data": ["Scikit-learn","Pandas","NumPy","SHAP","XGBoost","LightGBM","CatBoost","Plotly","Jupyter","FAISS","Ollama"],
  Backend: ["Python","Flask","FastAPI","REST APIs","JWT","SQLAlchemy"],
  Frontend: ["JavaScript","TypeScript","React","Next.js","Tailwind CSS","HTML5","CSS3"],
  "Databases & Tools": ["PostgreSQL","Supabase","SQLite","SQL","Git","GitHub","Linux","Jupyter"],
};

export default function App() {
  const [activeSection, setActiveSection] = useState(0);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(projects[0]);
  const appRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [techFilter, setTechFilter] = useState("All");
  const [formStatus, setFormStatus] = useState<"idle"|"sending"|"success"|"error">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [botChecked, setBotChecked] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldownActive, setCooldownActive] = useState(false);
  const [copied, setCopied] = useState(false);

  const gmailComposeUrl = "https://mail.google.com/mail/?view=cm&to=varghesechristo90@gmail.com&su=Hello%20Christo";
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("varghesechristo90@gmail.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const sectionIds = ["home","skills","projects","experience","education","contact"];
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    // The page scrolls with the window (not an inner container), so listen there.
    const updateSpy = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (atBottom) {
        setActiveSection(sectionIds.length - 1);
        return;
      }
      const offset = window.matchMedia("(max-width: 1099px)").matches ? 96 : 40;
      let nearest = 0;
      let distance = Number.POSITIVE_INFINITY;
      sectionIds.forEach((id, index) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (rect && Math.abs(rect.top - offset) < distance) {
          distance = Math.abs(rect.top - offset);
          nearest = index;
        }
      });
      setActiveSection(nearest);
    };
    updateSpy();
    window.addEventListener("scroll", updateSpy, { passive: true });
    window.addEventListener("resize", updateSpy);
    return () => {
      window.removeEventListener("scroll", updateSpy);
      window.removeEventListener("resize", updateSpy);
    };
  }, []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("section-visible");
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".dashboard-section,.tech-section,.projects-section").forEach((section) => {
      section.classList.add("section-reveal");
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  const visibleProjects = useMemo(() => projects.filter((project) => {
    const matchesFilter = filter === "All" || project.category === filter;
    const haystack = `${project.title} ${project.subtitle} ${project.category} ${project.tags.join(" ")} ${project.stack.join(" ")}`.toLowerCase();
    return matchesFilter && (!query || haystack.includes(query.toLowerCase()));
  }), [filter, query]);

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (botChecked) return;

    const errors: { name?: string; email?: string; message?: string } = {};
    if (!name.trim()) errors.name = "Please enter your name.";
    if (!email.trim()) {
      errors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!message.trim()) {
      errors.message = "Please enter a message.";
    } else if (message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormStatus("idle");
      setErrorMessage("");
      return;
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!accessKey) {
      setFormStatus("error");
      setErrorMessage("Contact form is not configured yet. Please email me directly.");
      return;
    }

    setFormStatus("sending");
    setErrorMessage("");

    const isManualRealEmailTest =
      new URLSearchParams(window.location.search).get("run_real_email") === "1" &&
      name.trim() === "Automated Test";

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: isManualRealEmailTest ? "[AUTOMATED TEST] Portfolio form check" : `Portfolio message from ${name.trim()}`,
          from_name: "Portfolio Contact Form",
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          botcheck: botChecked,
        }),
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error("Submission failed");

      setName("");
      setEmail("");
      setMessage("");
      setBotChecked(false);
      setFieldErrors({});
      setFormStatus("success");
      setCooldownActive(true);
      window.setTimeout(() => setCooldownActive(false), 30000);
    } catch {
      setFormStatus("error");
      setErrorMessage("Message could not be sent. Please try again or email me directly.");
    }
  };

  return (
    <div className="page">
      <div className="back-panel back-one" /><div className="back-panel back-two" />
      <main className="app-shell" ref={appRef}>
        <aside className="sidebar">
          <button className="logo" type="button" aria-label="Go to home" onClick={() => scrollToSection("home")}>CHRISTO</button>
          <nav className="side-nav" aria-label="Portfolio sections">
            {icons.map((Icon, index) => <button key={sectionIds[index]} className={`side-icon ${activeSection === index ? "active" : ""}`} onClick={() => scrollToSection(sectionIds[index])} aria-label={["Home","Skills","Projects","Experience","Education","Contact"][index]} title={["Home","Skills","Projects","Experience","Education","Contact"][index]}><Icon size={20} strokeWidth={1.5} /></button>)}
          </nav>
          <a className="side-icon bottom-icon" href="/Christo_Varghese_Resume.pdf" download aria-label="Download resume" title="Download Resume"><Download size={20} strokeWidth={1.5} /></a>
        </aside>
        <section className="main-column" ref={mainRef}>
          <header className="topbar">
            <label className="search-box"><Search size={17} /><span className="sr-only">Search projects and skills</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects, skills..." /></label>
            <div className="top-actions">
              <button className="status-pill" type="button" onClick={() => scrollToSection("contact")}><span className="status-diamond" /> Open to Work</button>
              <div className="visitor"><div className="mini-avatar">CV<b>AI/ML</b></div><div><strong>Hello, Visitor</strong><small>Full Stack Developer</small></div></div>
            </div>
          </header>
          <section className="hero" id="home">
            <div className="hero-copy">
              <h1>Christo Varghese — <span>AI/ML Engineer &amp; Full Stack Developer</span></h1>
              <p>I build predictive models, RAG applications and the APIs and interfaces that put them in front of users.</p>
              <div className="hero-actions">
                <button className="button primary" type="button" onClick={() => scrollToSection("projects")}>View Projects</button>
                <a className="button secondary" href="/Christo_Varghese_Resume.pdf" download>Download Resume</a>
                <a className="button secondary" href="https://github.com/christo-11" target="_blank" rel="noopener noreferrer"><Code2 size={15} /> GitHub</a>
              </div>
            </div>
            <div className="hero-art"><NeuralHero /></div>
          </section>
          <div className="hero-stats">
            <div><strong>{projects.length}</strong><span>Projects</span></div>
            <div><strong>{new Set(projects.flatMap((project) => project.stack).filter((item) => /scikit|xgboost|ada|catboost|pandas|numpy|shap/i.test(item))).size}</strong><span>ML frameworks</span></div>
            <div><strong>AI/ML</strong><span>Intern @ Linnk Academy</span></div>
          </div>
          <section className="tech-section" id="skills">
            <div className="section-heading"><h2>Tech Stack</h2></div>
            <div className="tech-tabs" role="tablist" aria-label="Technology groups">
              {Object.keys(techGroups).map((group) => (
                <button key={group} role="tab" aria-selected={techFilter === group} className={techFilter === group ? "active" : ""} onClick={() => setTechFilter(group)}>{group}</button>
              ))}
            </div>
            <div className="tech-chip-grid">
              {techGroups[techFilter as keyof typeof techGroups].filter((item) => !query || item.toLowerCase().includes(query.toLowerCase())).map((item) => (
                <span className="tech-chip" key={item}>{item}</span>
              ))}
            </div>
          </section>
          <section className="projects-section" id="projects">
            <div className="section-heading project-heading"><h2>Featured Projects</h2><div className="project-tabs" role="tablist">{["All","Full Stack","AI/ML","RAG"].map(tab=><button key={tab} role="tab" aria-selected={filter===tab} className={filter===tab?"active":""} onClick={()=>setFilter(tab)}>{tab}</button>)}</div></div>
            <div className="projects-layout">
              <div className="project-grid">
                {visibleProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} selected={selected.id === project.id} onSelect={() => {
                    setSelected(project);
                    if (window.matchMedia("(max-width: 1099px)").matches) {
                      window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
                    }
                  }} />
                ))}
                <a className="more-card" href="https://github.com/christo-11" target="_blank" rel="noopener noreferrer">
                  <span>More on GitHub</span>
                  <strong>View profile →</strong>
                </a>
              </div>
              <div className="detail-column" ref={detailRef}>
                <DetailPanel project={selected} onSelectIndex={(direction) => {
                  const current = projects.findIndex((project) => project.id === selected.id);
                  const next = (current + direction + projects.length) % projects.length;
                  setSelected(projects[next]);
                }} />
              </div>
            </div>
          </section>
          <section className="experience-section dashboard-section" id="experience">
            <div className="section-heading"><h2>Experience</h2></div>
            <div className="experience-card">
              <div className="timeline-dot" />
              <div>
                <span className="current-label">Current</span>
                <h3>AI / Machine Learning Intern</h3>
                <p>Linnk Academy · Kochi, Kerala, India</p>
                <ul>
                  <li>Develop and optimize end-to-end Python pipelines for preprocessing, EDA, feature engineering and predictive modeling.</li>
                  <li>Build and evaluate supervised classification and forecasting models with validation testing and hyperparameter tuning.</li>
                  <li>Expose trained models through RESTful APIs and maintain version-controlled technical documentation.</li>
                </ul>
              </div>
            </div>
          </section>
          <section className="education-section dashboard-section" id="education">
            <div className="section-heading"><h2>Education</h2></div>
            <div className="education-card">
              <GraduationCap size={28} />
              <div>
                <span className="current-label">Graduated 2026</span>
                <h3>B.Sc. Information Technology</h3>
                <p>Siena College of Professional Studies · Mahatma Gandhi University · Kerala, India</p>
              </div>
            </div>
            <div className="soft-skills">
              {["Problem solving","Technical communication","Team collaboration","Adaptability","Time management"].map((skill) => <span key={skill}>{skill}</span>)}
            </div>
          </section>
          <section className="contact-section dashboard-section" id="contact">
            <div className="section-heading"><h2>Let&apos;s build something</h2></div>
            <div className="contact-grid">
              <div className="contact-copy">
                <p>For internships, collaborations or a project with a real engineering challenge, send a message.</p>
                <div className="contact-links">
                  <a href={gmailComposeUrl} target="_blank" rel="noopener noreferrer"><Mail size={16} /> Email</a>
                  <a href="https://linkedin.com/in/christo-varghese-2a86a3424" target="_blank" rel="noopener noreferrer"><Network size={16} /> LinkedIn</a>
                  <a href="https://github.com/christo-11" target="_blank" rel="noopener noreferrer"><Code2 size={16} /> GitHub</a>
                </div>
                <div className="email-address-row">
                  <span className="email-address">varghesechristo90@gmail.com</span>
                  <button type="button" className="copy-button" onClick={copyEmail} aria-live="polite">{copied ? "Copied" : "Copy"}</button>
                </div>
              </div>
              <form className="contact-form" onSubmit={submitContact} noValidate>
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" name="name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "contact-name-error" : undefined} />
                {fieldErrors.name && <p id="contact-name-error" className="field-error">{fieldErrors.name}</p>}

                <label htmlFor="contact-email">Email</label>
                <input id="contact-email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "contact-email-error" : undefined} />
                {fieldErrors.email && <p id="contact-email-error" className="field-error">{fieldErrors.email}</p>}

                <label htmlFor="contact-message">Message</label>
                <textarea id="contact-message" name="message" value={message} onChange={(event) => setMessage(event.target.value)} rows={4} aria-invalid={!!fieldErrors.message} aria-describedby={fieldErrors.message ? "contact-message-error" : undefined} />
                {fieldErrors.message && <p id="contact-message-error" className="field-error">{fieldErrors.message}</p>}

                <label className="honeypot" htmlFor="botcheck">
                  Do not check this box
                  <input id="botcheck" name="botcheck" type="checkbox" checked={botChecked} onChange={(event) => setBotChecked(event.target.checked)} />
                </label>

                <button className="button primary" type="submit" disabled={formStatus === "sending" || cooldownActive}>
                  {formStatus === "sending" && <span className="button-spinner" aria-hidden="true" />}
                  {formStatus === "sending" ? "Sending…" : cooldownActive ? "Please wait…" : "Send message"}
                </button>
                <div className="form-status-region" aria-live="polite" aria-atomic="true">
                  {formStatus === "success" && <p className="form-status success" role="status">Thanks! Your message was sent. I’ll reply soon.</p>}
                  {formStatus === "error" && <p className="form-status error" role="alert">{errorMessage}</p>}
                </div>
              </form>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}