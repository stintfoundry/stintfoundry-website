import { SeverityNumber, type AnyValueMap, type Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { after } from "next/server";

/*
 * Server-side log export to PostHog Logs (OTLP over HTTP).
 *
 * This is a dedicated logger: only lines emitted through `logInfo` / `logError`
 * leave the app. The app's own console output is not touched or exported.
 * To export more, route those call sites through this module.
 *
 * Log lines carry no secrets, request bodies or user data (no emails).
 */

let provider: LoggerProvider | null | undefined;
let logger: Logger | null = null;

function getLogger(): Logger | null {
  if (provider !== undefined) return logger;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  // The project lives in PostHog's EU cloud (see lib/analytics.ts).
  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://eu.i.posthog.com").replace(
    /\/+$/,
    "",
  );
  const missing = !token
    ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
    : !host
      ? "NEXT_PUBLIC_POSTHOG_HOST"
      : null;
  if (missing || !token || !host) {
    provider = null;
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return null;
  }

  // The logger comes from the provider built here, not from the global `logs` API.
  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "stintfoundry-website" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
  logger = provider.getLogger("stintfoundry-website");

  // Flush what is still buffered when the server shuts down.
  const shutdown = () => {
    provider?.shutdown().catch(() => {});
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);

  return logger;
}

function emit(
  severityNumber: SeverityNumber,
  severityText: string,
  body: string,
  attributes?: AnyValueMap,
) {
  try {
    getLogger()?.emit({ body, severityNumber, severityText, attributes });
  } catch {
    // Logging must never break the app's own work.
  }
}

export const logInfo = (body: string, attributes?: AnyValueMap) =>
  emit(SeverityNumber.INFO, "INFO", body, attributes);

export const logError = (body: string, attributes?: AnyValueMap) =>
  emit(SeverityNumber.ERROR, "ERROR", body, attributes);

/**
 * Sends buffered lines after the response, so serverless functions don't freeze
 * before they leave. Never waits on delivery and never throws.
 */
export function flushPostHogLogs() {
  const current = provider;
  if (!current) return;
  const flush = () => current.forceFlush().catch(() => {});
  try {
    after(flush);
  } catch {
    void flush();
  }
}
