import { LogEntry, ParsedLog } from "../types/log";

export function parseLogLine(line: string, index: number): ParsedLog | null {
  if (!line.trim()) return null;

  try {
    // Extract timestamp and JSON
    const match = line.match(
      /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2} [+-]\d{2}:\d{2}):\s*(.+)$/,
    );

    if (!match) {
      console.warn("Failed to match line:", line.substring(0, 100));
      return null;
    }

    const [, rawTimestamp, jsonStr] = match;
    const logData = JSON.parse(jsonStr);

    return {
      id: `log-${index}-${Date.now()}-${Math.random()}`,
      entry: {
        rawTimestamp,
        timestamp: logData.timestamp || rawTimestamp,
        level: logData.level || "info",
        message: logData.message || "",
        ...logData,
      },
      raw: line,
    };
  } catch (error) {
    console.error("Failed to parse log line:", error, line.substring(0, 100));
    return null;
  }
}

export function parseLogs(logText: string): ParsedLog[] {
  // Split by timestamp pattern - handles both newlines and concatenated logs
  const lines = logText.split(
    /(?=\d{4}-\d{2}-\d{2} \d{2}:\d{2} [+-]\d{2}:\d{2}:)/,
  );

  console.log("Total lines found:", lines.length);
  console.log("First line sample:", lines[0]?.substring(0, 100));

  const parsed = lines
    .map((line, index) => parseLogLine(line.trim(), index))
    .filter((log): log is ParsedLog => log !== null);

  console.log("Successfully parsed logs:", parsed.length);

  return parsed;
}
