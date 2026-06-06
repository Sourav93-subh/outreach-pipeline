// stages/03_eazyreach.js
/**
 * Stage 3 · Eazyreach
 * Takes LinkedIn profile URLs and resolves them to verified work emails.
 *
 * Docs: https://eazyreach.app  (API section in dashboard)
 * Auth: Bearer token / x-api-key header (check your dashboard)
 *
 * Key endpoint: POST /api/v1/find-email
 *   Body: { linkedin_url: "https://linkedin.com/in/..." }
 *   Response: { email, status, ... }
 */

import axios from "axios";
import { logger } from "../utils/logger.js";
import { withRetry, sleep } from "../utils/retry.js";

const BASE_URL = "https://api.eazyreach.app/api/v1";

// Only keep emails Eazyreach marks as verified / valid
const VALID_STATUSES = new Set(["valid", "verified", "catch_all"]);

/**
 * @typedef {import('./02_prospeo.js').Prospect & { email: string }} Contact
 */

/**
 * @param {import('./02_prospeo.js').Prospect[]} prospects
 * @param {object} opts
 * @param {string} opts.apiKey
 * @returns {Promise<Contact[]>}
 */
export async function resolveEmails(prospects, { apiKey }) {
  logger.stage(3, "Eazyreach  ·  Resolving work emails from LinkedIn");
  logger.info(`Resolving emails for ${prospects.length} prospects`);

  const client = axios.create({
    baseURL: BASE_URL,
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
    },
    timeout: 40_000,
  });

  const resolved = [];
  let skipped = 0;

  for (const prospect of prospects) {
    try {
      const response = await withRetry(
        () =>
          client.post("/find-email", {
            linkedin_url: prospect.linkedinUrl,
          }),
        { label: `Eazyreach (${prospect.firstName} ${prospect.lastName})` }
      );

      // Response shape (from Eazyreach docs):
      // {
      //   email: "jane@acme.com",
      //   status: "valid",   // valid | risky | invalid | catch_all
      //   ...
      // }
      const { email, status } = response.data ?? {};

      if (!email || !VALID_STATUSES.has(status?.toLowerCase())) {
        logger.warn(
          `No valid email for ${prospect.firstName} ${prospect.lastName} ` +
          `(status: ${status ?? "none"})`
        );
        skipped++;
        continue;
      }

      logger.sub(`${prospect.firstName} ${prospect.lastName} → ${email}`);
      resolved.push({ ...prospect, email });
    } catch (err) {
      // Partial failure — log and continue
      logger.error(
        `Eazyreach failed for ${prospect.linkedinUrl}: ` +
        `${err.response?.data?.message ?? err.message}`
      );
      skipped++;
    }

    // Small pause to avoid hammering the API
    await sleep(500);
  }

  logger.success(`Resolved ${resolved.length} emails  (${skipped} skipped / undeliverable)`);
  return resolved;
}