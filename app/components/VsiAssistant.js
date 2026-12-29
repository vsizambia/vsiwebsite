"use client";

import { useEffect, useRef, useState } from "react";
import "./vsi-assistant.css";

const topics = [
  { label: "About VSI", prompt: "Tell me about VSI, its vision and mission." },
  { label: "Our programmes", prompt: "What programmes and areas of work does VSI focus on?" },
  { label: "Become a volunteer", prompt: "How can I apply to become a VSI volunteer?" },
  { label: "Recruitment", prompt: "Where can I find information about VSI recruitment opportunities?" },
  { label: "Partnerships", prompt: "How can an organisation partner with VSI?" },
  { label: "Contact VSI", prompt: "How can I contact the VSI secretariat?" },
];

const starter = {
  role: "assistant",
  content: "Hello! I’m the VSI Virtual Assistant. I can guide you to information published on the VSI website about our organisation, programmes, volunteering, recruitment, partnerships and activities. What would you like to know?",
};

function renderLinkedText(value) {
  const pattern = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;
  const parts = [];
  let cursor = 0;
  let match;
  while ((match = pattern.exec(value)) !== null) {
    let raw = match[0];
    let url = raw;
    let trailing = "";
    while (/[.,;:!?)]$/.test(url)) {
      trailing = url.slice(-1) + trailing;
      url = url.slice(0, -1);
    }
    if (match.index > cursor) parts.push(value.slice(cursor, match.index));
    const href = url.includes("@") && !url.startsWith("www.")
      ? `mailto:${url}`
      : url.startsWith("www.") ? `https://${url}` : url;
    parts.push(
      <a key={`${match.index}-${url}`} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}>
        {url}
      </a>,
    );
    if (trailing) parts.push(trailing);
    cursor = match.index + raw.length;
  }
  if (cursor < value.length) parts.push(value.slice(cursor));
  return parts;
}

export default function VsiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([starter]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open, busy]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  async function send(text) {
    const question = String(text || "").trim().slice(0, 1200);
    if (!question || busy) return;
    const next = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant is temporarily unavailable.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message || "Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="vsi-assistant-root">
      {open && <button className="vsi-assistant-backdrop" type="button" onClick={() => setOpen(false)} aria-label="Close VSI Virtual Assistant" />}
      {open && (
        <section className="vsi-assistant-panel" aria-label="VSI Virtual Assistant" aria-live="polite">
          <header className="vsi-assistant-header">
            <div className="vsi-assistant-avatar" aria-hidden="true">VSI</div>
            <div className="vsi-assistant-heading">
              <strong>VSI Virtual Assistant</strong>
              <span><i /> Public information · 24/7</span>
            </div>
            <button className="vsi-assistant-close" type="button" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </header>
          <div className="vsi-assistant-messages" role="log" aria-live="polite">
            {messages.map((message, index) => (
              <div className={`vsi-assistant-message ${message.role === "user" ? "is-user" : "is-bot"}`} key={index}>
                {renderLinkedText(message.content)}
              </div>
            ))}
            {busy && <div className="vsi-assistant-message is-bot vsi-assistant-typing">VSI Assistant is typing…</div>}
            {error && <p className="vsi-assistant-error">{error}</p>}
            <div ref={endRef} />
          </div>
          {messages.length === 1 && (
            <div className="vsi-assistant-topics">
              <span>Quick help</span>
              <div>{topics.map((topic) => <button type="button" key={topic.label} onClick={() => send(topic.prompt)}>{topic.label}</button>)}</div>
            </div>
          )}
          <form className="vsi-assistant-form" onSubmit={(event) => { event.preventDefault(); send(input); }}>
            <label className="vsi-assistant-sr" htmlFor="vsi-assistant-input">Your message</label>
            <input id="vsi-assistant-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask VSI a question…" maxLength={1200} disabled={busy} />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message">Send</button>
          </form>
          <p className="vsi-assistant-note">I use VSI’s published website information and quick-help guidance. I cannot access personal records or process applications. Please don’t share passwords, verification codes or sensitive personal information.</p>
        </section>
      )}
      <button className={`vsi-assistant-launcher ${open ? "is-open" : ""}`} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close VSI chat" : "Chat with VSI"}>
        {open ? <span aria-hidden="true">×</span> : <><span className="vsi-assistant-launcher-mark">VSI</span><span>Chat with VSI</span></>}
      </button>
    </div>
  );
}
