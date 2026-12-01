import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import Link from "next/link";
import PilotForm from "./PilotForm";
import PilotSlideshow from "./PilotSlideshow";
import styles from "./pilot.module.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Free 30-Day In-Store Pilot | LIFTD+",
  description:
    "Give first-time customers a better place to start. Try LIFTD+ in your dispensary free for 30 days.",
};

type PilotPageProps = {
  searchParams?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  };
};

export default function PilotPage({ searchParams }: PilotPageProps) {
  const schedulingUrl = process.env.NEXT_PUBLIC_PILOT_SCHEDULING_URL || "";

  return (
    <div className={`${styles.page} ${fraunces.variable} ${nunito.variable}`}>
      {/* 1. HERO */}
      <section className={styles.dark}>
        <div className={styles.wrap}>
          <img
            className={styles.logo}
            src="/logos/04 LIFTD+ Logo - White.png"
            alt="LIFTD+"
            width={112}
            height={28}
          />
          <div className={styles.pill}>
            <b>FREE</b>
            <i />
            <span>30-DAY IN-STORE PILOT</span>
          </div>
          <h1 className={`${styles.h1} ${styles.serif}`}>
            Give first-time customers <em>a better place to start.</em>
          </h1>
          <p className={`${styles.p} ${styles.lead}`}>
            Customers get a personalized starting guide. You see what they&apos;re
            looking for.
          </p>
          <a className={styles.btn} href="#pilot-form">
            Book a pilot call
          </a>
          <PilotSlideshow className={styles.slidesMarginTop}>
            <img
              src="/images/slides/hero-1.webp"
              alt="Quiz: pick a goal to start"
              width={720}
              height={1280}
            />
            <img
              src="/images/slides/hero-2.webp"
              alt="Quiz: what would you most like help understanding"
              width={720}
              height={1280}
            />
            <img
              src="/images/slides/hero-3.webp"
              alt="Your personalized guide is ready"
              width={720}
              height={1280}
            />
          </PilotSlideshow>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section>
        <div className={styles.wrap}>
          <div className={styles.eyebrow}>HOW IT WORKS</div>
          <div className={styles.step}>
            <h3>1. We set up a QR code at your counter</h3>
            <p className={styles.body}>Customers scan it and take a 1-minute quiz.</p>
          </div>
          <div className={styles.step}>
            <h3>2. They get a personalized guide</h3>
            <p className={styles.body}>
              Product types matched to their goals, plus questions to ask your
              budtender.
            </p>
          </div>
          <div className={styles.step}>
            <h3>3. You get a weekly insight report</h3>
            <p className={styles.body}>
              See combined goals, cannabis experience, comfort levels and questions,
              plus follow-up feedback from customers who opt in.
            </p>
          </div>
          <div className={styles.eyebrow}>WHAT YOUR CUSTOMERS SEE</div>
          <PilotSlideshow className={styles.slidesMarginTopSm}>
            <img
              src="/images/slides/guide-1.webp"
              alt="Personalized summary explaining the recommendation"
              width={720}
              height={1280}
              loading="lazy"
            />
            <img
              src="/images/slides/guide-2.webp"
              alt="Plan with format, dosage and timing"
              width={720}
              height={1280}
              loading="lazy"
            />
            <img
              src="/images/slides/guide-3.webp"
              alt="Recommended product available at Michigan dispensaries"
              width={720}
              height={1280}
              loading="lazy"
            />
          </PilotSlideshow>
        </div>
      </section>

      {/* 3. THE OFFER */}
      <section className={styles.dark}>
        <div className={`${styles.wrap} ${styles.offerWrap}`}>
          <div className={`${styles.offerBig} ${styles.serif}`}>30 days. $0.</div>
          <div className={styles.offerSmall}>
            No POS integration. No formal staff training. No commitment.
          </div>
        </div>
      </section>

      {/* 4. WHO'S BEHIND IT */}
      <section>
        <div className={`${styles.wrap} ${styles.founder}`}>
          <img src="/images/erin.jpg" alt="Erin Aloulou" />
          <div>
            <h3>Erin Aloulou, Co-Founder</h3>
            <p className={`${styles.small} ${styles.founderMeta}`}>
              LIFTD+ · Ann Arbor, Michigan
            </p>
            <p className={styles.body}>
              I&apos;m building LIFTD+ here in Ann Arbor. I&apos;m starting with
              Michigan stores so I can work with your team in person and shape this
              around what you actually need.
            </p>
          </div>
        </div>
      </section>

      {/* 5. FORM */}
      <section className={`${styles.light} ${styles.formSection}`} id="pilot-form">
        <div className={styles.wrap}>
          <h2 className={`${styles.h2} ${styles.serif}`}>
            Let&apos;s see if your store is a fit.
          </h2>
          <p className={styles.body}>
            We&apos;re selecting 5 Michigan stores for our first pilot group.
          </p>
          <p className={styles.small}>Next: pick a time for a 15-minute call.</p>

          <PilotForm
            utmSource={searchParams?.utm_source}
            utmMedium={searchParams?.utm_medium}
            utmCampaign={searchParams?.utm_campaign}
            schedulingUrl={schedulingUrl}
          />

          <p className={styles.small}>
            <Link href="/privacy" className={styles.privacyLink}>
              Privacy policy
            </Link>
          </p>
        </div>
      </section>

      {/* 6. FAQ */}
      <section>
        <div className={`${styles.wrap} ${styles.faqWrap}`}>
          <div className={`${styles.eyebrow} ${styles.faqEyebrow}`}>QUESTIONS</div>
          <details className={styles.details}>
            <summary>What&apos;s in the weekly insight report?</summary>
            <p>
              Combined results from customers who scan your store&apos;s QR code,
              including their goals, cannabis experience, comfort level and
              questions. You&apos;ll also see follow-up feedback from customers who
              choose to share it, included without names once enough responses are
              collected.
            </p>
          </details>
          <details className={styles.details}>
            <summary>Will it recommend products I don&apos;t carry?</summary>
            <p>
              It recommends product types and effects, not specific brands on your
              shelves. Your budtenders can help customers match those
              recommendations to what you carry.
            </p>
          </details>
          <details className={styles.details}>
            <summary>How is customer information handled?</summary>
            <p>
              You only see combined results. You won&apos;t see customers&apos;
              names, email addresses or individual quiz responses, and follow-up
              feedback only comes from customers who opt in.{" "}
              <Link href="/privacy" className={styles.privacyLink}>
                Privacy policy
              </Link>
            </p>
          </details>
          <details className={styles.details}>
            <summary>What happens after 30 days?</summary>
            <p>
              We&apos;ll review the results together and decide whether to keep
              going. There are no automatic charges.
            </p>
          </details>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerWrap}`}>
          <p className={styles.p}>
            Built in Ann Arbor, Michigan ·{" "}
            <a href="mailto:erin@liftdplus.com">erin@liftdplus.com</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
