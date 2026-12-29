"use client";

import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import styles from "./CookieConsent.module.css";

const STORAGE_KEY = "vsi-privacy-preferences";

export default function CookieConsent() {
  const [choice, setChoice] = useState(null);
  const [showPreferences, setShowPreferences] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "analytics" || saved === "essential") {
        setChoice(saved);
      } else if (saved === "accepted") {
        // Respect the earlier affirmative choice made through the previous notice.
        setChoice("analytics");
        localStorage.setItem(STORAGE_KEY, "analytics");
      }
    } catch {
      // If browser storage is unavailable, optional analytics remains disabled.
    }

    const openPreferences = () => setShowPreferences(true);
    window.addEventListener("vsi:open-privacy-settings", openPreferences);
    return () => window.removeEventListener("vsi:open-privacy-settings", openPreferences);
  }, []);

  function savePreference(nextChoice) {
    try {
      localStorage.setItem(STORAGE_KEY, nextChoice);
    } catch {
      // The choice still applies for this page view; analytics is enabled only
      // after an explicit action by the visitor.
    }
    setChoice(nextChoice);
    setShowPreferences(false);
  }

  const shouldShowNotice = choice === null || showPreferences;

  return (
    <>
      {choice === "analytics" && <Analytics />}
      {shouldShowNotice ? (
        <aside className={styles.banner} role="region" aria-label="Privacy preferences">
          <div className={styles.content}>
            <div className={styles.copy}>
              <strong>Privacy preferences</strong>
              <p>
                VSI uses essential technologies for website security and functionality.
                With your permission, we also use privacy-focused, cookieless Vercel
                Analytics to understand general website use. You can choose essential
                technologies only, or allow analytics. Read our{" "}
                <a href="/privacy-policy">Privacy Policy</a> and{" "}
                <a href="/data-protection">Data Protection information</a>.
              </p>
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.secondary} onClick={() => savePreference("essential")}>
                Essential only
              </button>
              <button type="button" className={styles.primary} onClick={() => savePreference("analytics")}>
                Allow analytics
              </button>
            </div>
          </div>
        </aside>
      ) : (
        <button
          type="button"
          className={styles.settings}
          onClick={() => setShowPreferences(true)}
          aria-label="Open privacy preferences"
        >
          Privacy settings
        </button>
      )}
    </>
  );
}
