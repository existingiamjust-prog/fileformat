"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Lock,
  Search,
  ArrowLeft,
  ShieldAlert,
  Users,
  Sparkles,
  LogOut,
  FileSpreadsheet,
} from "lucide-react";
import { FormSubmissionRecord } from "@/lib/types";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authenticatedPassword, setAuthenticatedPassword] = useState<string | null>(
    null
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [submissions, setSubmissions] = useState<FormSubmissionRecord[]>([]);
  const [dataSource, setDataSource] = useState<
    "google-sheets" | "local-fallback" | null
  >(null);
  const [searchQuery, setSearchQuery] = useState("");

  async function fetchSubmissionsWithPassword(secret: string) {
    setLoading(true);
    setAuthError(null);
    try {
      const response = await fetch("/api/admin/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: secret }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthError(data.error || "Access denied. Check your admin password.");
        setAuthenticatedPassword(null);
        setSubmissions([]);
        return;
      }

      setAuthenticatedPassword(secret);
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
      setDataSource(data.source || "local-fallback");
    } catch {
      setAuthError("Network error while verifying password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!password.trim()) {
      setAuthError("Please enter the admin password.");
      return;
    }
    await fetchSubmissionsWithPassword(password);
  }

  function handleLogout() {
    setAuthenticatedPassword(null);
    setSubmissions([]);
    setPassword("");
    setSearchQuery("");
    setAuthError(null);
  }

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter((row) => {
      return (
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.choice.toLowerCase().includes(q) ||
        row.message.toLowerCase().includes(q) ||
        row.aiSummary.toLowerCase().includes(q) ||
        row.date.toLowerCase().includes(q)
      );
    });
  }, [submissions, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#1e3a5f] text-white border-b border-[#162b46]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-200 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Form Page</span>
            </Link>
            <span className="text-white/30">|</span>
            <span className="font-semibold text-sm sm:text-base tracking-tight">
              Admin Panel (/admin)
            </span>
          </div>

          {authenticatedPassword && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Lock Panel</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {!authenticatedPassword ? (
          /* Password Gate */
          <div className="max-w-md mx-auto mt-6 bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-6 sm:p-8">
            <div className="w-11 h-11 rounded-xl bg-[#1e3a5f]/10 text-[#1e3a5f] flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-[#1e293b]">
              Admin Access Required
            </h1>
            <p className="mt-1.5 text-sm text-[#475569]">
              Enter the admin password to view all form responses, total count,
              and AI summaries.
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs sm:text-sm text-red-900 flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#1e293b] mb-1.5"
                >
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-[#cbd5e1] px-3.5 py-2.5 text-sm text-[#1e293b] placeholder:text-slate-400 focus:outline-none focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#1e3a5f] hover:bg-[#152a45] disabled:opacity-60 text-white transition-colors cursor-pointer"
              >
                {loading ? "Verifying..." : "Unlock Admin Panel"}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="space-y-6">
            {/* Summary Metrics & Source */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  <span>Total Responses</span>
                  <Users className="w-4 h-4 text-[#1e3a5f]" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1e293b]">
                  {submissions.length}
                </p>
                <p className="mt-1 text-xs text-[#64748b]">
                  Showing {filteredSubmissions.length} matching current search
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  <span>AI Summaries</span>
                  <Sparkles className="w-4 h-4 text-[#1e3a5f]" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1e293b]">
                  1–2 Sent.
                </p>
                <p className="mt-1 text-xs text-[#64748b]">
                  Generated automatically on every submission
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#e2e8f0] p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-[#64748b] uppercase tracking-wider">
                  <span>Storage Backend</span>
                  <FileSpreadsheet className="w-4 h-4 text-[#1e3a5f]" />
                </div>
                <p className="mt-2 text-lg sm:text-xl font-bold text-[#1e293b]">
                  {dataSource === "google-sheets"
                    ? "Google Sheets"
                    : "Local Backup Store"}
                </p>
                <p className="mt-1 text-xs text-[#64748b]">
                  {dataSource === "google-sheets"
                    ? "Connected via Apps Script webhook"
                    : "Fallback active until webhook URL is set"}
                </p>
              </div>
            </div>

            {/* Search Bar & Refresh */}
            <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, event choice, message, or AI summary..."
                  aria-label="Search responses"
                  className="w-full rounded-lg border border-[#cbd5e1] pl-10 pr-4 py-2 text-sm text-[#1e293b] placeholder:text-slate-400 focus:outline-none focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15"
                />
              </div>

              <button
                type="button"
                onClick={() => fetchSubmissionsWithPassword(authenticatedPassword)}
                disabled={loading}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#cbd5e1] bg-slate-50 hover:bg-slate-100 text-[#1e293b] transition-colors cursor-pointer shrink-0"
              >
                {loading ? "Refreshing..." : "Refresh Data"}
              </button>
            </div>

            {/* Submissions Table */}
            <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Name</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Email</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Choice</th>
                      <th className="py-3.5 px-4 min-w-[220px]">Message</th>
                      <th className="py-3.5 px-4 min-w-[240px]">AI Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0] text-sm">
                    {filteredSubmissions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-10 px-4 text-center text-[#64748b]"
                        >
                          {submissions.length === 0
                            ? "No form responses recorded yet."
                            : "No responses match your search query."}
                        </td>
                      </tr>
                    ) : (
                      filteredSubmissions.map((row) => (
                        <tr
                          key={row.id}
                          className="hover:bg-slate-50/80 align-top transition-colors"
                        >
                          <td className="py-3.5 px-4 text-xs text-[#64748b] whitespace-nowrap">
                            {row.date}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-[#1e293b] whitespace-nowrap">
                            {row.name}
                          </td>
                          <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">
                            {row.email}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#1e3a5f]/10 text-[#1e3a5f]">
                              {row.choice}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#334155] leading-relaxed">
                            {row.message}
                          </td>
                          <td className="py-3.5 px-4 text-[#1e293b] leading-relaxed bg-[#f8fafc]/60">
                            {row.aiSummary}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
