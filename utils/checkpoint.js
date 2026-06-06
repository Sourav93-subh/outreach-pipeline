// utils/checkpoint.js
/**
 * Safety checkpoint — prints a full summary of the contacts about to be emailed
 * and asks for confirmation before Brevo fires a single email.
 *
 * Required by the spec:
 * "A sensible build adds one safety checkpoint — show a summary before
 *  the emails actually fire."
 */

import readline from "readline";
import Table from "cli-table3";
import chalk from "chalk";
import { logger } from "./logger.js";

/**
 * @param {Array<{firstName:string,lastName:string,title:string,domain:string,email:string}>} contacts
 * @returns {Promise<boolean>}  true = proceed, false = abort
 */
export async function confirmBeforeSend(contacts) {
  console.log();
  logger.divider();
  console.log(
    chalk.bold.yellow("  ⚠  SAFETY CHECKPOINT — Review before sending")
  );
  logger.divider();
  console.log();

  // ── Summary table ────────────────────────────────────────────
  const table = new Table({
    head: ["#", "Name", "Title", "Company", "Email"].map((h) =>
      chalk.bold.white(h)
    ),
    style: { head: [], border: ["gray"] },
    colWidths: [4, 22, 26, 20, 32],
    wordWrap: true,
  });

  contacts.forEach((c, i) => {
    table.push([
      chalk.gray(i + 1),
      `${c.firstName} ${c.lastName}`,
      c.title,
      c.domain,
      chalk.cyan(c.email),
    ]);
  });

  console.log(table.toString());
  console.log();
  console.log(
    chalk.bold(`  ${contacts.length} email(s) are about to be sent. This action cannot be undone.`)
  );
  console.log();

  // ── Prompt ───────────────────────────────────────────────────
  const answer = await prompt(
    chalk.bold.yellow("  Proceed with sending? [y/N]  ")
  );

  const confirmed = answer.trim().toLowerCase() === "y";

  if (!confirmed) {
    console.log();
    logger.warn("Aborted by user. No emails were sent.");
  }

  return confirmed;
}

function prompt(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input:  process.stdin,
      output: process.stdout,
    });
    rl.question(question, (ans) => {
      rl.close();
      resolve(ans);
    });
  });
}