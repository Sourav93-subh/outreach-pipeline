// utils/logger.js
import chalk from "chalk";

const ICONS = {
  info:    "ℹ",
  success: "✔",
  warn:    "⚠",
  error:   "✖",
  stage:   "◆",
  sub:     "  →",
};

export const logger = {
  info:    (msg) => console.log(chalk.cyan(`  ${ICONS.info}  ${msg}`)),
  success: (msg) => console.log(chalk.green(`  ${ICONS.success}  ${msg}`)),
  warn:    (msg) => console.log(chalk.yellow(`  ${ICONS.warn}  ${msg}`)),
  error:   (msg) => console.error(chalk.red(`  ${ICONS.error}  ${msg}`)),
  sub:     (msg) => console.log(chalk.gray(`${ICONS.sub} ${msg}`)),

  stage: (n, label) => {
    console.log();
    console.log(
      chalk.bold.white(`${ICONS.stage} Stage ${n}  `) +
      chalk.bold.cyan(label)
    );
    console.log(chalk.gray("  " + "─".repeat(50)));
  },

  banner: (text) => {
    const line = "─".repeat(58);
    console.log();
    console.log(chalk.bold.magenta(line));
    console.log(chalk.bold.magenta(`  ${text}`));
    console.log(chalk.bold.magenta(line));
    console.log();
  },

  divider: () => console.log(chalk.gray("  " + "─".repeat(50))),
};