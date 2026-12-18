"use client";

import { useState } from "react";

interface ShareSubjectButtonsProps {
  subjectName: string;
  subjectSlug: string;
}

export function ShareSubjectButtons({
  subjectName,
  subjectSlug,
}: ShareSubjectButtonsProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  function getShareUrl(): string {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/subjects/${subjectSlug}`;
    }
    return `/subjects/${subjectSlug}`;
  }

  function handleWhatsApp() {
    const url = getShareUrl();
    const text = `Check out ${subjectName} study materials on Project_R: ${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function handleCopyLink() {
    const url = getShareUrl();
    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    setToastMessage(
      copied ? "Link copied to clipboard." : "Could not copy link automatically.",
    );
    window.setTimeout(() => setToastMessage(null), 3000);
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>Share on WhatsApp</span>
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>Copy link</span>
      </button>

      <span
        role="status"
        aria-live="polite"
        className="text-xs font-medium text-primary"
      >
        {toastMessage}
      </span>
    </div>
  );
}
