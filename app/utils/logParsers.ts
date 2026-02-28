import { LogEntry, ParsedLog } from "../types/log";

// Helper to normalize log level
function normalizeLevel(level: string): "info" | "warn" | "error" | "debug" {
  const normalized = level.toLowerCase();
  if (normalized === "warning" || normalized === "warn") return "warn";
  if (normalized === "error" || normalized === "fatal") return "error";
  if (normalized === "debug" || normalized === "trace") return "debug";
  return "info";
}

export type LogFormat =
  | "pm2-json"
  | "winston-json"
  | "docker-json"
  | "nginx"
  | "apache"
  | "syslog"
  | "generic-json"
  | "plain-text"
  | "unknown";

interface ParserResult {
  success: boolean;
  entry?: LogEntry;
  format?: LogFormat;
}

// PM2 Format: 2026-01-22 00:20 +00:00: {"level":"info",...}
function parsePM2Format(line: string): ParserResult {
  const match = line.match(
    /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2} [+-]\d{2}:\d{2}):\s*(.+)$/,
  );
  if (!match) return { success: false };

  try {
    const [, rawTimestamp, jsonStr] = match;
    const logData = JSON.parse(jsonStr);

    // Use the ISO timestamp from the log data if available, otherwise parse the raw timestamp
    const timestamp =
      logData.timestamp ||
      new Date(
        rawTimestamp.replace(" +", "+").replace(" -", "-"),
      ).toISOString();

    // Extract known fields and preserve additional ones
    const {
      level,
      message,
      method,
      url,
      statusCode,
      responseTime,
      requestId,
      ip,
      userAgent,
      service,
      environment,
      platform,
      contentLength,
      timestamp: _,
      ...additionalFields
    } = logData;

    return {
      success: true,
      format: "pm2-json",
      entry: {
        rawTimestamp,
        timestamp,
        level: normalizeLevel(level || "info"),
        message: message || "",
        method,
        url,
        statusCode,
        responseTime,
        requestId,
        ip,
        userAgent,
        service,
        environment,
        platform,
        contentLength,
        ...additionalFields, // Include all other fields
      },
    };
  } catch (e) {
    console.error("Failed to parse PM2 format:", e);
    return { success: false };
  }
}

// Winston Format: {"level":"info","message":"...","timestamp":"2026-01-22T00:20:31.459Z"}
function parseWinstonFormat(line: string): ParserResult {
  try {
    const logData = JSON.parse(line);

    // Winston typically has level, message, and timestamp
    if (!logData.level && !logData.message) return { success: false };

    const {
      level,
      message,
      timestamp,
      method,
      url,
      statusCode,
      responseTime,
      requestId,
      ip,
      userAgent,
      ...additionalFields
    } = logData;

    return {
      success: true,
      format: "winston-json",
      entry: {
        rawTimestamp: timestamp || new Date().toISOString(),
        timestamp: timestamp || new Date().toISOString(),
        level: normalizeLevel(level || "info"),
        message: message || "",
        method,
        url,
        statusCode,
        responseTime,
        requestId,
        ip,
        userAgent,
        ...additionalFields,
      },
    };
  } catch {
    return { success: false };
  }
}

// Docker Format: 2026-01-22T00:20:31.459Z stdout F {"level":"info",...}
function parseDockerFormat(line: string): ParserResult {
  const match = line.match(
    /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)\s+(stdout|stderr)\s+\w+\s+(.+)$/,
  );
  if (!match) return { success: false };

  try {
    const [, timestamp, stream, content] = match;

    // Try to parse as JSON
    try {
      const logData = JSON.parse(content);
      const {
        level,
        message,
        timestamp: logTimestamp,
        method,
        url,
        statusCode,
        responseTime,
        requestId,
        ...additionalFields
      } = logData;

      return {
        success: true,
        format: "docker-json",
        entry: {
          rawTimestamp: timestamp,
          timestamp: logTimestamp || timestamp,
          level: normalizeLevel(
            level || (stream === "stderr" ? "error" : "info"),
          ),
          message: message || content,
          stream,
          method,
          url,
          statusCode,
          responseTime,
          requestId,
          ...additionalFields,
        },
      };
    } catch {
      // Plain text content
      return {
        success: true,
        format: "docker-json",
        entry: {
          rawTimestamp: timestamp,
          timestamp,
          level: stream === "stderr" ? "error" : "info",
          message: content,
          stream,
        },
      };
    }
  } catch {
    return { success: false };
  }
}

// Nginx Format: 127.0.0.1 - - [22/Jan/2026:00:20:31 +0000] "GET /api/v1/plans HTTP/1.1" 200 3916
function parseNginxFormat(line: string): ParserResult {
  const match = line.match(
    /^(\S+)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"(\w+)\s+([^\s"]+)\s+HTTP\/[\d.]+"\s+(\d+)\s+(\d+)/,
  );
  if (!match) return { success: false };

  const [, ip, timestamp, method, url, statusCode, bytes] = match;

  return {
    success: true,
    format: "nginx",
    entry: {
      rawTimestamp: timestamp,
      timestamp: new Date(timestamp.replace(":", " ")).toISOString(),
      level: normalizeLevel(parseInt(statusCode) >= 400 ? "error" : "info"),
      message: `${method} ${url}`,
      method,
      url,
      statusCode: parseInt(statusCode),
      ip,
      contentLength: bytes,
    },
  };
}

// Apache Format: Similar to Nginx
function parseApacheFormat(line: string): ParserResult {
  return parseNginxFormat(line); // Apache common log format is similar
}

