export interface LogEntry {
  symbol: string;
  timestamp: string;
  level: string;
  message: string
  logger: string;
  thread: string;
  exception: string;
  stackTrace: string;

}
