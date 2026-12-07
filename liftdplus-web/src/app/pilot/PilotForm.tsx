"use client";

import { useState, type FormEvent } from "react";
import styles from "./pilot.module.css";

type PilotFormProps = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  schedulingUrl: string;
};

type PilotLeadResponse = {
  ok?: boolean;
  saved?: boolean;
  emailed?: boolean;
};

const US_STATES: { code: string; name: string }[] = [
  { code: "AL", name: "Alabama" },
  { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" },
  { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" },
  { code: "DE", name: "Delaware" },
  { code: "DC", name: "District of Columbia" },
  { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" },
  { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" },
  { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" },
  { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" },
  { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" },
  { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" },
  { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" },
  { code: "WY", name: "Wyoming" },
];

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function PilotForm({
  utmSource = "",
  utmMedium = "",
  utmCampaign = "",
  schedulingUrl,
}: PilotFormProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">(
    "idle"
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");

    try {
      const res = await fetch("/api/pilot-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          store: data.get("store"),
          city: data.get("city"),
          state: data.get("state"),
          email: data.get("email"),
          company_website: data.get("company_website"),
          utm_source: data.get("utm_source"),
          utm_medium: data.get("utm_medium"),
          utm_campaign: data.get("utm_campaign"),
        }),
      });

      let json: PilotLeadResponse;
      try {
        json = await res.json();
      } catch {
        throw new Error("invalid_json");
      }

      if (!res.ok || !json.ok) {
        throw new Error("submit_failed");
      }

      setStatus("success");
      if (window.gtag) {
        window.gtag("event", "pilot_form_submit");
        if (json.saved === false || json.emailed === false) {
          window.gtag("event", "pilot_form_error", {
            failed_step: json.saved ? "email" : "save",
            lead_captured: true,
          });
        }
      }
    } catch {
      if (window.gtag) {
        window.gtag("event", "pilot_form_error", {
          failed_step: "both",
          lead_captured: false,
        });
      }
      setStatus("error");
    }
  }

  return (
    <>
      <form
        id="pilot-form-el"
        className={`${styles.form}${status === "success" ? ` ${styles.hidden}` : ""}`}
        onSubmit={handleSubmit}
        hidden={status === "success"}
      >
        <label>
          Name
          <input type="text" name="name" autoComplete="name" required maxLength={200} />
        </label>
        <label>
          Store name
          <input
            type="text"
            name="store"
            autoComplete="organization"
            required
            maxLength={200}
          />
        </label>

        <div className={styles.cityStateRow}>
          <label>
            City
            <input
              type="text"
              name="city"
              autoComplete="address-level2"
              required
              maxLength={200}
            />
          </label>
          <label>
            State
            <select name="state" autoComplete="address-level1" required defaultValue="">
              <option value="" disabled>
                Select
              </option>
              <option value="MI">Michigan</option>
              {US_STATES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={200}
          />
        </label>

        <div className={styles.honeypot} aria-hidden="true">
          <label>
            Company website
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
            />
          </label>
        </div>

        <input type="hidden" name="utm_source" defaultValue={utmSource} />
        <input type="hidden" name="utm_medium" defaultValue={utmMedium} />
        <input type="hidden" name="utm_campaign" defaultValue={utmCampaign} />

        <button
          className={`${styles.btn} ${styles.formSubmit}`}
          type="submit"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending..." : "Continue to scheduling"}
        </button>

        <p
          className={`${styles.small} ${styles.formError}${
            status === "error" ? "" : ` ${styles.hidden}`
          }`}
          id="form-error"
          hidden={status !== "error"}
        >
          Something went wrong on our end. Email{" "}
          <a href="mailto:erin@liftdplus.com?subject=Pilot%20interest">
            erin@liftdplus.com
          </a>{" "}
          and I&apos;ll follow up.
        </p>
      </form>

      <div
        id="form-success"
        className={`${styles.formSuccess}${
          status === "success" ? "" : ` ${styles.hidden}`
        }`}
        hidden={status !== "success"}
      >
        <h3>Got it, thanks!</h3>
        <p className={styles.body}>Choose a time for a 15-minute conversation.</p>
        <a
          className={styles.btn}
          href={schedulingUrl || "#"}
          target="_blank"
          rel="noopener"
          onClick={() => {
            window.gtag?.("event", "pilot_schedule_clicked");
          }}
        >
          Pick a time
        </a>
      </div>

      <p
        className={`${styles.small}${status === "success" ? ` ${styles.hidden}` : ""}`}
        id="form-note"
        hidden={status === "success"}
      >
        Outside Michigan? Submit your info and we&apos;ll reach out as we expand.
      </p>
    </>
  );
}
