#!/usr/bin/env node
// index.js  —  Automated Cold-Outreach Pipeline
//
// Usage:
//   node index.js <seed-domain>            # real run (needs .env with API keys)
//   node index.js <seed-domain> --dry-run  # simulated run, no API calls, no emails sent

import "dotenv/config";
import { findLookalikes }     from "./stages/01_ocean.js";
import { findDecisionMakers } from "./stages/02_prospeo.js";
import { resolveEmails }      from "./stages/03_eazyreach.js";
import { sendOutreach }       from "./stages/04_brevo.js";
import { confirmBeforeSend }  from "./utils/checkpoint.js";
import { logger }             from "./utils/logger.js";
import {
  mockFindLookalikes,
  mockFindDecisionMakers,
  mockResolveEmails,
  mockSendOutreach,
} from "./utils/mockData.js";

// ── Config ──────────────────────────────────────────────────────────────────
const CONFIG = {
  ocean: {
    apiKey: process.env.OCEAN_API_KEY,
    limit:  parseInt(process.env.MAX_COMPANIES ?? "10", 10),
  },
  prospeo: {
    apiKey:            process.env.PROSPEO_API_KEY,
    limitPerCompany:   parseInt(process.env.MAX_PROSPECTS_PER_COMPANY ?? "3", 10),
  },
  eazyreach: {
    apiKey: process.env.EAZYREACH_API_KEY,
  },
  brevo: {
    apiKey:       process.env.BREVO_API_KEY,
    senderName:   process.env.SENDER_NAME  ?? "Outreach Bot",
    senderEmail:  process.env.SENDER_EMAIL ?? "demo@example.com",
  },
};

// ── Entry point ─────────────────────────────────────────────────────────────
async function main() {
  const args      = process.argv.slice(2);
  const seedDomain = args.find((a) => !a.startsWith("--"));
  const isDryRun   = args.includes("--dry-run");

  if (!seedDomain) {
    console.error("Usage: node index.js <seed-domain> [--dry-run]");
    console.error("       node index.js stripe.com --dry-run");
    process.exit(1);
  }

  // In real mode, validate all keys are present
  if (!isDryRun) {
    const missing = [];
    if (!CONFIG.ocean.apiKey)      missing.push("OCEAN_API_KEY");
    if (!CONFIG.prospeo.apiKey)    missing.push("PROSPEO_API_KEY");
    if (!CONFIG.eazyreach.apiKey)  missing.push("EAZYREACH_API_KEY");
    if (!CONFIG.brevo.apiKey)      missing.push("BREVO_API_KEY");
    if (!CONFIG.brevo.senderEmail || CONFIG.brevo.senderEmail === "demo@example.com")
      missing.push("SENDER_EMAIL");

    if (missing.length > 0) {
      logger.error(`Missing environment variable(s): ${missing.join(", ")}`);
      logger.error("Copy .env.example to .env and fill in your API keys.");
      logger.error("Or run with --dry-run to simulate the pipeline without any API keys.");
      process.exit(1);
    }
  }

  logger.banner(isDryRun
    ? "🧪  Automated Cold-Outreach Pipeline  [DRY RUN]"
    : "🚀  Automated Cold-Outreach Pipeline"
  );

  if (isDryRun) {
    logger.warn("Dry-run mode: no real API calls will be made, no emails will be sent.");
  }
  logger.info(`Seed domain : ${seedDomain}`);
  logger.info(`Companies   : up to ${CONFIG.ocean.limit}`);
  logger.info(`Prospects   : up to ${CONFIG.prospeo.limitPerCompany} per company`);

  // ── Stage 1  ─────────────────────────────────────────────────
  const domains = isDryRun
    ? await mockFindLookalikes(seedDomain, CONFIG.ocean)
    : await findLookalikes(seedDomain, CONFIG.ocean);

  if (domains.length === 0) {
    logger.error("No lookalike companies found. Exiting.");
    process.exit(0);
  }

  // ── Stage 2  ─────────────────────────────────────────────────
  const prospects = isDryRun
    ? await mockFindDecisionMakers(domains, CONFIG.prospeo)
    : await findDecisionMakers(domains, CONFIG.prospeo);

  if (prospects.length === 0) {
    logger.error("No decision-makers found. Exiting.");
    process.exit(0);
  }

  // ── Stage 3  ─────────────────────────────────────────────────
  const contacts = isDryRun
    ? await mockResolveEmails(prospects)
    : await resolveEmails(prospects, CONFIG.eazyreach);

  if (contacts.length === 0) {
    logger.error("No valid work emails resolved. Exiting.");
    process.exit(0);
  }

  // ── Safety checkpoint  ───────────────────────────────────────
  const proceed = await confirmBeforeSend(contacts);

  if (!proceed) {
    process.exit(0);
  }

  // ── Stage 4  ─────────────────────────────────────────────────
  const { sent, failed } = isDryRun
    ? await mockSendOutreach(contacts, CONFIG.brevo)
    : await sendOutreach(contacts, CONFIG.brevo);

  // ── Final summary ────────────────────────────────────────────
  logger.banner("Pipeline complete");
  logger.success(`Companies found   : ${domains.length}`);
  logger.success(`Prospects found   : ${prospects.length}`);
  logger.success(`Emails resolved   : ${contacts.length}`);
  logger.success(`Emails sent       : ${sent}`);
  if (failed > 0) logger.warn(`Emails failed     : ${failed}`);
  logger.info("Done. ✨");
}

main().catch((err) => {
  logger.error(`Unhandled error: ${err.message}`);
  if (process.env.DEBUG) console.error(err);
  process.exit(1);
});