// Syslog Format: Jan 22 00:20:31 server app[1234]: Request started
function parseSyslogFormat(line: string): ParserResult {
  const match = line.match(
    /^(\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+(\S+)\s+(\S+?)(?:\[(\d+)\])?:\s+(.+)$/,
  );
  if (!match) return { success: false };

  const [, timestamp, host, service, pid, message] = match;
  const year = new Date().getFullYear();
  const fullTimestamp = `${year} ${timestamp}`;

  return {
    success: true,
    format: "syslog",
    entry: {
      rawTimestamp: timestamp,
      timestamp: new Date(fullTimestamp).toISOString(),
      level: normalizeLevel("info"),
      message,
      service,
      host,
      pid: pid ? parseInt(pid) : undefined,
    },
  };
}

// Generic JSON: Try to parse any JSON and extract common fields
function parseGenericJSON(line: string): ParserResult {
  try {
    const logData = JSON.parse(line);

    // Extract timestamp from common field names
    const timestamp =
      logData.timestamp ||
      logData.time ||
      logData.date ||
      logData["@timestamp"] ||
      new Date().toISOString();

    // Extract level from common field names
    const level =
      logData.level || logData.severity || logData.loglevel || "info";

    // Extract message from common field names
    const message =
      logData.message || logData.msg || logData.text || JSON.stringify(logData);

    const {
      method,
      url,
      statusCode,
      responseTime,
      requestId,
      ip,
      userAgent,
      ...additionalFields
    } = logData;

    return {
      success: true,
      format: "generic-json",
      entry: {
        rawTimestamp: timestamp,
        timestamp,
        level: normalizeLevel(level),
        message,
        method,
        url,
        statusCode,
        responseTime,
        requestId,
        ip,
        userAgent,
        ...additionalFields,
      },
    };
  } catch {
    return { success: false };
  }
}

// Plain Text: [2026-01-22 00:20:31] INFO: Request started
function parsePlainText(line: string): ParserResult {
  // Try to extract timestamp and level
  const timestampMatch = line.match(
    /\[?(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})?)\]?/,
  );
  const levelMatch = line.match(
    /\b(INFO|WARN|WARNING|ERROR|DEBUG|TRACE|FATAL)\b/i,
  );

  const timestamp = timestampMatch
    ? timestampMatch[1]
    : new Date().toISOString();
  const levelRaw = levelMatch ? levelMatch[1] : "info";

  // Remove timestamp and level from message
  let message = line;
  if (timestampMatch) message = message.replace(timestampMatch[0], "").trim();
  if (levelMatch) message = message.replace(levelMatch[0], "").trim();
  message = message.replace(/^[:\-\s]+/, "").trim(); // Remove leading separators

  return {
    success: true,
    format: "plain-text",
    entry: {
      rawTimestamp: timestamp,
      timestamp,
      level: normalizeLevel(levelRaw),
      message: message || line,
    },
  };
}

// Auto-detect format and parse
export function parseLogLine(line: string, index: number): ParsedLog | null {
  if (!line.trim()) return null;

  // Try parsers in order of specificity
  const parsers = [
    parsePM2Format,
    parseDockerFormat,
    parseWinstonFormat,
    parseNginxFormat,
    parseApacheFormat,
    parseSyslogFormat,
    parseGenericJSON,
    parsePlainText, // Fallback - always succeeds
  ];

  for (const parser of parsers) {
    const result = parser(line);
    if (result.success && result.entry) {
      return {
        id: `log-${index}-${Date.now()}-${Math.random()}`,
        entry: result.entry,
        raw: line,
      };
    }
  }

  // Ultimate fallback - show as raw text with error message
  return {
    id: `log-${index}-${Date.now()}-${Math.random()}`,
    entry: {
      rawTimestamp: new Date().toISOString(),
      timestamp: new Date().toISOString(),
      level: "info",
      message: `[Unable to parse] ${line}`,
    },
    raw: line,
  };
}

export function parseLogs(logText: string): ParsedLog[] {
  // First, try to split by newlines
  let lines = logText.split(/\r?\n/).filter((line) => line.trim());

  // If we only got one line but it contains multiple PM2-style timestamps,
  // split by the PM2 timestamp pattern
  if (lines.length === 1 && lines[0].includes('{"')) {
    lines = lines[0].split(
      /(?=\d{4}-\d{2}-\d{2} \d{2}:\d{2} [+-]\d{2}:\d{2}:)/,
    );
  }

  // If still one line, try splitting by other common patterns
  if (lines.length === 1) {
    lines = logText.split(
      /(?=\d{4}-\d{2}-\d{2}[T\s])|(?=\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})|(?=^\{)/m,
    );
  }

  console.log("Total lines found:", lines.length);
  console.log("First line sample:", lines[0]?.substring(0, 100));

  const parsed = lines
    .map((line, index) => parseLogLine(line.trim(), index))
    .filter((log): log is ParsedLog => log !== null);

  console.log("Successfully parsed logs:", parsed.length);

  return parsed;
}

// Detect log format from sample
export function detectLogFormat(logText: string): LogFormat {
  const firstLine = logText.split("\n")[0];

  if (parsePM2Format(firstLine).success) return "pm2-json";
  if (parseDockerFormat(firstLine).success) return "docker-json";
  if (parseWinstonFormat(firstLine).success) return "winston-json";
  if (parseNginxFormat(firstLine).success) return "nginx";
  if (parseSyslogFormat(firstLine).success) return "syslog";
  if (parseGenericJSON(firstLine).success) return "generic-json";
  if (parsePlainText(firstLine).success) return "plain-text";

  return "unknown";
}
