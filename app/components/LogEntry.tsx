"use client";

import { useState } from "react";
import { ParsedLog } from "../types/log";
import {
  Info,
  AlertTriangle,
  AlertCircle,
  Bug,
  ChevronRight,
  Hash,
  Zap,
} from "lucide-react";

interface LogEntryProps {
  log: ParsedLog;
  style?: React.CSSProperties;
}

const levelConfig = {
  info: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    badge: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    icon: Info,
  },
  warn: {
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    icon: AlertTriangle,
  },
  error: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    badge: "bg-red-500/20 text-red-300 border-red-500/30",
    icon: AlertCircle,
  },
  debug: {
    bg: "bg-gray-500/10",
    border: "border-gray-500/30",
    badge: "bg-gray-500/20 text-gray-300 border-gray-500/30",
    icon: Bug,
  },
};

const statusColors = (code?: number) => {
  if (!code) return "bg-gray-500/20 text-gray-300 border-gray-500/30";
  if (code >= 200 && code < 300)
    return "bg-green-500/20 text-green-300 border-green-500/30";
  if (code >= 300 && code < 400)
    return "bg-blue-500/20 text-blue-300 border-blue-500/30";
  if (code >= 400 && code < 500)
    return "bg-orange-500/20 text-orange-300 border-orange-500/30";
  if (code >= 500) return "bg-red-500/20 text-red-300 border-red-500/30";
  return "bg-gray-500/20 text-gray-300 border-gray-500/30";
};

export default function LogEntry({ log, style }: LogEntryProps) {
  const [expanded, setExpanded] = useState(false);
  const { entry } = log;
  const config = levelConfig[entry.level];
  const LevelIcon = config.icon;

  // Extract additional fields that aren't in the standard display
  const standardFields = new Set([
    "rawTimestamp",
    "timestamp",
    "level",
    "message",
    "requestId",
    "method",
    "url",
    "statusCode",
    "responseTime",
    "ip",
    "userAgent",
    "environment",
    "service",
    "platform",
    "stream",
    "contentLength",
  ]);

  const additionalFields = Object.entries(entry)
    .filter(
      ([key]) =>
        !standardFields.has(key) &&
        entry[key] !== undefined &&
        entry[key] !== null,
    )
    .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

  const hasAdditionalFields = Object.keys(additionalFields).length > 0;

  return (
    <div
      style={style}
      className={`glass glass-hover rounded-xl p-5 cursor-pointer border ${config.border} ${config.bg}`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Badges Row */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${config.badge}`}
            >
              <LevelIcon className="w-4 h-4" />
              {entry.level.toUpperCase()}
            </span>

            {entry.method && (
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-yellow-600/20 text-yellow-300 border border-yellow-600/30">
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
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                <Zap className="w-3 h-3" />
                {entry.responseTime}
              </span>
            )}

            <span className="text-xs text-gray-400 ml-auto">
              {new Date(entry.timestamp).toLocaleString("en-US", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })}
            </span>
          </div>

          {/* Message */}
          <p className="font-medium text-gray-100 mb-2">{entry.message}</p>

          {/* URL */}
          {entry.url && (
            <p className="text-sm font-mono text-gray-400 truncate bg-gray-900/50 px-3 py-1.5 rounded-lg">
              {entry.url}
            </p>
          )}

          {/* Request ID */}
          {entry.requestId && (
            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
              <Hash className="w-3 h-3" />
              {entry.requestId}
            </p>
          )}

          {/* Additional Fields - Display important data */}
          {hasAdditionalFields && (
            <div className="mt-3 pt-3 border-t border-gray-700/30">
              <div className="flex flex-wrap gap-2 text-xs">
                {Object.entries(additionalFields).map(([key, value]) => {
                  // Format the value based on type
                  let displayValue = String(value);
                  let valueClass = "text-gray-300";

                  // Special formatting for certain fields
                  if (key === "amount" && typeof value === "number") {
                    displayValue = value.toLocaleString();
                    valueClass = "text-green-400 font-semibold";
                  } else if (key === "status") {
                    valueClass =
                      value === "PAID" || value === "SUCCESS"
                        ? "text-green-400 font-semibold"
                        : value === "PENDING"
                          ? "text-yellow-400 font-semibold"
                          : value === "FAILED"
                            ? "text-red-400 font-semibold"
                            : "text-gray-300";
                  } else if (typeof value === "number") {
                    displayValue = value.toLocaleString();
                  } else if (typeof value === "object") {
                    displayValue = JSON.stringify(value);
                  }

                  return (
                    <div
                      key={key}
                      className="inline-flex items-center gap-1.5 bg-gray-900/50 px-3 py-1.5 rounded-lg border border-gray-700/30"
                    >
                      <span className="text-gray-500 font-medium capitalize">
                        {key.replace(/_/g, " ")}:
                      </span>
                      <span className={`font-mono ${valueClass}`}>
                        {displayValue}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Expand Button */}
        <button
          className="text-gray-400 hover:text-gray-200 transition-transform duration-200"
          style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Expanded JSON */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-700/50">
          <pre className="text-xs bg-gray-900/80 text-gray-200 p-4 rounded-lg overflow-x-auto scrollbar-thin font-mono">
            {JSON.stringify(entry, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
