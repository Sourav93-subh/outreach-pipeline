// stages/01_ocean.js
/**
 * Stage 1 · Ocean.io
 * Takes a seed domain and returns a list of lookalike company domains.
 *
 * Docs: https://docs.ocean.io
 * Auth: Bearer token in Authorization header
 */

import axios from "axios";
import { logger } from "../utils/logger.js";
import { withRetry } from "../utils/retry.js";

const BASE_URL = "https://api.ocean.io/v1";

/**
 * @param {string} seedDomain  - e.g. "stripe.com"
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {number} opts.limit   - max companies to return (default 10)
 * @returns {Promise<string[]>} - array of company domains
 */
export async function findLookalikes(seedDomain, { apiKey, limit = 10 }) {
  logger.stage(1, "Ocean.io  ·  Finding lookalike companies");
  logger.info(`Seed domain : ${seedDomain}`);
  logger.info(`Limit       : ${limit} companies`);

  const client = axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    timeout: 30_000,
  });

  // ── POST /lookalikes  ────────────────────────────────────────
  // Ocean.io expects the seed as a company domain and returns a
  // ranked list of similar companies.
  const response = await withRetry(
    () =>
      client.post("/lookalikes", {
        domain: seedDomain,
        limit,
      }),
    { label: "Ocean.io /lookalikes" }
  );

  // Response shape (from Ocean.io docs):
  // {
  //   data: [
  //     { domain: "acme.com", name: "Acme Corp", ... },
  //     ...
  //   ]
  // }
  const companies = response.data?.data ?? [];

  if (companies.length === 0) {
    logger.warn("Ocean.io returned 0 lookalikes. Check your seed domain or plan limits.");
    return [];
  }

  const domains = companies.map((c) => c.domain).filter(Boolean);

  logger.success(`Found ${domains.length} lookalike companies:`);
  domains.forEach((d) => logger.sub(d));

  return domains;
}