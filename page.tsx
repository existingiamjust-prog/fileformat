"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
  ShieldCheck,
  Calendar,
  FileSpreadsheet,
} from "lucide-react";
import { EVENT_CHOICES } from "@/lib/types";

interface FieldErrors {
  name?: string;
  email?: string;
  choice?: string;
  message?: string;
}

interface SubmittedResult {
  id: string;
  date: string;
  name: string;
  email: string;
  choice: string;
  message: string;
  aiSummary: string;
  storageTarget?: "google-sheets" | "local-fallback";
}

export default function HomePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [choice, setChoice] = useState("");
  const [message, setMessage] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedResult | null>(
    null
  );

  function validateClient(): FieldErrors {
    const errors: FieldErrors = {};
    if (!name.trim()) {
      errors.name = "Please enter your name.";
    }
    if (!email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!choice.trim()) {
      errors.choice = "Please select an option from the dropdown.";
    }
    if (!message.trim()) {
      errors.message = "Please write a message.";
    }
    return errors;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGlobalError(null);
    setSubmittedRecord(null);

    const clientErrors = validateClient();
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      setGlobalError("Please complete all required fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          choice: choice.trim(),
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFieldErrors(data.fieldErrors || {});
        setGlobalError(
          data.error || "Could not submit your response. Please check your inputs."
        );
        return;
      }

      setSubmittedRecord(data.submission);
      setName("");
      setEmail("");
      setChoice("");
      setMessage("");
      setFieldErrors({});
    } catch {
      setGlobalError(
        "Network error while submitting the form. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-[#1e3a5f] text-white border-b border-[#162b46]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 text-white shrink-0">
              <Calendar className="w-5 h-5" />
            </span>
            <div className="truncate">
              <span className="font-semibold text-sm sm:text-base tracking-tight block truncate">
                Smart Form Website with AI
              </span>
              <span className="text-xs text-slate-300 hidden sm:block">
                School Event Registration Portal
              </span>
            </div>
          </div>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Panel</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Intro Banner */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#1e3a5f]/10 text-[#1e3a5f] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Summarized &amp; Sheet-Connected</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1e293b] tracking-tight">
            School Event Registration Form
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#475569] leading-relaxed">
            Register for an upcoming school event below. Every response is logged
            with a concise 1–2 sentence AI summary so organizers can review
            entries quickly.
          </p>
        </div>

        {/* Thank You Confirmation Card */}
        {submittedRecord && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/90 p-5 text-[#1e293b] shadow-xs"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-2.5 text-sm">
                <h2 className="font-semibold text-base text-emerald-950">
                  Thank you! Your registration has been received.
                </h2>
                <p className="text-emerald-900">
                  Saved for <span className="font-medium">{submittedRecord.name}</span>{" "}
                  under <span className="font-medium">{submittedRecord.choice}</span>{" "}
                  on {submittedRecord.date}.
                </p>
                <div className="rounded-lg bg-white border border-emerald-200/80 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1e3a5f] mb-1">
                    AI Summary
                  </p>
                  <p className="text-[#1e293b] leading-relaxed">
                    {submittedRecord.aiSummary}
                  </p>
                </div>
                <p className="text-xs text-emerald-800 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {submittedRecord.storageTarget === "google-sheets"
                      ? "Recorded in your connected Google Sheet row."
                      : "Saved to local backup store (configure GOOGLE_SHEETS_WEBHOOK_URL for live Google Sheets sync)."}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {globalError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <span>{globalError}</span>
          </div>
        )}

        {/* Registration Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-5 sm:p-7 space-y-5"
        >
          {/* Name Field */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-[#1e293b] mb-1.5"
            >
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="e.g., Jordan Taylor"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1e293b] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.name
                  ? "border-red-400 focus:ring-red-200 bg-red-50/30"
                  : "border-[#cbd5e1] focus:border-[#1e3a5f] focus:ring-[#1e3a5f]/15"
              }`}
            />
            {fieldErrors.name && (
              <p id="name-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.name}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#1e293b] mb-1.5"
            >
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="e.g., jordan.taylor@school.edu"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1e293b] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.email
                  ? "border-red-400 focus:ring-red-200 bg-red-50/30"
                  : "border-[#cbd5e1] focus:border-[#1e3a5f] focus:ring-[#1e3a5f]/15"
              }`}
            />
            {fieldErrors.email && (
              <p id="email-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Dropdown Field */}
          <div>
            <label
              htmlFor="choice"
              className="block text-sm font-medium text-[#1e293b] mb-1.5"
            >
              Event Choice <span className="text-red-600">*</span>
            </label>
            <select
              id="choice"
              name="choice"
              value={choice}
              onChange={(e) => {
                setChoice(e.target.value);
                if (fieldErrors.choice) {
                  setFieldErrors((prev) => ({ ...prev, choice: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.choice)}
              aria-describedby={fieldErrors.choice ? "choice-error" : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1e293b] bg-white focus:outline-none focus:ring-2 transition-colors ${
                fieldErrors.choice
                  ? "border-red-400 focus:ring-red-200 bg-red-50/30"
                  : "border-[#cbd5e1] focus:border-[#1e3a5f] focus:ring-[#1e3a5f]/15"
              }`}
            >
              <option value="">Select an event...</option>
              {EVENT_CHOICES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {fieldErrors.choice && (
              <p id="choice-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.choice}
              </p>
            )}
          </div>

          {/* Long Message Box */}
          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium text-[#1e293b] mb-1.5"
            >
              Message / Notes <span className="text-red-600">*</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (fieldErrors.message) {
                  setFieldErrors((prev) => ({ ...prev, message: undefined }));
                }
              }}
              placeholder="Share your grade level, team ideas, dietary or accessibility notes, or anything organizers should know..."
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? "message-error" : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1e293b] placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors resize-y min-h-[120px] ${
                fieldErrors.message
                  ? "border-red-400 focus:ring-red-200 bg-red-50/30"
                  : "border-[#cbd5e1] focus:border-[#1e3a5f] focus:ring-[#1e3a5f]/15"
              }`}
            />
            {fieldErrors.message && (
              <p id="message-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-xs text-[#64748b]">
              All fields marked with <span className="text-red-600">*</span> are
              required.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1e3a5f] hover:bg-[#152a45] disabled:opacity-60 text-white transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "Submitting & Summarizing..." : "Submit Registration"}</span>
            </button>
          </div>
        </form>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e2e8f0] bg-white py-5 px-4 sm:px-6 text-xs text-[#64748b]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Smart Form Website with AI — School Event Registration</span>
          <Link
            href="/admin"
            className="text-[#1e3a5f] hover:underline font-medium"
          >
            Go to Password-Protected Admin Panel →
          </Link>
        </div>
      </footer>
    </div>
  );
}
