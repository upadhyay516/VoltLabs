"use client";

import { useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import styles from "./WhatsApp.module.css";

const chat = "https://wa.me/919958765420";

function Icon() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="30"
      height="30"
      aria-hidden="true"
      fill="currentColor"
    >
      <path
        d="M5.4 22.5A12.6 12.6 0 1 1 10 27l-6.5 1.7z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M11 8.8c-.7 0-2.5 1.6-2.5 4 0 3 4.5 8.7 10.1 10.2 2.5.7 5.1-.8 5.1-3.2 0-.4-.3-.6-.7-.8l-3.2-1.5c-.4-.2-.7-.1-1 .3l-1.2 1.5c-.2.3-.5.3-.9.1a12 12 0 0 1-4.5-4c-.2-.3-.2-.6.1-.9l1-1.3c.2-.3.2-.6.1-.9l-1.2-3c-.2-.5-.6-.5-1.2-.5Z" />
    </svg>
  );
}

export default function WhatsApp() {
  const [message, setMessage] = useState(
    "Hi VoltLab! I have a question about your kits.",
  );
  const draft = message.trim();
  return (
    <>
      <a
        href={chat}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
        aria-label="Chat with VoltLab on WhatsApp at +91 99587 65420"
      >
        <Icon />
        +91 99587 65420
      </a>
      <button
        className={styles.launch}
        popoverTarget="whatsapp-panel"
        aria-label="Open WhatsApp chat"
      >
        <Icon />
      </button>
      <section
        id="whatsapp-panel"
        popover="auto"
        className={styles.panel}
        aria-labelledby="whatsapp-title"
      >
        <button
          className={styles.close}
          popoverTarget="whatsapp-panel"
          popoverTargetAction="hide"
          aria-label="Close WhatsApp chat"
        >
          <X size={20} />
        </button>
        <h2 id="whatsapp-title">VoltLab Builds</h2>
        <p>WhatsApp · +91 99587 65420</p>
        <label htmlFor="whatsapp-text">Your message</label>
        <textarea
          id="whatsapp-text"
          rows={3}
          maxLength={500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about a kit or order…"
        />
        <a
          className={styles.action}
          href={draft ? chat + "?text=" + encodeURIComponent(draft) : chat}
          target="_blank"
          rel="noopener noreferrer"
        >
          Continue to WhatsApp <ArrowUpRight size={19} />
        </a>
        <small>Review and send your message in WhatsApp.</small>
      </section>
    </>
  );
}
