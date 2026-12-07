"use client";

import { useState, type FormEvent } from "react";

export default function ContactHelper({ email }: { email: string }) {
  const [topic, setTopic] = useState("Feedback or suggestion");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sentNote, setSentNote] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const subject = `[QuickCard] ${topic}${name ? ` — from ${name}` : ""}`;
    const body = `${message.trim()}\n\n— ${name || "QuickCard visitor"}`;
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSentNote(`Opened your email app addressed to ${email}.`);
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label className="field-label">
        <span>Topic</span>
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option>Feedback or suggestion</option>
          <option>Request a new card occasion</option>
          <option>Report a technical issue</option>
          <option>Privacy or legal inquiry</option>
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
          placeholder="Tell us how we can help..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>

      <button type="submit" className="button button-primary">
        Compose Email to {email}
      </button>

      {sentNote ? (
        <p className="form-success" role="status">
          {sentNote}
        </p>
      ) : null}
    </form>
  );
}
