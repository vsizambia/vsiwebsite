"use client";

import { useEffect, useState } from "react";

export default function VolunteerApplicationPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        className="vsi-volunteer-apply-button"
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        START YOUR APPLICATION
      </button>
      {open && (
        <div
          className="vsi-volunteer-application-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            className="vsi-volunteer-application-modal"
            role="dialog"
            aria-modal="true"
            aria-label="VSI volunteer application"
          >
            <button
              className="vsi-volunteer-application-close"
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close application"
            >
              ×
            </button>
            <iframe
              title="VSI volunteer application form"
              src="https://www.vsizambia.org/volunteer/apply?popup=1"
              loading="eager"
            />
          </section>
        </div>
      )}
    </>
  );
}
