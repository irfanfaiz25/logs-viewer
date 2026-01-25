"use client";

import { useState } from "react";
import LogUploader from "./components/LogUploader";
import LogViewer from "./components/LogViewer";
import { parseLogs } from "./utils/logParser";
import { ParsedLog } from "./types/log";

export default function Home() {
  const [logs, setLogs] = useState<ParsedLog[]>([]);

  const handleLogsLoaded = (logText: string) => {
    const parsed = parseLogs(logText);
    setLogs(parsed);
  };

  const handleClear = () => {
    setLogs([]);
  };

  return (
    <main className="min-h-screen py-8">
      {logs.length === 0 ? (
        <LogUploader onLogsLoaded={handleLogsLoaded} />
      ) : (
        <LogViewer logs={logs} onClear={handleClear} />
      )}
    </main>
  );
}
