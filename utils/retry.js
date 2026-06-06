// utils/retry.js
import { logger } from "./logger.js";

/**
 * Retry an async fn up to `maxAttempts` times.
 * Respects 429 Retry-After headers and applies exponential back-off.
 */
export async function withRetry(fn, { maxAttempts = 3, baseDelay = 1000, label = "request" } = {}) {
  let lastErr;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;

      const status = err.response?.status;

      // Non-retriable errors
      if (status && status < 500 && status !== 429) {
        throw err;
      }

      if (attempt === maxAttempts) break;

      // Honour Retry-After if the API provides it
      const retryAfter = err.response?.headers?.["retry-after"];
      const delay = retryAfter
        ? parseInt(retryAfter, 10) * 1000
        : baseDelay * 2 ** (attempt - 1);

      logger.warn(
        `${label} failed (${status ?? err.code ?? "ERR"}). ` +
        `Retrying in ${delay / 1000}s… (${attempt}/${maxAttempts})`
      );

      await sleep(delay);
    }
  }

  throw lastErr;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));