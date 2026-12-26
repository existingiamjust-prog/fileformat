import fs from "fs/promises";
import path from "path";
import { FormSubmissionRecord } from "./types";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_SUBMISSIONS_FILE = path.join(LOCAL_DATA_DIR, "submissions.json");

async function readLocalSubmissions(): Promise<FormSubmissionRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_SUBMISSIONS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function appendLocalSubmission(record: FormSubmissionRecord): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  const existing = await readLocalSubmissions();
  existing.unshift(record);
  await fs.writeFile(LOCAL_SUBMISSIONS_FILE, JSON.stringify(existing, null, 2), "utf8");
}

function normalizeRowRecord(
  item: Record<string, unknown>,
  index: number
): FormSubmissionRecord {
  const dateVal =
    typeof item.date === "string"
      ? item.date
      : typeof item.Date === "string"
      ? item.Date
      : new Date().toISOString();
  const nameVal =
    typeof item.name === "string"
      ? item.name
      : typeof item.Name === "string"
      ? item.Name
      : "";
  const emailVal =
    typeof item.email === "string"
      ? item.email
      : typeof item.Email === "string"
      ? item.Email
      : "";
  const choiceVal =
    typeof item.choice === "string"
      ? item.choice
      : typeof item.Choice === "string"
      ? item.Choice
      : "";
  const messageVal =
    typeof item.message === "string"
      ? item.message
      : typeof item.Message === "string"
      ? item.Message
      : "";
  const summaryVal =
    typeof item.aiSummary === "string"
      ? item.aiSummary
      : typeof item["AI Summary"] === "string"
      ? item["AI Summary"]
      : "Summary unavailable; response saved.";

  return {
    id: typeof item.id === "string" ? item.id : `row-${index}-${Date.now()}`,
    date: dateVal,
    name: nameVal,
    email: emailVal,
    choice: choiceVal,
    message: messageVal,
    aiSummary: summaryVal,
    storageTarget:
      item.storageTarget === "google-sheets" ? "google-sheets" : "local-fallback",
  };
}

export async function saveSubmissionToSheetOrFallback(
  record: FormSubmissionRecord
): Promise<"google-sheets" | "local-fallback"> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          row: {
            Date: record.date,
            Name: record.name,
            Email: record.email,
            Choice: record.choice,
            Message: record.message,
            "AI Summary": record.aiSummary,
          },
          record,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok) {
        const savedRecord: FormSubmissionRecord = {
          ...record,
          storageTarget: "google-sheets",
        };
        // Also keep a local mirror only if needed, or avoid duplicating in admin list
        await appendLocalSubmission(savedRecord);
        return "google-sheets";
      } else {
        console.error("Google Sheets webhook returned status:", response.status);
      }
    } catch (error) {
      console.error("Google Sheets webhook request failed:", error);
    }
  }

  const fallbackRecord: FormSubmissionRecord = {
    ...record,
    storageTarget: "local-fallback",
  };
  await appendLocalSubmission(fallbackRecord);
  return "local-fallback";
}

export async function getAllSubmissions(): Promise<{
  submissions: FormSubmissionRecord[];
  source: "google-sheets" | "local-fallback";
}> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

  if (webhookUrl) {
    try {
      const separator = webhookUrl.includes("?") ? "&" : "?";
      const response = await fetch(`${webhookUrl}${separator}action=list`, {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok) {
        const data = await response.json();
        const rows = Array.isArray(data)
          ? data
          : Array.isArray(data?.rows)
          ? data.rows
          : Array.isArray(data?.submissions)
          ? data.submissions
          : [];

        const normalized = rows.map((item: Record<string, unknown>, idx: number) =>
          normalizeRowRecord({ ...item, storageTarget: "google-sheets" }, idx)
        );
        return {
          submissions: normalized.reverse(),
          source: "google-sheets",
        };
      }
    } catch (error) {
      console.error("Failed to load rows from Google Sheets webhook:", error);
    }
  }

  const localRows = await readLocalSubmissions();
  return {
    submissions: localRows,
    source: "local-fallback",
  };
}
