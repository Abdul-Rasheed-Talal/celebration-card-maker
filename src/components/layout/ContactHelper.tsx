"use client";

import { useState, type FormEvent } from "react";

export default function ContactHelper({ email }: { email: string }) {
  const [topic, setTopic] = useState("Feedback or suggestion");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sentNote, setSentNote] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const subject = `[QuickCard] ${topic}${name ? ` — from ${name}` : ""}`;
    const body = `${message.trim()}\n\n— ${name || "QuickCard visitor"}`;
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSentNote(`Opened your email app addressed to ${email}.`);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setSentNote(`Email address: ${email}`);
    }
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label className="field-label">
        <span>Topic</span>
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option>Feedback or suggestion</option>
          <option>Request a new card or ad template</option>
          <option>Report a technical or mobile issue</option>
          <option>Privacy, copyright, or legal inquiry</option>
          <option>Business or partnership inquiry</option>
        </select>
      </label>

      <label className="field-label">
        <span>Your name (optional)</span>
        <input
          type="text"
          maxLength={60}
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <label className="field-label">
        <span>Message</span>
        <textarea
          rows={4}
          required
          maxLength={1000}
          placeholder="Tell us how we can help — include the template name or device if reporting a bug..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>

      <div className="contact-form-actions">
        <button type="submit" className="button button-primary">
          Compose Email to {email}
        </button>
        <button type="button" className="button button-secondary" onClick={handleCopyEmail}>
          {copied ? "Email Copied ✓" : "Copy Email Address"}
        </button>
      </div>

      {sentNote ? (
        <p className="form-success" role="status">
          {sentNote}
        </p>
      ) : null}
    </form>
  );
}
