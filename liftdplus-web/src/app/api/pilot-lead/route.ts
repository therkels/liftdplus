import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/utils/supabase/admin";

const MAX_LEN = 200;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATE_CODES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID",
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO",
  "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA",
  "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
]);

function trimField(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // Honeypot: pretend success, do nothing
    const honeypot = trimField(body.company_website);
    if (honeypot) {
      return NextResponse.json({ ok: true });
    }

    const name = trimField(body.name);
    const store = trimField(body.store);
    const city = trimField(body.city);
    const state = trimField(body.state).toUpperCase();
    const email = trimField(body.email).toLowerCase();
    const utm_source = trimField(body.utm_source) || null;
    const utm_medium = trimField(body.utm_medium) || null;
    const utm_campaign = trimField(body.utm_campaign) || null;

    if (!name || !store || !city || !state || !email) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    if (!STATE_CODES.has(state)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const location = `${city}, ${state}`;

    if (
      name.length > MAX_LEN ||
      store.length > MAX_LEN ||
      city.length > MAX_LEN ||
      location.length > MAX_LEN ||
      email.length > MAX_LEN
    ) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // Step A: save to database
    let saved = false;
    const { error: insertError } = await supabaseAdmin
      .schema("public")
      .from("pilot_leads")
      .insert({
        name,
        store,
        location,
        email,
        utm_source,
        utm_medium,
        utm_campaign,
      });

    if (insertError) {
      console.error("[pilot-lead] SAVE FAILED", insertError);
    } else {
      saved = true;
    }

    // Step B: always attempt email (even if save failed)
    let emailed = false;
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;

    if (!apiKey || !from) {
      console.error(
        "[pilot-lead] EMAIL FAILED",
        !apiKey ? "RESEND_API_KEY missing" : "RESEND_FROM_EMAIL missing"
      );
    } else {
      try {
        const resend = new Resend(apiKey);
        const subject = saved
          ? `New pilot lead: ${store}, ${location}`
          : `[NOT SAVED TO DATABASE] New pilot lead: ${store}, ${location}`;
        const text = [
          `Name: ${name}`,
          `Store: ${store}`,
          `Location: ${location}`,
          `Email: ${email}`,
          `utm_source: ${utm_source ?? ""}`,
          `utm_medium: ${utm_medium ?? ""}`,
          `utm_campaign: ${utm_campaign ?? ""}`,
          `saved_to_database: ${saved}`,
        ].join("\n");

        const { error: sendError } = await resend.emails.send({
          from,
          to: "erin@liftdplus.com",
          subject,
          text,
        });

        if (sendError) {
          console.error("[pilot-lead] EMAIL FAILED", sendError);
        } else {
          emailed = true;
        }
      } catch (emailError) {
        console.error("[pilot-lead] EMAIL FAILED", emailError);
      }
    }

    if (saved || emailed) {
      return NextResponse.json({ ok: true, saved, emailed });
    }

    return NextResponse.json({ ok: false }, { status: 500 });
  } catch (unexpected) {
    console.error("[pilot-lead] UNEXPECTED", unexpected);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
