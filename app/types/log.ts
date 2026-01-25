export interface LogEntry {
  rawTimestamp: string;
  timestamp: string;
  level: "info" | "warn" | "error" | "debug";
  message: string;
  requestId?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: string;
  ip?: string;
  userAgent?: string;
  environment?: string;
  service?: string;
  platform?: string;
  [key: string]: any;
}

export interface ParsedLog {
  id: string;
  entry: LogEntry;
  raw: string;
}
