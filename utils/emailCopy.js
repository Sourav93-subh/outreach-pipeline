// utils/emailCopy.js
/**
 * Generates personalized outreach email copy for each contact.
 *
 * Personalization tokens available per contact:
 *   firstName, lastName, title, domain
 *
 * Feel free to edit the subject / body below.
 * The pipeline only cares that it returns { subject, htmlBody, textBody }.
 */

/**
 * @param {import('../stages/02_prospeo.js').Prospect & { email: string }} contact
 * @param {object} sender
 * @param {string} sender.name
 * @param {string} sender.email
 * @returns {{ subject: string, htmlBody: string, textBody: string }}
 */
export function buildEmail(contact, sender) {
  const firstName = contact.firstName || "there";
  const company   = contact.domain.replace(/^www\./, "").split(".")[0];
  const companyDisplay = company.charAt(0).toUpperCase() + company.slice(1);

  // ── Subject ─────────────────────────────────────────────────
  const subject = `Quick idea for ${companyDisplay}`;

  // ── Plain-text body ─────────────────────────────────────────
  const textBody = `
Hi ${firstName},

I came across ${companyDisplay} while researching companies doing interesting work in your space — and I'd love to share something that's been driving real results for similar teams.

We help ${contact.title.includes("Sales") || contact.title.includes("Revenue") ? "revenue teams close more pipeline" : "companies like yours streamline outbound"} — without adding headcount. A few of our customers saw a 30 %+ lift in reply rates within the first month.

Would it be worth a 15-minute call to see if there's a fit?

Looking forward to hearing from you,
${sender.name}
${sender.email}
`.trim();

  // ── HTML body ───────────────────────────────────────────────
  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
           color: #1a1a1a; line-height: 1.65; max-width: 560px; margin: 0 auto;
           padding: 24px 16px; }
    p    { margin: 0 0 16px; }
    a    { color: #0066cc; }
    .sig { margin-top: 32px; border-top: 1px solid #e5e5e5; padding-top: 16px;
           font-size: 13px; color: #555; }
  </style>
</head>
<body>
  <p>Hi ${firstName},</p>

  <p>
    I came across <strong>${companyDisplay}</strong> while researching companies doing
    interesting work in your space — and I'd love to share something that's been driving
    real results for similar teams.
  </p>

  <p>
    We help ${
      contact.title.includes("Sales") || contact.title.includes("Revenue")
        ? "revenue teams close more pipeline"
        : "companies like yours streamline outbound"
    } — without adding headcount. A few of our customers saw a
    <strong>30 %+ lift in reply rates</strong> within the first month.
  </p>

  <p>Would it be worth a <strong>15-minute call</strong> to see if there's a fit?</p>

  <p>Looking forward to hearing from you,</p>

  <div class="sig">
    <strong>${sender.name}</strong><br />
    <a href="mailto:${sender.email}">${sender.email}</a>
  </div>
</body>
</html>
`.trim();

  return { subject, htmlBody, textBody };
}