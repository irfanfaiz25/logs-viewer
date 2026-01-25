"use client";

import { useMemo, useState } from "react";
import { ParsedLog } from "../types/log";
import LogEntry from "./LogEntry";
import LogFilters from "./LogFilters";

interface LogViewerProps {
  logs: ParsedLog[];
  onClear: () => void;
}

export default function LogViewer({ logs, onClear }: LogViewerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedMethod, setSelectedMethod] = useState("all");
  const [groupByRequest, setGroupByRequest] = useState(false);

  const availableMethods = useMemo(() => {
    const methods = new Set<string>();
    logs.forEach((log) => {
      if (log.entry.method) methods.add(log.entry.method);
    });
    return Array.from(methods).sort();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const { entry } = log;

      if (selectedLevel !== "all" && entry.level !== selectedLevel)
        return false;
      if (selectedMethod !== "all" && entry.method !== selectedMethod)
        return false;

      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        return (
          entry.message?.toLowerCase().includes(search) ||
          entry.url?.toLowerCase().includes(search) ||
          entry.requestId?.toLowerCase().includes(search) ||
          JSON.stringify(entry).toLowerCase().includes(search)
        );
      }

      return true;
    });
  }, [logs, searchTerm, selectedLevel, selectedMethod]);

  const groupedLogs = useMemo(() => {
    if (!groupByRequest) return null;

    const groups = new Map<string, ParsedLog[]>();
    filteredLogs.forEach((log) => {
      const requestId = log.entry.requestId || "no-request-id";
      if (!groups.has(requestId)) {
        groups.set(requestId, []);
      }
      groups.get(requestId)!.push(log);
    });
    return groups;
  }, [filteredLogs, groupByRequest]);

  const stats = useMemo(() => {
    const levels = { info: 0, warn: 0, error: 0, debug: 0 };
    filteredLogs.forEach((log) => {
      levels[log.entry.level]++;
    });
    return levels;
  }, [filteredLogs]);

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 mb-6 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
              Log Viewer
            </h1>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-300">
                <span className="font-semibold text-slate-100">
                  {filteredLogs.length}
                </span>{" "}
                of {logs.length} logs
              </span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-blue-400">
                  <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                  {stats.info}
                </span>
                <span className="flex items-center gap-1 text-yellow-400">
                  <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                  {stats.warn}
                </span>
                <span className="flex items-center gap-1 text-red-400">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span>
                  {stats.error}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  {stats.debug}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setGroupByRequest(!groupByRequest)}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                groupByRequest
                  ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg shadow-purple-500/50"
                  : "glass text-slate-300 hover:text-slate-100"
              }`}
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
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              {groupByRequest ? "Ungroup" : "Group"}
            </button>
            <button
              onClick={onClear}
              className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-red-500/50 transition-all flex items-center gap-2"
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
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <LogFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedLevel={selectedLevel}
        onLevelChange={setSelectedLevel}
        selectedMethod={selectedMethod}
        onMethodChange={setSelectedMethod}
        availableMethods={availableMethods}
      />

      {/* Logs */}
      <div className="space-y-3 scrollbar-thin">
        {!groupByRequest
          ? filteredLogs.map((log) => <LogEntry key={log.id} log={log} />)
          : Array.from(groupedLogs!.entries()).map(([requestId, groupLogs]) => (
              <div
                key={requestId}
                className="glass rounded-xl p-5 border border-purple-500/30 bg-purple-500/5 shadow-lg"
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-purple-500/20">
                  <h3 className="font-semibold text-purple-300 flex items-center gap-2">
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
                        d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                      />
                    </svg>
                    {requestId}
                  </h3>
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {groupLogs.length} logs
                  </span>
                </div>
                <div className="space-y-3">
                  {groupLogs.map((log) => (
                    <LogEntry key={log.id} log={log} />
                  ))}
                </div>
              </div>
            ))}
      </div>

      {/* Empty State */}
      {filteredLogs.length === 0 && (
        <div className="glass rounded-xl p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 mb-4">
            <svg
              className="w-8 h-8 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-slate-400 text-lg">No logs match your filters</p>
          <p className="text-slate-500 text-sm mt-2">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
}
