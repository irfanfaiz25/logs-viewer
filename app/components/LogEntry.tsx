"use client";

import { useState } from "react";
import { ParsedLog } from "../types/log";

interface LogEntryProps {
  log: ParsedLog;
}

const levelConfig = {
  info: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    badge: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  warn: {
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  error: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    badge: "bg-red-500/20 text-red-300 border-red-500/30",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  debug: {
    bg: "bg-slate-500/10",
    border: "border-slate-500/30",
    badge: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
};

const statusColors = (code?: number) => {
  if (!code) return "bg-slate-500/20 text-slate-300 border-slate-500/30";
  if (code >= 200 && code < 300)
    return "bg-green-500/20 text-green-300 border-green-500/30";
  if (code >= 300 && code < 400)
    return "bg-blue-500/20 text-blue-300 border-blue-500/30";
  if (code >= 400 && code < 500)
    return "bg-orange-500/20 text-orange-300 border-orange-500/30";
  if (code >= 500) return "bg-red-500/20 text-red-300 border-red-500/30";
  return "bg-slate-500/20 text-slate-300 border-slate-500/30";
};

export default function LogEntry({ log }: LogEntryProps) {
  const [expanded, setExpanded] = useState(false);
  const { entry } = log;
  const config = levelConfig[entry.level];

  return (
    <div
      className={`glass glass-hover rounded-xl p-5 mb-3 cursor-pointer border ${config.border} ${config.bg}`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Badges Row */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${config.badge}`}
            >
              {config.icon}
              {entry.level.toUpperCase()}
            </span>

            {entry.method && (
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {entry.method}
              </span>
            )}

            {entry.statusCode && (
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold border ${statusColors(entry.statusCode)}`}
              >
                {entry.statusCode}
              </span>
            )}

            {entry.responseTime && (
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                ⚡ {entry.responseTime}
              </span>
            )}

            <span className="text-xs text-slate-400 ml-auto">
              {new Date(entry.timestamp).toLocaleString()}
            </span>
          </div>

          {/* Message */}
          <p className="font-medium text-slate-100 mb-2">{entry.message}</p>

          {/* URL */}
          {entry.url && (
            <p className="text-sm font-mono text-slate-400 truncate bg-slate-800/50 px-3 py-1.5 rounded-lg">
              {entry.url}
            </p>
          )}

          {/* Request ID */}
          {entry.requestId && (
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                />
              </svg>
              {entry.requestId}
            </p>
          )}
        </div>

        {/* Expand Button */}
        <button
          className="text-slate-400 hover:text-slate-200 transition-transform duration-200"
          style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* Expanded JSON */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <pre className="text-xs bg-slate-900/80 text-slate-200 p-4 rounded-lg overflow-x-auto scrollbar-thin font-mono">
            {JSON.stringify(entry, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
