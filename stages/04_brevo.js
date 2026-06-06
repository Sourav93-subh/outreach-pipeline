// stages/04_brevo.js
/**
 * Stage 4 · Brevo  (formerly Sendinblue)
 * Sends a personalized outreach email to each resolved contact.
 *
 * Docs: https://developers.brevo.com/reference/sendtransacemail
 * Auth: api-key header
 *
 * Key endpoint: POST https://api.brevo.com/v3/smtp/email
 */

import axios from "axios";
import { logger } from "../utils/logger.js";
import { withRetry, sleep } from "../utils/retry.js";
import { buildEmail } from "../utils/emailCopy.js";

const BASE_URL = "https://api.brevo.com/v3";

/**
 * @param {Array<import('../stages/02_prospeo.js').Prospect & { email: string }>} contacts
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.senderName
 * @param {string} opts.senderEmail
 * @returns {Promise<{ sent: number, failed: number }>}
 */
export async function sendOutreach(contacts, { apiKey, senderName, senderEmail }) {
  logger.stage(4, "Brevo  ·  Sending personalized outreach emails");
  logger.info(`Sending to ${contacts.length} contact(s) from ${senderEmail}`);

  const client = axios.create({
    baseURL: BASE_URL,
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
    },
    timeout: 30_000,
  });

  const sender = { name: senderName, email: senderEmail };

  let sent   = 0;
  let failed = 0;

  for (const contact of contacts) {
    const { subject, htmlBody, textBody } = buildEmail(contact, sender);

    const payload = {
      sender:  { name: senderName, email: senderEmail },
      to:      [{ email: contact.email, name: `${contact.firstName} ${contact.lastName}` }],
      subject,
      htmlContent: htmlBody,
      textContent: textBody,
    };

    try {
      await withRetry(
        () => client.post("/smtp/email", payload),
        { label: `Brevo → ${contact.email}` }
      );

      logger.sub(`Sent to ${contact.firstName} ${contact.lastName} <${contact.email}>`);
      sent++;
    } catch (err) {
      logger.error(
        `Failed to send to ${contact.email}: ` +
        `${err.response?.data?.message ?? err.message}`
      );
      failed++;
    }

    // 1 email/sec — well within Brevo's free-tier rate limits
    await sleep(1000);
  }

  logger.success(`Emails dispatched: ${sent} sent, ${failed} failed`);
  return { sent, failed };
}