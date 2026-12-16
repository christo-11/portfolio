import { useState, type FormEvent } from "react";
import { Reveal } from "./Reveal";

const emailAddress = "varghesechristo90@gmail.com";
const gmailComposeUrl = "https://mail.google.com/mail/?view=cm&to=varghesechristo90@gmail.com&su=Hello%20Christo";

type FormStatus = "idle" | "sending" | "success" | "error";
type FieldErrors = { name?: string; email?: string; message?: string };

export function Contact() {
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [botChecked, setBotChecked] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldownActive, setCooldownActive] = useState(false);
  const [copyLabel, setCopyLabel] = useState("Copy");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyLabel("Copied ✓");
    } catch {
      setCopyLabel("Select & copy");
    }
    window.setTimeout(() => setCopyLabel("Copy"), 2000);
  };

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (botChecked) return;

    const errors: FieldErrors = {};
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
    <section className="scene contact-scene" id="contact" data-scene="Contact" aria-labelledby="contact-title">
      <span className="ghost-number" aria-hidden="true">06</span>
      <div className="scene-wrap">
        <Reveal delay={0}>
          <p className="eyebrow">06 / contact</p>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="contact-title" id="contact-title">Let&apos;s build<br /><span className="lime">the future.</span></h2>
        </Reveal>
        <div className="contact-layout">
          <div className="contact-copy">
            <Reveal delay={200}>
              <p className="contact-email">
                <span>{emailAddress}</span>
                <button className="button" type="button" onClick={copyEmail} aria-live="polite">{copyLabel}</button>
              </p>
              <div className="button-row">
                <a className="button button--primary" href={gmailComposeUrl} target="_blank" rel="noopener noreferrer">Send an email →</a>
                <a className="button" href="https://linkedin.com/in/christo-varghese-2a86a3424" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                <a className="button" href="https://github.com/christo-11" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              </div>
            </Reveal>
          </div>
          <Reveal delay={250}>
            <form className="contact-form glass-card" onSubmit={submitContact} noValidate>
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

              <button className="button button--primary" type="submit" disabled={formStatus === "sending" || cooldownActive}>
                {formStatus === "sending" ? "Sending…" : cooldownActive ? "Please wait…" : "Send message"}
              </button>
              <div className="form-status-region" aria-live="polite" aria-atomic="true">
                {formStatus === "success" && <p className="form-status success" role="status">Thanks! Your message was sent. I’ll reply soon.</p>}
                {formStatus === "error" && <p className="form-status error" role="alert">{errorMessage}</p>}
              </div>
            </form>
          </Reveal>
        </div>
        <footer className="site-footer">© 2026 Christo Varghese · Kochi, India</footer>
      </div>
    </section>
  );
}
