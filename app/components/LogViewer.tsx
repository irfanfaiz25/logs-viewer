"use client";

import { useMemo, useState, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ParsedLog } from "../types/log";
import LogEntry from "./LogEntry";
import LogFilters from "./LogFilters";
import { Layers, Trash2, Hash, FileType } from "lucide-react";
import { detectLogFormat } from "../utils/logParser";

interface LogViewerProps {
  logs: ParsedLog[];
  onClear: () => void;
}

export default function LogViewer({ logs, onClear }: LogViewerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedMethod, setSelectedMethod] = useState("all");
  const [statusCodeFilter, setStatusCodeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [groupByRequest, setGroupByRequest] = useState(false);

  const parentRef = useRef<HTMLDivElement>(null);

  const availableMethods = useMemo(() => {
    const methods = new Set<string>();
    logs.forEach((log) => {
      if (log.entry.method) methods.add(log.entry.method);
    });
    return Array.from(methods).sort();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const filtered = logs.filter((log) => {
      const { entry } = log;

      // Level filter
      if (selectedLevel !== "all" && entry.level !== selectedLevel)
        return false;

      // Method filter
      if (selectedMethod !== "all" && entry.method !== selectedMethod)
        return false;

      // Status code filter
      if (statusCodeFilter !== "all" && entry.statusCode) {
        const code = entry.statusCode;
        if (statusCodeFilter === "2xx" && (code < 200 || code >= 300))
          return false;
        if (statusCodeFilter === "3xx" && (code < 300 || code >= 400))
          return false;
        if (statusCodeFilter === "4xx" && (code < 400 || code >= 500))
          return false;
        if (statusCodeFilter === "5xx" && (code < 500 || code >= 600))
          return false;
      }

      // Date range filter
      if (dateFrom || dateTo) {
        const logDate = new Date(entry.timestamp);
        if (dateFrom && logDate < new Date(dateFrom)) return false;
        if (dateTo && logDate > new Date(dateTo)) return false;
      }

      // Search filter
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        return (
          entry.message?.toLowerCase().includes(search) ||
          entry.url?.toLowerCase().includes(search) ||
          String(entry.requestId || "")
            .toLowerCase()
            .includes(search) ||
          JSON.stringify(entry).toLowerCase().includes(search)
        );
      }

      return true;
    });

    // Sort by timestamp - newest first
    return filtered.sort((a, b) => {
      const dateA = new Date(a.entry.timestamp).getTime();
      const dateB = new Date(b.entry.timestamp).getTime();
      return dateB - dateA; // Descending order (newest first)
    });
  }, [
    logs,
    searchTerm,
    selectedLevel,
    selectedMethod,
    statusCodeFilter,
    dateFrom,
    dateTo,
  ]);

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
    return Array.from(groups.entries());
  }, [filteredLogs, groupByRequest]);

  const stats = useMemo(() => {
    const levels = { info: 0, warn: 0, error: 0, debug: 0 };
    filteredLogs.forEach((log) => {
      levels[log.entry.level]++;
    });
    return levels;
  }, [filteredLogs]);

  // Detect log format
  const detectedFormat = useMemo(() => {
    if (logs.length === 0) return null;
    const format = detectLogFormat(logs[0].raw);
    const formatLabels: Record<string, string> = {
      "pm2-json": "PM2 JSON",
      "winston-json": "Winston JSON",
      "docker-json": "Docker JSON",
      nginx: "Nginx",
      apache: "Apache",
      syslog: "Syslog",
      "generic-json": "Generic JSON",
      "plain-text": "Plain Text",
      unknown: "Unknown",
    };
    return formatLabels[format] || format;
  }, [logs]);

  // Dynamic size estimation based on log content
  const estimateLogSize = (index: number) => {
    const log = filteredLogs[index];
    if (!log) return 150;

    let baseSize = 120; // Base card height
    if (log.entry.url) baseSize += 30; // Add space for URL
    if (log.entry.requestId) baseSize += 20; // Add space for request ID

    return baseSize;
  };

  // Virtual scrolling for ungrouped logs
  const rowVirtualizer = useVirtualizer({
    count: groupByRequest ? 0 : filteredLogs.length,
    getScrollElement: () => parentRef.current,
    estimateSize: estimateLogSize,
    overscan: 5,
    measureElement:
      typeof window !== "undefined" &&
      navigator.userAgent.indexOf("Firefox") === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
  });

  // Virtual scrolling for grouped logs
  const groupVirtualizer = useVirtualizer({
    count: groupByRequest ? groupedLogs?.length || 0 : 0,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => {
      const group = groupedLogs?.[index];
      if (!group) return 300;
      const [, logs] = group;
      return 100 + logs.length * 150; // Header + logs
    },
    overscan: 3,
    measureElement:
      typeof window !== "undefined" &&
      navigator.userAgent.indexOf("Firefox") === -1
        ? (element) => element?.getBoundingClientRect().height
        : undefined,
  });

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedLevel("all");
    setSelectedMethod("all");
    setStatusCodeFilter("all");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 mb-6 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent mb-2">
              Log Viewer
            </h1>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-300">
                <span className="font-semibold text-gray-100">
                  {filteredLogs.length}
                </span>{" "}
                of {logs.length} logs
              </span>
              {detectedFormat && (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-yellow-600/20 text-yellow-300 border border-yellow-600/30">
                  <FileType className="w-3.5 h-3.5" />
                  {detectedFormat}
                </span>
              )}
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
                <span className="flex items-center gap-1 text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-gray-400"></span>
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
                  ? "bg-gradient-to-r from-yellow-600 to-amber-500 text-white shadow-lg shadow-yellow-600/30"
                  : "glass text-gray-300 hover:text-gray-100"
              }`}
            >
              <Layers className="w-5 h-5" />
              {groupByRequest ? "Ungroup" : "Group"}
            </button>
            <button
              onClick={onClear}
              className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-red-500/30 transition-all flex items-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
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
        statusCodeFilter={statusCodeFilter}
        onStatusCodeFilterChange={setStatusCodeFilter}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClearFilters={handleClearFilters}
      />

      {/* Logs with Virtual Scrolling */}
      <div
        ref={parentRef}
        className="h-[calc(100vh-400px)] overflow-auto scrollbar-thin"
      >
        {!groupByRequest ? (
          // Ungrouped Virtual List
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const log = filteredLogs[virtualRow.index];
              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${virtualRow.start}px)`,
                    paddingBottom: "12px",
                  }}
                >
                  <LogEntry log={log} />
                </div>
              );
            })}
          </div>
        ) : (
          // Grouped Virtual List
          <div
            style={{
              height: `${groupVirtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {groupVirtualizer.getVirtualItems().map((virtualRow) => {
              const [requestId, groupLogs] = groupedLogs![virtualRow.index];
              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={groupVirtualizer.measureElement}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${virtualRow.start}px)`,
                    paddingBottom: "12px",
                  }}
                >
                  <div className="glass rounded-xl p-5 border border-yellow-600/30 bg-yellow-600/5 shadow-lg">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-yellow-600/20">
                      <h3 className="font-semibold text-yellow-300 flex items-center gap-2">
                        <Hash className="w-5 h-5" />
                        {requestId}
                      </h3>
                      <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-yellow-600/20 text-yellow-300 border border-yellow-600/30">
                        {groupLogs.length} logs
                      </span>
                    </div>
                    <div className="space-y-3">
                      {groupLogs.map((log) => (
                        <LogEntry key={log.id} log={log} />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {filteredLogs.length === 0 && (
          <div className="glass rounded-xl p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-800/50 mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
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
            <p className="text-gray-400 text-lg">No logs match your filters</p>
            <p className="text-gray-500 text-sm mt-2">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
