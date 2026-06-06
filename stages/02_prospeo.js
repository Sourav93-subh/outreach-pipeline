// stages/02_prospeo.js
/**
 * Stage 2 · Prospeo
 * Takes company domains and returns C-suite / VP contacts with LinkedIn URLs.
 *
 * Docs: https://app.prospeo.io/api
 * Auth: X-KEY header
 *
 * Key endpoint: POST /company-search
 *   Body: { domain, limit, seniority: ["c_suite","vp"], ... }
 */

import axios from "axios";
import { logger } from "../utils/logger.js";
import { withRetry, sleep } from "../utils/retry.js";

const BASE_URL = "https://api.prospeo.io/v1";

// Seniority tiers we target (Prospeo's accepted values)
const TARGET_SENIORITY = ["c_suite", "vp"];

/**
 * @typedef {object} Prospect
 * @property {string} domain
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} title
 * @property {string} linkedinUrl
 */

/**
 * @param {string[]} domains
 * @param {object}  opts
 * @param {string}  opts.apiKey
 * @param {number}  opts.limitPerCompany  - max contacts per domain (default 3)
 * @returns {Promise<Prospect[]>}
 */
export async function findDecisionMakers(domains, { apiKey, limitPerCompany = 3 }) {
  logger.stage(2, "Prospeo  ·  Finding decision-makers");
  logger.info(`Searching ${domains.length} companies for C-suite / VP contacts`);

  const client = axios.create({
    baseURL: BASE_URL,
    headers: {
      "X-KEY": apiKey,
      "Content-Type": "application/json",
    },
    timeout: 30_000,
  });

  const allProspects = [];

  for (const domain of domains) {
    try {
      const response = await withRetry(
        () =>
          client.post("/company-search", {
            domain,
            limit: limitPerCompany,
            seniority: TARGET_SENIORITY,
          }),
        { label: `Prospeo /company-search (${domain})` }
      );

      // Response shape:
      // {
      //   response: [
      //     {
      //       first_name, last_name, job_title,
      //       linkedin_url, ...
      //     }
      //   ]
      // }
      const contacts = response.data?.response ?? [];

      if (contacts.length === 0) {
        logger.warn(`No decision-makers found for ${domain}`);
      } else {
        const mapped = contacts.map((c) => ({
          domain,
          firstName:   c.first_name   ?? "",
          lastName:    c.last_name    ?? "",
          title:       c.job_title    ?? "",
          linkedinUrl: c.linkedin_url ?? "",
        }));

        mapped.forEach((p) =>
          logger.sub(`${p.firstName} ${p.lastName} (${p.title}) — ${domain}`)
        );
        allProspects.push(...mapped);
      }
    } catch (err) {
      // Partial failure: log and continue — don't crash the whole run
      logger.error(`Prospeo failed for ${domain}: ${err.response?.data?.message ?? err.message}`);
    }

    // Be polite to the API — 300 ms between requests
    await sleep(300);
  }

  logger.success(`Found ${allProspects.length} total prospects across ${domains.length} companies`);

  // Drop any prospect without a LinkedIn URL (Eazyreach needs it)
  const valid = allProspects.filter((p) => p.linkedinUrl);
  if (valid.length < allProspects.length) {
    logger.warn(`Dropped ${allProspects.length - valid.length} prospects with no LinkedIn URL`);
  }

  return valid;
}