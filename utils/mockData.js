// utils/mockData.js
/**
 * Realistic mock data used when --dry-run flag is passed.
 * Simulates what each stage would return from the real APIs.
 */

import { logger } from "./logger.js";
import { sleep }  from "./retry.js";

// ── Stage 1 mock ─────────────────────────────────────────────
export async function mockFindLookalikes(seedDomain, { limit = 10 }) {
  logger.stage(1, "Ocean.io  ·  Finding lookalike companies  [DRY RUN]");
  logger.info(`Seed domain : ${seedDomain}`);
  logger.info(`Limit       : ${limit} companies`);
  await sleep(600);

  const companies = [
    "braintreepayments.com",
    "adyen.com",
    "squareup.com",
    "recurly.com",
    "chargebee.com",
    "paddle.com",
    "payoneer.com",
    "mollie.com",
  ].slice(0, limit);

  logger.success(`Found ${companies.length} lookalike companies:`);
  companies.forEach((d) => logger.sub(d));
  return companies;
}

// ── Stage 2 mock ─────────────────────────────────────────────
export async function mockFindDecisionMakers(domains, { limitPerCompany = 3 }) {
  logger.stage(2, "Prospeo  ·  Finding decision-makers  [DRY RUN]");
  logger.info(`Searching ${domains.length} companies for C-suite / VP contacts`);
  await sleep(800);

  const PEOPLE = [
    { firstName: "Sarah",   lastName: "Chen",     title: "VP of Sales"          },
    { firstName: "Marcus",  lastName: "Williams", title: "Chief Revenue Officer" },
    { firstName: "Priya",   lastName: "Patel",    title: "VP of Marketing"       },
    { firstName: "James",   lastName: "O'Brien",  title: "CEO"                   },
    { firstName: "Yuki",    lastName: "Tanaka",   title: "VP of Partnerships"    },
    { firstName: "Elena",   lastName: "Russo",    title: "Chief Marketing Officer"},
  ];

  const prospects = [];
  domains.slice(0, 3).forEach((domain, di) => {
    const count = Math.min(limitPerCompany, 2);
    for (let i = 0; i < count; i++) {
      const person = PEOPLE[(di * 2 + i) % PEOPLE.length];
      const slug   = `${person.firstName.toLowerCase()}-${person.lastName.toLowerCase().replace("'", "")}`;
      const p = {
        domain,
        firstName:   person.firstName,
        lastName:    person.lastName,
        title:       person.title,
        linkedinUrl: `https://linkedin.com/in/${slug}`,
      };
      logger.sub(`${p.firstName} ${p.lastName} (${p.title}) — ${domain}`);
      prospects.push(p);
    }
  });

  logger.success(`Found ${prospects.length} total prospects across ${domains.slice(0,3).length} companies`);
  return prospects;
}

// ── Stage 3 mock ─────────────────────────────────────────────
export async function mockResolveEmails(prospects) {
  logger.stage(3, "Eazyreach  ·  Resolving work emails from LinkedIn  [DRY RUN]");
  logger.info(`Resolving emails for ${prospects.length} prospects`);
  await sleep(700);

  const resolved = prospects.map((p) => {
    const first   = p.firstName.toLowerCase();
    const last    = p.lastName.toLowerCase().replace("'", "");
    const company = p.domain.split(".")[0];
    const email   = `${first}.${last}@${p.domain}`;
    logger.sub(`${p.firstName} ${p.lastName} → ${email}`);
    return { ...p, email };
  });

  logger.success(`Resolved ${resolved.length} emails  (0 skipped / undeliverable)`);
  return resolved;
}

// ── Stage 4 mock ─────────────────────────────────────────────
export async function mockSendOutreach(contacts, { senderName, senderEmail }) {
  logger.stage(4, "Brevo  ·  Sending personalized outreach emails  [DRY RUN]");
  logger.info(`Sending to ${contacts.length} contact(s) from ${senderEmail}`);
  await sleep(500);

  for (const c of contacts) {
    await sleep(200);
    logger.sub(`Sent to ${c.firstName} ${c.lastName} <${c.email}>`);
  }

  logger.success(`Emails dispatched: ${contacts.length} sent, 0 failed`);
  return { sent: contacts.length, failed: 0 };
}